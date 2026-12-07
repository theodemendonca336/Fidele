import type { NextRequest } from "next/server";

/** Endereço público do site, como o navegador vê (inclusive atrás da Vercel). */
export function origemPublica(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return request.nextUrl.origin;
  const proto =
    request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  return `${proto}://${host}`;
}
