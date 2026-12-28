import type { Metadata } from "next";
import { JetBrains_Mono, Lexend } from "next/font/google";
import type { ReactNode } from "react";
import { AuthProvider } from "@/components/auth";
import "./globals.css";

const sans = Lexend({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Coder: learn Python by doing", template: "%s | Coder" },
  description: "Short Python questions you can solve in your browser.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
