import type { Acquisition, Fineness, HoldingStatus, JewelleryType, Kind, Relation } from "@tola/core";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** What a new portfolio starts with, and what is shown before there is one. */
export const DEFAULT_DEDUCTIONS = { jewellery: 1000, coin: 300, bar: 200, digital: 300, sgb: 0 };

const stamps = () => ({
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  deletedAt: text("deleted_at"),
});

export const portfolios = sqliteTable("portfolios", {
  id: text("id").primaryKey(),
  buybackJewelleryBps: integer("buyback_jewellery_bps").notNull().default(DEFAULT_DEDUCTIONS.jewellery),
  buybackCoinBps: integer("buyback_coin_bps").notNull().default(DEFAULT_DEDUCTIONS.coin),
  buybackBarBps: integer("buyback_bar_bps").notNull().default(DEFAULT_DEDUCTIONS.bar),
  buybackDigitalBps: integer("buyback_digital_bps").notNull().default(DEFAULT_DEDUCTIONS.digital),
  buybackSgbBps: integer("buyback_sgb_bps").notNull().default(DEFAULT_DEDUCTIONS.sgb),
  ...stamps(),
});

export const members = sqliteTable("members", {
  id: text("id").primaryKey(),
  portfolioId: text("portfolio_id")
    .notNull()
    .references(() => portfolios.id),
  name: text("name").notNull(),
  relation: text("relation").$type<Relation>().notNull(),
  ...stamps(),
});

export const holdings = sqliteTable(
  "holdings",
  {
    id: text("id").primaryKey(),
    portfolioId: text("portfolio_id")
      .notNull()
      .references(() => portfolios.id),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id),
    kind: text("kind").$type<Kind>().notNull(),
    name: text("name").notNull(),
    jewelleryType: text("jewellery_type").$type<JewelleryType>(),
    fineness: integer("fineness").$type<Fineness>(),
    grossWeightMg: integer("gross_weight_mg"),
    netWeightMg: integer("net_weight_mg"),
    huid: text("huid"),
    currentValuePaise: integer("current_value_paise"),
    acquisition: text("acquisition").$type<Acquisition>().notNull(),
    acquiredOn: text("acquired_on"),
    purchasePricePaise: integer("purchase_price_paise"),
    makingChargesPaise: integer("making_charges_paise"),
    gstPaise: integer("gst_paise"),
    seller: text("seller"),
    notes: text("notes"),
    status: text("status").$type<HoldingStatus>().notNull().default("held"),
    soldOn: text("sold_on"),
    salePricePaise: integer("sale_price_paise"),
    ...stamps(),
  },
  (table) => [
    index("holdings_list_idx").on(table.portfolioId, table.status, table.createdAt),
    index("holdings_member_idx").on(table.memberId),
  ],
);

export const goldRates = sqliteTable(
  "gold_rates",
  {
    id: text("id").primaryKey(),
    pricePaisePerGram: integer("price_paise_per_gram").notNull(),
    asOf: text("as_of").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [index("gold_rates_latest_idx").on(table.asOf)],
);

export const appState = sqliteTable("app_state", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

/** The server's last price of each finished day in India. */
export const dailyRates = sqliteTable("daily_rates", {
  date: text("date").primaryKey(),
  pricePaisePerGram: integer("price_paise_per_gram").notNull(),
});
