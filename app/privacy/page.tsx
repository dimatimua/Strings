import React from 'react';

export const metadata = {
  title: 'Політика конфіденційності | Solar Strings',
  description: 'Політика конфіденційності мобільного додатка Solar Strings від TIM-Energy',
};

export default function PrivacyPolicy() {
  const lastUpdated = "12 травня 2026 р.";

  return (
    <main className="min-h-screen bg-slate-950 text-slate-300 py-12 px-6">
      <div className="max-w-3xl mx-auto">
        {/* Заголовок */}
        <header className="border-b border-slate-800 pb-8 mb-8">
          <h1 className="text-4xl font-black text-white mb-4 italic tracking-tighter">
            SOLAR <span className="text-orange-500">STRINGS</span>
          </h1>
          <h2 className="text-2xl font-bold text-white mb-2">Політика конфіденційності</h2>
          <p className="text-sm text-slate-500">Останнє оновлення: {lastUpdated}</p>
        </header>

        {/* Зміст */}
        <div className="space-y-8 leading-relaxed">
          
          <section>
            <p className="mb-4">
              Ця Політика конфіденційності описує, як <strong>TIM-Energy</strong> («ми», «нас» або «наш») збирає, використовує та поширює інформацію під час використання мобільного додатка <strong>Solar Strings</strong> (далі — «Додаток»).
            </p>
          </section>

          <section>
            <h3 className="text-xl font-bold text-orange-400 mb-3">1. Інформація, яку ми збираємо</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <span className="text-white font-semibold font-medium">Дані камери:</span> Додаток потребує доступу до камери вашого пристрою для роботи функції "AI Datasheet Scanner". Зображення з камери обробляються в режимі реального часу для розпізнавання технічних характеристик сонячних панелей і не зберігаються на наших серверах на постійній основі.
              </li>
              <li>
                <span className="text-white font-semibold font-medium">Технічні дані:</span> Ми можемо автоматично збирати технічну інформацію, таку як тип пристрою, версія операційної системи та статистика використання додатка.
              </li>
              <li>
                <span className="text-white font-semibold font-medium">Відсутність персональних даних:</span> Додаток не вимагає реєстрації. Ми не збираємо ваші імена, електронні адреси чи номери телефонів.
              </li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-bold text-orange-400 mb-3">2. Як ми використовуємо інформацію</h3>
            <p>Ми використовуємо зібрані дані виключно для:</p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>Забезпечення роботи функцій додатка.</li>
              <li>Обробки технічних даних панелей через ШІ (API OpenAI та Perplexity).</li>
              <li>Покращення точності алгоритмів розрахунку.</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-bold text-orange-400 mb-3">3. Сторонні сервіси</h3>
            <p>Додаток використовує сторонні сервіси, які можуть збирати інформацію для ідентифікації пристрою або аналізу помилок:</p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>Google Play Services (для розповсюдження додатка та стабільності).</li>
              <li>OpenAI / Perplexity API (для розпізнавання зображень та пошуку специфікацій).</li>
              <li>Supabase (для хостингу бази даних обладнання).</li>
            </ul>
          </section>

          <section>
            <h3 className="text-xl font-bold text-orange-400 mb-3">4. Збереження та захист даних</h3>
            <p>
              Технічні дані, оброблені під час AI-сканування, використовуються лише протягом сесії розрахунку. Ми не продаємо і не передаємо ваші дані третім особам. Ми використовуємо комерційно прийнятні засоби захисту вашої інформації.
            </p>
          </section>

          <section className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800">
            <h3 className="text-xl font-bold text-white mb-3">6. Контакти</h3>
            <p>Якщо у вас виникли запитання щодо цієї Політики конфіденційності, будь ласка, зв’яжіться з нами:</p>
            <p className="mt-4 font-bold text-orange-500">
              Сайт: <a href="https://tim-energy.com.ua" className="underline hover:text-orange-400">tim-energy.com.ua</a>
            </p>
          </section>

        </div>

        <footer className="mt-12 pt-8 border-t border-slate-800 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} TIM-Energy. Всі права захищені.
        </footer>
      </div>
    </main>
  );
}