import { NextRequest, NextResponse } from 'next/server';

const API_ORIGIN = (process.env.API_PROXY_ORIGIN ?? 'http://127.0.0.1:5000').replace(
  /\/$/,
  ''
);

export const dynamic = 'force-dynamic';

type RouteCtx = { params: Promise<{ path?: string[] }> };

function pickForwardHeaders(req: NextRequest) {
  const h = new Headers();
  const ct = req.headers.get('content-type');
  if (ct) h.set('content-type', ct);
  const auth = req.headers.get('authorization');
  if (auth) h.set('authorization', auth);
  return h;
}

async function proxy(req: NextRequest, pathSegments: string[]) {
  const sub = pathSegments.length ? pathSegments.join('/') : '';
  const upstreamPath = sub ? `/api/${sub}` : '/api';
  const url = `${API_ORIGIN}${upstreamPath}${req.nextUrl.search}`;

  const init: RequestInit = {
    method: req.method,
    headers: pickForwardHeaders(req),
  };

  if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
    init.body = await req.text();
  }

  const res = await fetch(url, init);
  const body = await res.text();

  const out = new NextResponse(body, { status: res.status });
  const ct = res.headers.get('content-type');
  if (ct) out.headers.set('content-type', ct);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  for (const c of setCookie) {
    out.headers.append('set-cookie', c);
  }
  return out;
}

async function handle(req: NextRequest, ctx: RouteCtx) {
  const { path = [] } = await ctx.params;
  return proxy(req, path);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;
export const HEAD = handle;
