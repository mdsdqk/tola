import { describe, expect, it } from 'vitest';
import worker, { type Env } from '../src/index';

const SITE = 'https://tola.s3q.io';

function setup({ allowed = true, broken = false } = {}) {
  const saved: string[] = [];
  const env = {
    ASSETS: { fetch: async () => new Response('problem page') },
    INVITE_LIMIT: { limit: async () => ({ success: allowed }) },
    INVITES: {
      prepare: () => ({
        bind: (email: string) => ({
          run: async () => {
            if (broken) throw new Error('down');
            saved.push(email);
          },
        }),
      }),
    },
  } as unknown as Env;
  const post = (fields: Record<string, string>, origin = SITE) => {
    const body = new URLSearchParams(fields).toString();
    const request = new Request(`${SITE}/invite`, {
      method: 'POST',
      body,
      headers: { origin, 'content-type': 'application/x-www-form-urlencoded', 'content-length': String(body.length) },
    });
    return worker.fetch(request as Parameters<typeof worker.fetch>[0], env);
  };
  return { saved, post };
}

describe('asking for an invite', () => {
  it('saves the address in lower case and shows the thank-you page', async () => {
    const { saved, post } = setup();
    const response = await post({ email: ' Asha@Example.com ', website: '' });
    expect(response.status).toBe(303);
    expect(response.headers.get('location')).toBe(`${SITE}/invited`);
    expect(saved).toEqual(['asha@example.com']);
  });

  it.each(['', 'asha', 'asha@example', 'a b@example.com', `${'a'.repeat(250)}@example.com`])('refuses %j', async (email) => {
    const { saved, post } = setup();
    expect((await post({ email })).status).toBe(400);
    expect(saved).toEqual([]);
  });

  it('saves nothing for bots, other websites or too many requests', async () => {
    const bot = setup();
    expect((await bot.post({ email: 'a@example.com', website: 'x' })).status).toBe(303);
    const other = setup();
    expect((await other.post({ email: 'a@example.com' }, 'https://example.com')).status).toBe(403);
    const busy = setup({ allowed: false });
    expect((await busy.post({ email: 'a@example.com' })).status).toBe(429);
    expect([...bot.saved, ...other.saved, ...busy.saved]).toEqual([]);
  });

  it("says so when the address can't be saved", async () => {
    expect((await setup({ broken: true }).post({ email: 'a@example.com' })).status).toBe(500);
  });
});
