'use client';

import Link from 'next/link';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Hero секция */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
             style={{
               backgroundImage: 'url("/images/crypto/background.svg")'
             }}>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <img 
              src="/images/crypto/crypto-main.svg"
              alt="О нас"
              className="w-24 h-24 mx-auto rounded-full object-cover shadow-2xl"
            />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            О нас
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-white max-w-3xl mx-auto">
            Мы создаем будущее криптовалютного трейдинга, объединяя инновации с надежностью
          </p>
        </div>
      </section>

      {/* Основные принципы */}
      <section className="py-20 bg-slate-900 bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Наши принципы
            </h2>
            <p className="text-lg text-white max-w-3xl mx-auto">
              Фундамент, на котором строится наша платформа
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Цели */}
                         <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
                             <h3 className="text-xl font-bold text-white mb-3">Цели</h3>
               <p className="text-gray-200 text-base">
                 Создать самую надежную и удобную платформу для управления криптовалютными активами, 
                 доступную каждому инвестору независимо от уровня опыта
               </p>
            </div>
            
            {/* Задачи */}
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Задачи</h3>
              <p className="text-gray-200 text-base">
                Обеспечить пользователей точными данными в реальном времени, 
                интуитивными инструментами анализа и безопасным управлением портфелем
              </p>
            </div>
            
            {/* Профессионализм */}
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Профессионализм</h3>
              <p className="text-gray-200 text-base">
                Наша команда состоит из экспертов в области блокчейна, 
                финансов и технологий с многолетним опытом разработки
              </p>
            </div>
            
            {/* Доверие */}
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Доверие</h3>
              <p className="text-gray-200 text-base">
                Мы заслужили доверие тысяч пользователей благодаря 
                прозрачности, безопасности и стабильной работе платформы
              </p>
            </div>
            
            {/* Компетентность */}
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Компетентность</h3>
              <p className="text-gray-200 text-base">
                Постоянно совершенствуем наши технологии, 
                следуем лучшим практикам и внедряем инновационные решения
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Наша миссия */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Наша миссия
          </h2>
          <p className="text-lg mb-8 text-white leading-relaxed">
            Мы стремимся демократизировать доступ к криптовалютным инвестициям, 
            предоставляя профессиональные инструменты и надежную платформу для всех, 
            кто хочет участвовать в цифровой экономике будущего.
          </p>
          <p className="text-lg text-gray-300 leading-relaxed">
            Наша цель - сделать криптовалютный трейдинг простым, безопасным и доступным, 
            сохраняя при этом высочайшие стандарты качества и надежности.
          </p>
        </div>
      </section>

      {/* CTA секция */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Присоединяйтесь к нам
          </h2>
          <p className="text-lg mb-8 text-white">
            Станьте частью сообщества, которое формирует будущее финансов
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
                         <Link href="/coins" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base inline-block">
               Начать трейдинг
             </Link>
             <Link href="/" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base inline-block">
               На главную
             </Link>
          </div>
        </div>
      </section>
    </div>
  );
} 