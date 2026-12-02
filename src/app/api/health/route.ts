import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" };

export async function GET() {
  const backendConfigured = Boolean(
    process.env.NEXT_PUBLIC_NHOST_SUBDOMAIN && process.env.NEXT_PUBLIC_NHOST_REGION,
  );
  return NextResponse.json(
    {
      status: "ok",
      service: "pub-rubio-pedidos",
      backendConfigured,
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: NO_STORE },
  );
}

export async function HEAD() {
  return new NextResponse(null, { status: 200, headers: NO_STORE });
}
