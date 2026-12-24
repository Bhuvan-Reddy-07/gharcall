import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { GharCallProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "GharCall — Never miss a call home",
  description:
    "Multilingual Indian family call companion powered by 6 Sarvam AI products: Saaras v4, Sarvam 105B, Sarvam Prism, Mayura v1, Bulbul v4 Flash, and Sarvam Vision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <GharCallProvider>
          <AppShell>{children}</AppShell>
        </GharCallProvider>
      </body>
    </html>
  );
}
