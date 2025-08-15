'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      {/* Hero секция */}
      <section className="relative py-20 overflow-hidden">
        {/* Фоновое изображение */}
        <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20"
             style={{
               backgroundImage: 'url("/images/crypto/background.svg")'
             }}>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <img 
              src="/images/crypto/crypto-main.svg"
              alt="Криптовалюты"
              className="w-24 h-24 mx-auto rounded-full object-cover shadow-2xl"
            />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Crypto Tracker
          </h1>
          <p className="text-lg md:text-xl mb-8 text-white max-w-3xl mx-auto">
            Отслеживайте криптовалюты в реальном времени, управляйте своим портфелем и получайте актуальную информацию о рынке
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
                          <Link href="/coins" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base">
              Перейти к монетам
            </Link>
            ) : (
              <Link href="/coins" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base">
                Начать отслеживание
              </Link>
            )}
            <Link href="/my-coins" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base">
              Мой портфель
            </Link>
            <Link href="/about" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base">
              О нас
            </Link>
            <Link href="/contacts" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base">
              Контакты
            </Link>
          </div>
        </div>
      </section>

      {/* Основные возможности */}
      <section className="py-20 bg-slate-900 bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Возможности платформы
            </h2>
            <p className="text-lg text-white max-w-3xl mx-auto">
              Все необходимые инструменты для эффективного управления криптовалютным портфелем
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Отслеживание цен</h3>
              <p className="text-gray-200 text-base">Реальные цены и графики для всех популярных криптовалют</p>
            </div>
            
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Управление портфелем</h3>
              <p className="text-gray-200 text-base">Создавайте и управляйте своим криптовалютным портфелем</p>
            </div>
            
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
              <div className="w-16 h-16 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Аналитика</h3>
              <p className="text-gray-200 text-base">Детальная статистика и аналитика по вашим инвестициям</p>
            </div>
          </div>
        </div>
      </section>

      {/* Популярные криптовалюты */}
      <section className="py-20 bg-slate-900 bg-opacity-60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Популярные криптовалюты
            </h2>
            <p className="text-lg text-white max-w-3xl mx-auto">
              Отслеживайте топовые монеты и будьте в курсе последних изменений
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Bitcoin', symbol: 'BTC', image: '/images/crypto/bitcoin.svg' },
              { name: 'Ethereum', symbol: 'ETH', image: '/images/crypto/ethereum.svg' },
              { name: 'Cardano', symbol: 'ADA', image: '/images/crypto/cardano.svg' },
              { name: 'Solana', symbol: 'SOL', image: '/images/crypto/solana.svg' },
            ].map((coin, index) => (
              <div key={index} className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-4 rounded-xl border border-slate-600 shadow-xl hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300 text-center">
                <img 
                  src={coin.image} 
                  alt={coin.name}
                  className="w-12 h-12 mx-auto mb-3 rounded-full object-cover"
                />
                <h3 className="text-lg font-bold text-white mb-2">{coin.name}</h3>
                <p className="text-white font-mono font-semibold">{coin.symbol}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA секция */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Готовы начать?
          </h2>
          <p className="text-lg mb-8 text-white">
            Присоединяйтесь к тысячам пользователей, которые уже отслеживают криптовалюты
          </p>
          <Link href="/coins" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base inline-block">
            Начать отслеживание
          </Link>
        </div>
      </section>
    </div>
  );
}
