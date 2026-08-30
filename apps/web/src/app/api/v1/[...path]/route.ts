import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.API_INTERNAL_URL ?? "https://vyra-api-bgu9.onrender.com/api";

async function proxy(request: NextRequest, path: string[]): Promise<NextResponse> {
  const target = `${API_URL}/${path.join("/")}${request.nextUrl.search}`;
  const headers = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const auth = request.headers.get("authorization");
  if (auth) headers.set("authorization", auth);

  const init: RequestInit = {
    method: request.method,
    headers,
    cache: "no-store",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    const body = await request.text();
    if (body) init.body = body;
  }

  const res = await fetch(target, init);
  const data = await res.text();
  const outHeaders = new Headers();
  const ct = res.headers.get("content-type");
  if (ct) outHeaders.set("content-type", ct);
  return new NextResponse(data, { status: res.status, headers: outHeaders });
}

export function GET(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
export function POST(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
export function PUT(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
export function PATCH(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
export function DELETE(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
export function OPTIONS(request: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then((p) => proxy(request, p.path));
}
