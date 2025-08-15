'use client';

import Link from 'next/link';

export default function PrivacyPage() {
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
              alt="Политика конфиденциальности"
              className="w-24 h-24 mx-auto rounded-full object-cover shadow-2xl"
            />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Политика конфиденциальности
          </h1>
          <p className="text-lg md:text-xl mb-8 text-white max-w-3xl mx-auto">
            Как мы защищаем и используем ваши персональные данные
          </p>
        </div>
      </section>

      {/* Основной контент */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-8 rounded-2xl border border-slate-600 shadow-2xl">
            
            {/* Введение */}
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                Защита вашей конфиденциальности
              </h2>
              <p className="text-lg text-gray-300">
                Мы серьезно относимся к защите ваших персональных данных и соблюдаем все требования 
                по защите информации пользователей
              </p>
            </div>

            {/* Основные разделы */}
            <div className="space-y-8">
              
              {/* Сбор данных */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Какие данные мы собираем</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-start">
                    <span className="text-blue-400 mr-3 mt-1">•</span>
                    <span>Информация для регистрации (имя пользователя, email)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-400 mr-3 mt-1">•</span>
                    <span>Данные о вашем портфеле криптовалют</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-400 mr-3 mt-1">•</span>
                    <span>Техническая информация (IP-адрес, тип браузера)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-400 mr-3 mt-1">•</span>
                    <span>Сообщения обратной связи</span>
                  </li>
                </ul>
              </div>

              {/* Использование данных */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Как мы используем ваши данные</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Предоставление услуг платформы</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Улучшение функциональности и безопасности</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Техническая поддержка и обслуживание</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Соблюдение юридических обязательств</span>
                  </li>
                </ul>
              </div>

              {/* Защита данных */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Как мы защищаем ваши данные</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-900 bg-opacity-30 p-4 rounded-lg border border-green-500">
                    <h4 className="text-green-300 font-semibold mb-2">🔒 Шифрование</h4>
                    <p className="text-green-200 text-sm">
                      Все данные передаются по защищенным соединениям HTTPS
                    </p>
                  </div>
                  <div className="bg-blue-900 bg-opacity-30 p-4 rounded-lg border border-blue-500">
                    <h4 className="text-blue-300 font-semibold mb-2">🛡️ Безопасность</h4>
                    <p className="text-blue-200 text-sm">
                      Современные методы защиты от несанкционированного доступа
                    </p>
                  </div>
                  <div className="bg-purple-900 bg-opacity-30 p-4 rounded-lg border border-purple-500">
                    <h4 className="text-purple-300 font-semibold mb-2">📊 Мониторинг</h4>
                    <p className="text-purple-200 text-sm">
                      Постоянный контроль безопасности системы
                    </p>
                  </div>
                  <div className="bg-yellow-900 bg-opacity-30 p-4 rounded-lg border border-yellow-500">
                    <h4 className="text-yellow-300 font-semibold mb-2">🔄 Резервное копирование</h4>
                    <p className="text-yellow-200 text-sm">
                      Регулярное создание резервных копий данных
                    </p>
                  </div>
                </div>
              </div>

              {/* Передача данных */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Передача данных третьим лицам</h3>
                <div className="bg-yellow-900 bg-opacity-30 p-4 rounded-lg border border-yellow-500 mb-4">
                  <p className="text-yellow-200 text-lg font-medium mb-2">⚠️ Важно:</p>
                  <p className="text-yellow-100">
                    Мы НЕ продаем, НЕ обмениваем и НЕ передаем ваши персональные данные третьим лицам 
                    без вашего явного согласия, за исключением случаев, предусмотренных законом.
                  </p>
                </div>
                <p className="text-gray-300">
                  Исключения составляют только случаи, когда это необходимо для предоставления услуг 
                  (например, API криптобирж) или требуется по закону.
                </p>
              </div>

              {/* Права пользователей */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Ваши права</h3>
                <ul className="space-y-3 text-gray-200">
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Получить доступ к своим персональным данным</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Исправить неточные или неполные данные</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Удалить свои данные (право на забвение)</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Ограничить обработку данных</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-green-400 mr-3 mt-1">✓</span>
                    <span>Перенести данные в другую систему</span>
                  </li>
                </ul>
              </div>

              {/* Cookies */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Использование Cookies</h3>
                <p className="text-gray-300 mb-4">
                  Мы используем cookies для улучшения работы сайта и вашего пользовательского опыта:
                </p>
                <ul className="space-y-2 text-gray-200 text-sm">
                  <li>• <strong>Необходимые cookies:</strong> для базовой функциональности сайта</li>
                  <li>• <strong>Функциональные cookies:</strong> для запоминания ваших предпочтений</li>
                  <li>• <strong>Аналитические cookies:</strong> для понимания использования сайта</li>
                </ul>
              </div>

              {/* Контакты */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Вопросы по конфиденциальности?</h3>
                <p className="text-gray-300 mb-4">
                  Если у вас есть вопросы по нашей политике конфиденциальности или вы хотите 
                  воспользоваться своими правами, свяжитесь с нами:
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

              {/* Обновления политики */}
              <div className="bg-slate-700 bg-opacity-50 p-6 rounded-xl border border-slate-500">
                <h3 className="text-2xl font-bold text-white mb-4">Обновления политики</h3>
                <p className="text-gray-300 mb-4">
                  Мы можем время от времени обновлять эту политику конфиденциальности. 
                  О всех значительных изменениях мы будем уведомлять вас через:
                </p>
                <ul className="space-y-2 text-gray-200">
                  <li>• Уведомления на сайте</li>
                  <li>• Email-уведомления</li>
                  <li>• Обновления в приложении</li>
                </ul>
                <p className="text-gray-300 mt-4">
                  <strong>Последнее обновление:</strong> {new Date().toLocaleDateString('ru-RU')}
                </p>
              </div>
            </div>

            {/* Кнопки навигации */}
            <div className="text-center mt-12 space-y-4">
              <Link 
                href="/" 
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 inline-block mr-4"
              >
                Вернуться на главную
              </Link>
              <Link 
                href="/terms" 
                className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 inline-block"
              >
                Условия использования
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 