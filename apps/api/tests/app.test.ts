import { afterEach, beforeEach, expect, test, vi } from "vitest";
import worker, { app } from "../src/index";
import { answers, memoryKv, validQuote } from "./helpers";

const KEY = "latest-rate";
const env = (kv: KVNamespace, vars: Record<string, string> = {}) => ({
  GOLD_DUTY_BP: "1500",
  RATE_PROVIDER: "gold-api",
  RATES: kv,
  ...vars,
});

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

test("404 body", async () => {
  const response = await app.request("/api/v1/rates");
  expect(response.status).toBe(404);
  expect(await response.json()).toEqual({ errors: { route: ["not found"] } });
  expect(response.headers.get("Cache-Control")).toBe("no-store");
});

test("the job's rate is what phones get, and a request never asks gold-api", async () => {
  const { kv } = memoryKv();
  const provider = vi.fn(answers(validQuote({ updatedAt: new Date().toISOString() })));
  vi.stubGlobal("fetch", provider);

  expect((await app.request("/api/v1/rates/latest", undefined, env(kv))).status).toBe(503);
  expect((await app.request("/api/health", undefined, env(kv))).status).toBe(503);
  expect(provider).not.toHaveBeenCalled();

  await worker.scheduled({} as ScheduledController, env(kv));
  expect(provider).toHaveBeenCalledTimes(1);

  const response = await app.request("/api/v1/rates/latest", undefined, env(kv));
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ rate: { pricePaisePerGram: 1255837, stale: false } });
  const health = await app.request("/api/health", undefined, env(kv));
  expect(health.status).toBe(200);
  expect(await health.json()).toEqual({ ok: true });
  expect(provider).toHaveBeenCalledTimes(1);
});

test.each([["not JSON", "{"], ["not a rate", '{"id":1}']])("a saved value that is %s gives 503", async (_name, text) => {
  const { kv } = memoryKv({ [KEY]: text });
  expect((await app.request("/api/v1/rates/latest", undefined, env(kv))).status).toBe(503);
});

test("a storage error gives 500, and fails the job", async () => {
  const kv = { get: () => Promise.reject(new Error("KV is down")) } as unknown as KVNamespace;
  vi.stubGlobal("fetch", answers(validQuote({ updatedAt: new Date().toISOString() })));
  const response = await app.request("/api/v1/rates/latest", undefined, env(kv));
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ errors: { server: ["had a problem"] } });
  await expect(worker.scheduled({} as ScheduledController, env(kv))).rejects.toThrow("KV is down");
});

test("the fixture answers without storage", async () => {
  const { kv, data } = memoryKv();
  const fixture = env(kv, { RATE_PROVIDER: "fixture" });
  const response = await app.request("/api/v1/rates/latest", undefined, fixture);
  expect(response.status).toBe(200);
  const body = (await response.json()) as { rate: Record<string, unknown> };
  expect(body.rate).toMatchObject({ fineness: 999, pricePaisePerGram: 1000000, source: "scheduled", stale: false });
  expect(String(body.rate.asOf)).toMatch(/:00:00\.000Z$/);
  expect((await app.request("/api/health", undefined, fixture)).status).toBe(200);
  expect(data.size).toBe(0);
});

test("a wrong duty gives 500", async () => {
  const { kv } = memoryKv();
  const response = await app.request("/api/v1/rates/latest", undefined, env(kv, { GOLD_DUTY_BP: "9000" }));
  expect(response.status).toBe(500);
  expect(await response.json()).toEqual({ errors: { server: ["had a problem"] } });
});
