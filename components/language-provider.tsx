'use client'

import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  uk: {
    placeholder: "Модель, виробник або фото...",
    brandSearchTitle: "Пошук бренду:",
    brandSearchDesc: "введіть назву (напр. Longi), щоб побачити моделі в базі.",
    aiSearchTitle: "Пошук через ШІ:",
    aiSearchDesc: "введіть повну назву моделі, якщо її немає в базі.",
    photoSearchTitle: "Фото шильда:",
    photoSearchDesc: "натисніть 📷, щоб система сама розпізнала модель із фото.",
    notFound: "Модель або виробник не знайдені.",
    findWeb: "Знайти через ШІ в Інтернеті",
    aiError: "ШІ не зміг розпізнати модель. Спробуйте інше фото або введіть назву вручну.",
    serverError: "Помилка зв'язку з сервером при обробці фото.",
    uploadError: "Не вдалося завантажити фотографію.",
    fromDb: "З бази даних",
    webSearchError: "Не вдалося знайти панель в інтернеті.",
    modulePassport: "Паспорт модуля",
    panelModel: "Модель панелі",
    manufacturer: "Виробник",
    openDatasheet: "Відкрити Datasheet",
    aiScanner: "AI Datasheet Scanner",
    // --- НОВІ КЛЮЧІ ДЛЯ ТАБЛИЦІ ---
    min: "Мінімально",
    exceeded: "Перевищення",
    max: "Максимально",
    optimal: "Оптимально",
    tooLow: "Замало",
    systemSettings: "Налаштування системи",
    minTemp: "Мінімальна температура (°C)",
    maxInverterVoltage: "Макс. напруга інвертора (V)",
    vocAt: "Voc при",
    voltageNotice: "* Напруга розрахована з урахуванням температурного коефіцієнта для безпеки обладнання.",
    configuration: "Конфігурація",
    panelCount: "Кількість панелей",
    stringVoltage: "Напруга стрінга",
    safetyStatus: "Статус безпеки"
  },
  en: {
    placeholder: "Model, brand, or photo...",
    brandSearchTitle: "Brand search:",
    brandSearchDesc: "enter a name (e.g. Longi) to see models in the DB.",
    aiSearchTitle: "AI Search:",
    aiSearchDesc: "enter the full model name if it's not in the DB.",
    photoSearchTitle: "Nameplate photo:",
    photoSearchDesc: "tap 📷 for the system to recognize the model.",
    notFound: "Model or brand not found.",
    findWeb: "Find via AI on the Web",
    aiError: "AI couldn't recognize the model. Try another photo or enter the name manually.",
    serverError: "Server connection error during photo processing.",
    uploadError: "Failed to upload photo.",
    fromDb: "From database",
    webSearchError: "Failed to find the panel on the web.",
    modulePassport: "Module Passport",
    panelModel: "Panel Model",
    manufacturer: "Manufacturer",
    openDatasheet: "Open Datasheet",
    aiScanner: "AI Datasheet Scanner",
    // --- NEW KEYS FOR TABLE ---
    min: "Minimum",
    exceeded: "Exceeded",
    max: "Maximum",
    optimal: "Optimal",
    tooLow: "Too Low",
    systemSettings: "System Settings",
    minTemp: "Min Temperature (°C)",
    maxInverterVoltage: "Max Inverter Voltage (V)",
    vocAt: "Voc at",
    voltageNotice: "* Voltage is calculated considering the temperature coefficient for equipment safety.",
    configuration: "Configuration",
    panelCount: "Panel Count",
    stringVoltage: "String Voltage",
    safetyStatus: "Safety Status"
  }
};

type Language = 'uk' | 'en';
type Translations = typeof translations.uk;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('uk');

  // Завантажуємо збережену мову з пам'яті телефону при відкритті
  useEffect(() => {
    const saved = localStorage.getItem('app-lang') as Language;
    if (saved === 'uk' || saved === 'en') setLanguage(saved);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app-lang', lang);
  };

  const t = (key: keyof Translations) => {
    return translations[language][key as keyof Translations] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};