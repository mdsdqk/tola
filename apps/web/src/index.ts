export interface Env {
  ASSETS: Fetcher;
  INVITES: D1Database;
  INVITE_LIMIT: RateLimit;
}

const EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]+$/;
const LONGEST_EMAIL = 254;
const LARGEST_FORM = 2048;

async function problem(request: Request, env: Env, status: number): Promise<Response> {
  const page = await env.ASSETS.fetch(new URL('/invite-problem', request.url));
  return new Response(page.body, { status, headers: page.headers });
}

async function askForInvite(request: Request, env: Env): Promise<Response> {
  const { origin } = new URL(request.url);
  // Stops other websites from submitting the form on a visitor's behalf.
  if (request.headers.get('origin') !== origin) return problem(request, env, 403);
  if (Number(request.headers.get('content-length') ?? Infinity) > LARGEST_FORM) return problem(request, env, 413);

  const { success } = await env.INVITE_LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'unknown' });
  if (!success) return problem(request, env, 429);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return problem(request, env, 400);
  }

  const done = Response.redirect(`${origin}/invited`, 303);
  // People can't see this field. A bot that fills it in is told it worked.
  if (form.get('website')) return done;

  const typed = form.get('email');
  const email = typeof typed === 'string' ? typed.trim().toLowerCase() : '';
  if (email.length > LONGEST_EMAIL || !EMAIL.test(email)) return problem(request, env, 400);

  try {
    await env.INVITES.prepare('INSERT INTO invites (email, asked_at) VALUES (?, ?) ON CONFLICT (email) DO NOTHING')
      .bind(email, new Date().toISOString())
      .run();
  } catch {
    // The error itself is left out, in case it quotes the address.
    console.error('An invite request could not be saved');
    return problem(request, env, 500);
  }
  return done;
}

// Pages are served from public/ without running this.
export default {
  async fetch(request, env) {
    const { origin, pathname } = new URL(request.url);
    if (pathname !== '/invite') return new Response('Not found', { status: 404 });
    if (request.method !== 'POST') return Response.redirect(`${origin}/`, 302);
    return askForInvite(request, env);
  },
} satisfies ExportedHandler<Env>;
