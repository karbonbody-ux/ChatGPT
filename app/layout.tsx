import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Новицкий. Интеллектуальная ручная работа.",
  description: "Современные каркасные дома под ключ. Проектирование, строительство и контроль качества.",
  openGraph: { title: "Новицкий. Интеллектуальная ручная работа.", description: "Каркасные дома в Ульяновске и Подмосковье.", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
