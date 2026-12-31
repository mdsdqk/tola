import {
  indiaDate,
  validateDeductions,
  validateHolding,
  validateMember,
  validateSale,
  type Errors,
  type HoldingFields,
  type HoldingInput,
  type Result,
} from "@tola/core";

import { deletedOwner, findHolding, getDeductions, getPortfolio, listMembers } from "./queries";
import type { DataApi } from "./types";
import { write, type Db, type Tx } from "./write";

export interface ActionContext {
  db: Db;
  /** The current time as an ISO string. */
  now: () => string;
  newId: () => string;
}

export type Actions = Pick<
  DataApi,
  | "createPortfolio"
  | "addMember"
  | "updateMember"
  | "removeMember"
  | "addHolding"
  | "updateHolding"
  | "deleteHolding"
  | "restoreHolding"
  | "recordSale"
  | "saveDeductions"
>;

function fail(errors: Errors): { ok: false; errors: Errors } {
  return { ok: false, errors };
}

const done: Result<null> = { ok: true, value: null };

const DEDUCTION_COLUMNS = {
  jewellery: "buybackJewelleryBps",
  coin: "buybackCoinBps",
  bar: "buybackBarBps",
  digital: "buybackDigitalBps",
  sgb: "buybackSgbBps",
} as const;

export function createActions({ db, now, newId }: ActionContext): Actions {
  // Checks read inside the same queued transaction as the write, so nothing can
  // change between the two.
  const act = <T>(fn: (tx: Tx) => Promise<T>) => write(db, fn, now);

  async function requirePortfolio() {
    const portfolio = await getPortfolio(db);
    if (!portfolio) throw new Error("There is no portfolio yet");
    return portfolio;
  }

  async function holdingContext() {
    return {
      today: indiaDate(now()),
      memberIds: (await listMembers(db)).map((member) => member.id),
    };
  }

  return {
    createPortfolio: (name) =>
      act(async (tx) => {
        if (await getPortfolio(db)) return done;
        const member = validateMember({ name, relation: "self" }, { otherNames: [], isSelf: true });
        if (!member.ok) return fail(member.errors);
        const portfolioId = newId();
        await tx.insert("portfolios", { id: portfolioId });
        await tx.insert("members", { id: newId(), portfolioId, ...member.value });
        return done;
      }),

    addMember: (input) =>
      act(async (tx) => {
        const portfolio = await requirePortfolio();
        const otherNames = (await listMembers(db)).map((member) => member.name);
        const checked = validateMember(input, { otherNames, isSelf: false });
        if (!checked.ok) return fail(checked.errors);
        const member = { id: newId(), ...checked.value };
        await tx.insert("members", { ...member, portfolioId: portfolio.id });
        return { ok: true, value: member };
      }),

    updateMember: (id, input) =>
      act(async (tx) => {
        const all = await listMembers(db);
        const current = all.find((member) => member.id === id);
        if (!current) return fail({ member: ["not found"] });
        const checked = validateMember(input, {
          otherNames: all.filter((member) => member.id !== id).map((member) => member.name),
          isSelf: current.relation === "self",
        });
        if (!checked.ok) return fail(checked.errors);
        const { name, relation } = checked.value;
        await tx.update("members", id, {
          name: name === current.name ? undefined : name,
          relation: relation === current.relation ? undefined : relation,
        });
        return done;
      }),

    removeMember: (id) =>
      act(async (tx) => {
        const member = (await listMembers(db)).find((row) => row.id === id);
        if (!member) return done;
        if (member.relation === "self") return fail({ member: ["is yourself"] });
        if (member.heldCount + member.soldCount > 0) return fail({ member: ["still owns holdings"] });
        await tx.softDelete("members", id);
        return done;
      }),

    addHolding: (input) =>
      act(async (tx) => {
        const portfolio = await requirePortfolio();
        const checked = validateHolding(input, await holdingContext());
        if (!checked.ok) return fail(checked.errors);
        const id = newId();
        await tx.insert("holdings", { ...checked.value, id, portfolioId: portfolio.id, status: "held" });
        return { ok: true, value: { id } };
      }),

    updateHolding: (id, input) =>
      act(async (tx) => {
        const current = await findHolding(db, id);
        if (!current) return fail({ holding: ["not found"] });
        if (input.kind != null && input.kind !== current.kind) {
          return fail({ kind: ["can't be changed"] });
        }
        // Undefined means "not sent", so it keeps the stored value. Null clears it.
        const sent = Object.fromEntries(
          Object.entries(input).filter(([, value]) => value !== undefined),
        ) as HoldingInput;
        const checked = validateHolding(
          { ...current, ...sent, kind: current.kind },
          await holdingContext(),
        );
        if (!checked.ok) return fail(checked.errors);
        const changes = Object.fromEntries(
          Object.entries(checked.value).filter(
            ([key, value]) => value !== current[key as keyof HoldingFields],
          ),
        ) as Partial<HoldingFields>;
        await tx.update("holdings", id, changes);
        return done;
      }),

    deleteHolding: (id) => act((tx) => tx.softDelete("holdings", id)),

    restoreHolding: (id) =>
      act(async (tx) => {
        const owner = await deletedOwner(db, id);
        if (!owner || !(await listMembers(db)).some((member) => member.id === owner)) return false;
        await tx.restore("holdings", id);
        return true;
      }),

    recordSale: (id, input) =>
      act(async (tx) => {
        const current = await findHolding(db, id);
        if (!current) return fail({ holding: ["not found"] });
        if (current.status === "sold") return fail({ status: ["is already sold"] });
        const checked = validateSale(input, { today: indiaDate(now()) });
        if (!checked.ok) return fail(checked.errors);
        await tx.update("holdings", id, { status: "sold", ...checked.value });
        return done;
      }),

    saveDeductions: (input) =>
      act(async (tx) => {
        const portfolio = await requirePortfolio();
        const checked = validateDeductions(input);
        if (!checked.ok) return fail(checked.errors);
        const current = await getDeductions(db);
        const changes: Partial<Record<(typeof DEDUCTION_COLUMNS)[keyof typeof DEDUCTION_COLUMNS], number>> = {};
        for (const kind of Object.keys(DEDUCTION_COLUMNS) as (keyof typeof DEDUCTION_COLUMNS)[]) {
          if (checked.value[kind] !== current[kind]) changes[DEDUCTION_COLUMNS[kind]] = checked.value[kind];
        }
        await tx.update("portfolios", portfolio.id, changes);
        return done;
      }),
  };
}
