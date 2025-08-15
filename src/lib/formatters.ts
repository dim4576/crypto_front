// Функции для форматирования данных

// Форматирование цены
export function formatPrice(price: string): string {
  const numPrice = parseFloat(price);
  if (isNaN(numPrice)) return '0.00';
  
  if (numPrice >= 1) {
    return numPrice.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } else {
    return numPrice.toFixed(8);
  }
}

// Форматирование объема торгов
export function formatVolume(volume: string): string {
  const numVolume = parseFloat(volume);
  if (isNaN(numVolume)) return '0';
  
  if (numVolume >= 1e9) {
    return (numVolume / 1e9).toFixed(2) + 'B';
  } else if (numVolume >= 1e6) {
    return (numVolume / 1e6).toFixed(2) + 'M';
  } else if (numVolume >= 1e3) {
    return (numVolume / 1e3).toFixed(2) + 'K';
  } else {
    return numVolume.toLocaleString('en-US');
  }
}

// Форматирование изменения цены
export function formatChange(change: string): string {
  const numChange = parseFloat(change);
  if (isNaN(numChange)) return '0.00';
  
  return numChange.toFixed(2);
}

// Форматирование даты
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Неизвестно';
  
  return date.toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
} 