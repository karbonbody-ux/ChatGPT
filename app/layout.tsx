import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KARBON BODY — Дома, в которых продумано всё",
  description: "Современные каркасные дома под ключ. Проектирование, строительство и контроль качества.",
  metadataBase: new URL("https://karbonbody-ux.github.io"),
  openGraph: { title: "KARBON BODY", description: "Архитектура для жизни.", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
