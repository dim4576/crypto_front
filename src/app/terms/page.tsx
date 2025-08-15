'use client';

import Link from 'next/link';

export default function TermsPage() {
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
              alt="Условия использования"
              className="w-24 h-24 mx-auto rounded-full object-cover shadow-2xl"
            />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Условия использования
          </h1>
          <p className="text-lg md:text-xl mb-8 text-white max-w-3xl mx-auto">
            Лицензия и правовые условия использования платформы Crypto Tracker
          </p>
        </div>
      </section>

      {/* Основной контент */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-8 rounded-2xl border border-slate-600 shadow-2xl">
            
            {/* Краткая информация о лицензии */}
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                GNU Affero General Public License v3.0
              </h2>
              <p className="text-lg text-gray-300 mb-6">
                Этот проект распространяется под лицензией AGPL-3.0, которая защищает свободу пользователей и разработчиков
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <div className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  ✅ Коммерческое использование разрешено
                </div>
                <div className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  ✅ Модификация кода разрешена
                </div>
                <div className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
                  ❌ Закрытие исходников запрещено
                </div>
              </div>
            </div>

            {/* Основные разделы лицензии */}
            <div className="space-y-8">
              
              {/* Разрешения */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Что разрешено</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Использовать в коммерческих целях и продавать</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Модифицировать и улучшать код</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Распространять модифицированные версии</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Использовать в собственных проектах</span>
                  </li>
                </ul>
              </div>

              {/* Ограничения */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Что запрещено</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-start">
                    <span className="text-red-400 mr-3 mt-1">✗</span>
                    <span>Скрывать или закрывать исходный код</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-red-400 mr-3 mt-1">✗</span>
                    <span>Использовать в проприетарном ПО без открытия исходников</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-red-400 mr-3 mt-1">✗</span>
                    <span>Нарушать авторские права и условия лицензии</span>
                  </li>
                </ul>
              </div>

              {/* Сетевые требования */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Сетевые требования AGPL-3.0</h3>
                <div className="bg-blue-900 bg-opacity-30 p-4 rounded-lg border border-blue-500">
                  <p className="text-blue-200 text-lg font-medium mb-2">⚠️ Важно для веб-приложений:</p>
                  <p className="text-blue-100">
                    Если вы запускаете модифицированную версию на сервере, доступном пользователям через сеть, 
                    вы <strong>ОБЯЗАНЫ</strong> предоставить пользователям доступ к исходному коду этой модифицированной версии.
                  </p>
                </div>
              </div>

              {/* Требования при использовании */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Требования при использовании</h3>
                <ol className="space-y-3 text-gray-200 list-decimal list-inside">
                  <li>Сохраняйте уведомления о лицензии во всех файлах</li>
                  <li>Указывайте изменения, если модифицируете код</li>
                  <li>Распространяйте под той же лицензией AGPL-3.0</li>
                  <li>Предоставляйте исходный код при сетевом использовании</li>
                  <li>Включайте копию лицензии при распространении</li>
                </ol>
              </div>

              {/* Ссылки */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Полезные ссылки</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <a 
                    href="https://www.gnu.org/licenses/agpl-3.0.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-lg text-center transition-colors"
                  >
                    <div className="font-semibold">Официальный сайт AGPL-3.0</div>
                    <div className="text-sm text-blue-200">Полный текст лицензии</div>
                  </a>
                  <a 
                    href="https://www.gnu.org/licenses/why-affero-gpl.html" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-green-600 hover:bg-green-700 text-white p-4 rounded-lg text-center transition-colors"
                  >
                    <div className="font-semibold">Объяснение AGPL-3.0</div>
                    <div className="text-sm text-green-200">Почему была создана эта лицензия</div>
                  </a>
                </div>
              </div>

              {/* Контакты */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Вопросы по лицензии?</h3>
                <p className="text-gray-300 mb-4">
                  Если у вас есть вопросы по использованию этого проекта под AGPL-3.0, 
                  обратитесь к нашим специалистам:
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a 
                    href="mailto:dim457676@gmail.com" 
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold text-center transition-colors"
                  >
                    Написать на email
                  </a>
                  <a 
                    href="https://t.me/doc_chaizer" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold text-center transition-colors"
                  >
                    Написать в Telegram
                  </a>
                </div>
              </div>
            </div>

            {/* Кнопка возврата */}
            <div className="text-center mt-12">
              <Link 
                href="/" 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              >
                Вернуться на главную
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 