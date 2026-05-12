import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Імпорт компонентів для PWA та мультимовності
import { PwaRegister } from "@/components/pwa-register";
import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";

const inter = Inter({ subsets: ["latin", "cyrillic"] });

// Налаштування вьюпорта (важливо для мобільних пристроїв та PWA)
export const viewport: Viewport = {
  themeColor: "#f97316",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1, // Запобігає зуму при тапі на інпути в iOS
};

// Метадані для браузера, PWA та Apple
export const metadata: Metadata = {
  title: "Solar Strings",
  description: "Розрахунок кількості панелей у стрінгу",
  manifest: "/manifest.json",
  // --- ДОДАНО: Налаштування іконок (Favicon) ---
  icons: {
    icon: '/icon.png',       // Для вкладок браузера
    shortcut: '/icon.png',  // Для закладок
    apple: '/icon.png',     // Для головного екрана iPhone
  },
  // --------------------------------------------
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
      <body className={`${inter.className} bg-[#0a0a0b] text-foreground antialiased relative`}>
        
        {/* Ініціалізація Service Worker для роботи як додаток */}
        <PwaRegister />
        
        {/* Огортаємо все в Провайдер мови */}
        <LanguageProvider>
          {/* Кнопка перемикання мов (УКР/ENG) */}
          <LanguageSwitcher />
          
          {/* Основний контент сторінки */}
          {children}
        </LanguageProvider>
        
      </body>
    </html>
  );
}