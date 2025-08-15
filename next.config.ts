import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Отключаем строгий режим для разработки
  reactStrictMode: false,
  // Добавляем настройки для лучшей производительности
  poweredByHeader: false,
  compress: true,
  // Отключаем экспериментальные функции
  experimental: {
    // Убираем все экспериментальные функции
  },
  // Конфигурация для изображений
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
        pathname: '/media/**',
      },
    ],
  },
};

export default nextConfig;
