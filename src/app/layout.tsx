import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | GaragePassport",
    default: "GaragePassport — Digitálna história vozidla",
  },
  description:
    "Každé vozidlo má svoju históriu. GaragePassport ju uchováva na jednom mieste, navždy.",
  keywords: ["servisná história", "vozidlo", "autoservis", "VIN", "QR kód"],
  authors: [{ name: "AutoPas s.r.o." }],
  openGraph: {
    type: "website",
    locale: "sk_SK",
    siteName: "GaragePassport",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f1e" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="sk" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "hsl(var(--card))",
              color: "hsl(var(--card-foreground))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "var(--radius)",
              fontSize: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
