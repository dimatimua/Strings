import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// import { PwaRegister } from "@/components/pwa-register";
// НОВЕ: Імпортуємо мовні компоненти
import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

export const viewport: Viewport = {
  themeColor: "#f97316",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export const metadata: Metadata = {
  title: "Solar Strings",
  description: "Розрахунок кількості панелей у стрінгу",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Strings",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk" className="dark">
      <body className={`${inter.className} bg-background text-foreground antialiased relative`}>
        <PwaRegister />
        
        {/* НОВЕ: Огортаємо все в Провайдер мови */}
        <LanguageProvider>
          <LanguageSwitcher />
          {children}
        </LanguageProvider>
        
      </body>
    </html>
  );
}