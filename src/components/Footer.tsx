'use client';

import Link from 'next/link';
import { getSensitiveValue } from '@/lib/ignore';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black text-white border-t-2 border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* О платформе */}
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Crypto Tracker</h3>
            <p className="text-gray-300 mb-4">
              Платформа для отслеживания криптовалют в реальном времени. 
              Управляйте своим портфелем и получайте актуальную информацию о рынке.
            </p>
            <div className="flex space-x-4">
              <a href={`https://t.me/${getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                <span className="sr-only">Telegram</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </a>
              <a href={`https://github.com/${getSensitiveValue('CONTACTS.GITHUB', 'dim4576')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">
                <span className="sr-only">GitHub</span>
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                </svg>
              </a>
            </div>
          </div>

          {/* Функции */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Функции</h3>
            <ul className="space-y-2">
              <li><Link href="/coins" className="text-gray-300 hover:text-white transition-colors">Отслеживание цен</Link></li>
              <li><Link href="/my-coins" className="text-gray-300 hover:text-white transition-colors">Управление портфелем</Link></li>
              <li><Link href="/coins" className="text-gray-300 hover:text-white transition-colors">Поиск монет</Link></li>
              <li><Link href="/my-coins" className="text-gray-300 hover:text-white transition-colors">Аналитика</Link></li>
            </ul>
          </div>

          {/* О компании */}
          <div>
            <h3 className="text-lg font-semibold mb-4">О компании</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-gray-300 hover:text-white transition-colors">О нас</Link></li>
              <li><Link href="/contacts" className="text-gray-300 hover:text-white transition-colors">Контакты</Link></li>
              <li><Link href="/" className="text-gray-300 hover:text-white transition-colors">Главная</Link></li>
              <li><Link href="/coins" className="text-gray-300 hover:text-white transition-colors">Криптовалюты</Link></li>
            </ul>
          </div>

          {/* Контакты */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Контакты</h3>
            <div className="text-sm">
              <div className="flex items-center space-x-12">
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">Email:</span>
                  <a href={`mailto:${getSensitiveValue('CONTACTS.EMAIL', 'dim457676@gmail.com')}`} className="text-gray-300 hover:text-white transition-colors">{getSensitiveValue('CONTACTS.EMAIL', 'dim457676@gmail.com')}</a>
                </div>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">Телефон:</span>
                  <a href={`tel:${getSensitiveValue('CONTACTS.PHONE', '+375336649858')}`} className="text-gray-300 hover:text-white transition-colors whitespace-nowrap">{getSensitiveValue('CONTACTS.PHONE', '+375 33 664-98-58')}</a>
                </div>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">Telegram:</span>
                  <a href={`https://t.me/${getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">@{getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}</a>
                </div>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">VK:</span>
                  <a href={`https://vk.com/${getSensitiveValue('CONTACTS.VK', 'dimon9119')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">@{getSensitiveValue('CONTACTS.VK', 'dimon9119')}</a>
                </div>
                <div className="flex items-center">
                  <span className="text-gray-400 mr-2">Instagram:</span>
                  <a href={`https://instagram.com/${getSensitiveValue('CONTACTS.INSTAGRAM', '_chaizer_')}`} target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-white transition-colors">@{getSensitiveValue('CONTACTS.INSTAGRAM', '_chaizer_')}</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Нижняя часть футера */}
        <div className="border-t border-gray-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-300 text-sm">
            © {currentYear} Crypto Tracker. Все права защищены.
          </div>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link href="/privacy" className="text-gray-300 hover:text-white text-sm transition-colors">
              Политика конфиденциальности
            </Link>
            <Link href="/terms" className="text-gray-300 hover:text-white text-sm transition-colors">
              Условия использования
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
} 