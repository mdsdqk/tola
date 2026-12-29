import { expect, test } from "vitest";
import app from "../src/index";

test("404 body", async () => {
  const response = await app.request("/api/rates");
  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ errors: { route: ["not found"] } });
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});

test("health", async () => {
  const response = await app.request("/api/health");
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
});

test("fixture latest rate", async () => {
  const response = await app.request("/api/rates/latest", undefined, {
    GOLD_DUTY_BP: "1500",
    RATE_PROVIDER: "fixture",
  });
  expect(response.status).toBe(200);
  const body = (await response.json()) as {
    rate: { fineness: number; pricePaisePerGram: number; source: string; asOf: string };
  };
  expect(body.rate.fineness).toBe(999);
  expect(body.rate.pricePaisePerGram).toBe(1000000);
  expect(body.rate.source).toBe("scheduled");
  expect(body.rate.asOf.endsWith(":00:00.000Z")).toBe(true);
});

test("bad duty on the latest route gives 500", async () => {
  const response = await app.request("/api/rates/latest", undefined, {
    GOLD_DUTY_BP: "9000",
    RATE_PROVIDER: "fixture",
  });
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ errors: { server: ["had a problem"] } });
});
