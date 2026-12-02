import type { Metadata } from "next";
import { Mitr, Sarabun } from "next/font/google";
import "./globals.css";

const mitr = Mitr({
  weight: ["400", "500", "600", "700"],
  variable: "--font-mitr",
  subsets: ["latin", "thai"],
  display: "swap",
});

const sarabun = Sarabun({
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sarabun",
  subsets: ["latin", "thai"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Disbursement System",
  description: "Disbursement System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${mitr.variable} ${sarabun.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
