// No database on this deployment. Keep the existing device-only journal usable.
export function GET() {
  return Response.json({ providers: [], user: null, home: null }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
