export default function SimplePage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Полностью изолированная тестовая страница
          </h1>
          
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md">
              <h3 className="font-medium mb-2">✅ Статус:</h3>
              <p>Эта страница загружена успешно без ошибок</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-md">
              <h3 className="font-medium mb-2">ℹ️ Информация:</h3>
              <ul className="text-sm space-y-1">
                <li>• Эта страница не использует никаких импортов</li>
                <li>• Нет асинхронных операций</li>
                <li>• Нет хуков React</li>
                <li>• Нет сложной логики</li>
              </ul>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-md">
              <h3 className="font-medium mb-2">⚠️ Диагностика:</h3>
              <p>Если вы видите ошибки в консоли на этой странице, проблема может быть в:</p>
              <ul className="mt-2 text-sm space-y-1">
                <li>• Расширениях браузера (особенно рекламные блокировщики)</li>
                <li>• Конфигурации Next.js</li>
                <li>• Проблемах с React/Next.js версиями</li>
                <li>• Service Workers или кэше браузера</li>
              </ul>
            </div>

            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="font-medium text-gray-900 mb-2">Рекомендации:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Откройте консоль разработчика (F12)</li>
                <li>• Проверьте вкладку Console на ошибки</li>
                <li>• Попробуйте режим инкогнито</li>
                <li>• Отключите расширения браузера</li>
                <li>• Попробуйте другой браузер</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 