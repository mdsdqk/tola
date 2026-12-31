import { expect, test, vi } from "vitest";

import { once } from "./once";

test("a second tap does nothing until the screen has opened", () => {
  let time = 0;
  const run = vi.fn();
  const open = once(run, () => time);

  open("/holdings/a");
  time = 150;
  open("/holdings/a");
  time = 599;
  open("/holdings/b");
  expect(run.mock.calls).toEqual([["/holdings/a"]]);

  time = 600;
  open("/holdings/b");
  expect(run.mock.calls).toEqual([["/holdings/a"], ["/holdings/b"]]);
});

test("opening and closing don't block each other", () => {
  const time = () => 0;
  const push = vi.fn();
  const back = vi.fn();
  once(push, time)();
  once(back, time)();
  expect(push).toHaveBeenCalledTimes(1);
  expect(back).toHaveBeenCalledTimes(1);
});
