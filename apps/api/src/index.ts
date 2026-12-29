import { Hono } from "hono";
import { getLatestRate } from "./rate";
import { createCacheStore } from "./store";

type Bindings = {
  GOLD_DUTY_BP?: string;
  RATE_PROVIDER?: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("*", async (c, next) => {
  await next();
  c.header("Cache-Control", "no-store");
});

app.get("/api/health", (c) => c.json({ ok: true }));

app.get("/api/rates/latest", async (c) => {
  const result = await getLatestRate({
    config: {
      goldDutyBp: c.env.GOLD_DUTY_BP,
      rateProvider: c.env.RATE_PROVIDER,
    },
    now: new Date(),
    fetch,
    store: createCacheStore(),
  });
  return c.json(result.body, result.status);
});

app.notFound((c) => c.json({ errors: { route: ["not found"] } }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ errors: { server: ["had a problem"] } }, 500);
});

export default app;
