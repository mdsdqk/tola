import { Hono } from "hono";
import { getHistory } from "./history";
import { getLatestRate, isHealthy, updateRate, type ReadParams } from "./rate";
import { createKvStore } from "./store";

type Bindings = {
  GOLD_DUTY_BP?: string;
  RATE_PROVIDER?: string;
  RATES: KVNamespace;
  RATE_LIMIT?: RateLimit;
};

/** The binding counts over a minute. Keep the two together. */
const RETRY_AFTER_SECONDS = "60";

function context(env: Bindings): ReadParams {
  return {
    config: { goldDutyBps: env.GOLD_DUTY_BP, rateProvider: env.RATE_PROVIDER },
    now: new Date(),
    store: createKvStore(env.RATES),
  };
}

/** Lets the request through when there's no limiter, no address or an error: a price matters more than a count. */
async function isWithinLimit(limiter: RateLimit | undefined, address: string | undefined, path: string) {
  if (!limiter || !address) {
    return true;
  }
  try {
    return (await limiter.limit({ key: `${path}|${address}` })).success;
  } catch {
    console.error("the rate limiter failed");
    return true;
  }
}

export const app = new Hono<{ Bindings: Bindings }>();

app.use("*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
});

app.use("/api/v1/rates/*", async (c, next) => {
  if (!(await isWithinLimit(c.env?.RATE_LIMIT, c.req.header("CF-Connecting-IP"), c.req.path))) {
    c.header("Retry-After", RETRY_AFTER_SECONDS);
    return c.json({ errors: { requests: ["are too many"] } }, 429);
  }
  await next();
});

app.get("/api/health", async (c) => {
  const ok = await isHealthy(context(c.env));
  return c.json({ ok }, ok ? 200 : 503);
});

app.get("/api/v1/rates/latest", async (c) => {
  const result = await getLatestRate(context(c.env));
  return c.json(result.body, result.status);
});

app.get("/api/v1/rates/history", async (c) => {
  const result = await getHistory(context(c.env), c.req.query("days"));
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
