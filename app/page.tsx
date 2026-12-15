import { redirect } from "next/navigation";

// The public landing page normally wins via the beforeFiles rewrite.
// Keep query parameters if a host runs the page entry point directly.
export default async function Home({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (value === undefined) continue;
    for (const item of Array.isArray(value) ? value : [value]) query.append(key, item);
  }
  redirect("/index.html" + (query.size ? "?" + query.toString() : ""));
}
