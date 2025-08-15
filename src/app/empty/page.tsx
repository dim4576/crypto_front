export default function EmptyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">
            Пустая страница
          </h1>
          
          <div className="prose max-w-none">
            <p className="text-gray-600 mb-6">
              Это пустая страница для тестирования и разработки.
            </p>            
            <div className="mt-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Дополнительная информация
              </h2>
              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <p className="text-gray-600">
                    Здесь можно разместить дополнительную информацию или тестовый контент.
                  </p>
                </div>
                <div className="border-l-4 border-green-500 pl-4">
                  <p className="text-gray-600">
                    Страница готова для добавления любого контента.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 