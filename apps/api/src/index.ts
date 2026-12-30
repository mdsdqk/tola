import { Hono } from "hono";
import { getLatestRate, isHealthy, updateRate, type ReadParams } from "./rate";
import { createKvStore } from "./store";

type Bindings = {
  GOLD_DUTY_BP?: string;
  RATE_PROVIDER?: string;
  RATES: KVNamespace;
};

function context(env: Bindings): ReadParams {
  return {
    config: { goldDutyBps: env.GOLD_DUTY_BP, rateProvider: env.RATE_PROVIDER },
    now: new Date(),
    store: createKvStore(env.RATES),
  };
}

export const app = new Hono<{ Bindings: Bindings }>();

app.use("*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
});

app.get("/api/health", async (c) => {
  const ok = await isHealthy(context(c.env));
  return c.json({ ok }, ok ? 200 : 503);
});

app.get("/api/v1/rates/latest", async (c) => {
  const result = await getLatestRate(context(c.env));
  return c.json(result.body, result.status);
});

app.notFound((c) => c.json({ errors: { route: ["not found"] } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ errors: { server: ["had a problem"] } }, 500);
});

export default {
  fetch: app.fetch,
  // Awaited, so that a storage error marks the run as failed in Cloudflare.
  async scheduled(_controller, env) {
    await updateRate({ ...context(env), fetch: (input, init) => fetch(input, init) });
  },
} satisfies ExportedHandler<Bindings>;
