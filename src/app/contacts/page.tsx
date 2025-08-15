'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { createPost } from '@/lib/api';
import { useToast } from '@/hooks/useToast';
import { getSensitiveValue } from '@/lib/ignore';
import Link from 'next/link';

interface ContactForm {
  title: string;
  content: string;
}

export default function ContactsPage() {
  const { isAuthenticated, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [formData, setFormData] = useState<ContactForm>({
    title: '',
    content: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showError('Для отправки сообщений необходимо войти в систему');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await createPost({
        title: formData.title,
        content: formData.content,
        is_published: false // Сообщения обратной связи не публикуются
      });

      if (result.success) {
        showSuccess('Сообщение успешно отправлено! Мы ответим вам в ближайшее время.');
        setFormData({ title: '', content: '' });
      } else {
        showError(result.error || 'Произошла ошибка при отправке сообщения');
      }
    } catch (error) {
      console.error('Ошибка отправки:', error);
      showError('Произошла ошибка при отправке сообщения');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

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
              alt="Контакты"
              className="w-24 h-24 mx-auto rounded-full object-cover shadow-2xl"
            />
          </div>
          
                     <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
             Контакты
           </h1>
           <p className="text-lg md:text-xl mb-8 text-white max-w-3xl mx-auto">
             Свяжитесь с нами любым удобным способом
           </p>
        </div>
      </section>

      {/* Контактная информация */}
      <section className="py-20 bg-slate-900 bg-opacity-80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
                         <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
               Свяжитесь с нами
             </h2>
             <p className="text-lg text-white max-w-3xl mx-auto">
               Мы всегда готовы ответить на ваши вопросы и помочь с любыми задачами
             </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Телефон */}
                         <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
                             <h3 className="text-xl font-bold text-white mb-3">Телефон</h3>
                              <p className="text-gray-200 text-base mb-3">{getSensitiveValue('CONTACTS.PHONE', '+375 33 664-98-58')}</p>
               <a href={`tel:${getSensitiveValue('CONTACTS.PHONE', '+375336649858')}`} className="text-blue-400 hover:text-blue-300 transition-colors">
                 Позвонить
               </a>
            </div>
            
                         {/* Email */}
             <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                 </svg>
               </div>
                               <h3 className="text-xl font-bold text-white mb-3">Email</h3>
                <p className="text-gray-200 text-base mb-3">{getSensitiveValue('CONTACTS.EMAIL', 'dim457676@gmail.com')}</p>
                <a href={`mailto:${getSensitiveValue('CONTACTS.EMAIL', 'dim457676@gmail.com')}`} className="text-blue-400 hover:text-blue-300 transition-colors">
                  Написать
                </a>
             </div>
             
             {/* Instagram */}
             <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                 </svg>
               </div>
                               <h3 className="text-xl font-bold text-white mb-3">Instagram</h3>
                <p className="text-gray-200 text-base mb-3">@{getSensitiveValue('CONTACTS.INSTAGRAM', '_chaizer_')}</p>
                <a href={`https://instagram.com/${getSensitiveValue('CONTACTS.INSTAGRAM', '_chaizer_')}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 transition-colors">
                  Перейти
                </a>
             </div>
             
             {/* VK */}
             <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M15.07 8.93V6.59a3.59 3.59 0 0 0-3.59-3.59H8.93v2.35a3.59 3.59 0 0 0 3.59 3.59h2.35v2.34a3.59 3.59 0 0 0 3.59 3.59h2.35v2.35a3.59 3.59 0 0 0-3.59 3.59H8.93a3.59 3.59 0 0 0-3.59-3.59V8.93a3.59 3.59 0 0 0 3.59-3.59h2.35V8.93z"/>
                 </svg>
               </div>
                               <h3 className="text-xl font-bold text-white mb-3">VK</h3>
                <p className="text-gray-200 text-base mb-3">@{getSensitiveValue('CONTACTS.VK', 'dimon9119')}</p>
                <a href={`https://vk.com/${getSensitiveValue('CONTACTS.VK', 'dimon9119')}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 transition-colors">
                  Перейти
                </a>
             </div>
             
             {/* Telegram */}
             <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-6 rounded-xl border border-slate-600 shadow-xl text-center hover:bg-opacity-95 hover:border-slate-500 transition-all duration-300">
               <div className="w-16 h-16 bg-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                 <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                   <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                 </svg>
               </div>
                               <h3 className="text-xl font-bold text-white mb-3">Telegram</h3>
                <p className="text-gray-200 text-base mb-3">@{getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}</p>
                <a href={`https://t.me/${getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 transition-colors">
                  Написать
                </a>
             </div>
          </div>
        </div>
      </section>

      {/* Форма обратной связи */}
      {isAuthenticated && (
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                             <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                 Форма обратной связи
               </h2>
               <p className="text-lg text-white max-w-3xl mx-auto">
                 Отправьте нам сообщение, и мы обязательно ответим
               </p>
            </div>
            
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-8 rounded-2xl border border-slate-600 shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-white mb-2">
                    Тема сообщения
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Введите тему сообщения"
                  />
                </div>
                
                <div>
                  <label htmlFor="content" className="block text-sm font-medium text-white mb-2">
                    Сообщение
                  </label>
                  <textarea
                    id="content"
                    name="content"
                    value={formData.content}
                    onChange={handleInputChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-vertical"
                    placeholder="Опишите ваш вопрос или предложение..."
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-300">
                    Отправляя сообщение, вы соглашаетесь с нашими условиями использования
                  </div>
                  
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {isSubmitting ? 'Отправка...' : 'Отправить'}
                  </button>
                </div>
                
                
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Информация для незарегистрированных пользователей */}
      {!isAuthenticated && (
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="bg-slate-800 bg-opacity-90 backdrop-blur-sm p-8 rounded-2xl border border-slate-600 shadow-2xl">
              <h2 className="text-3xl font-bold text-white mb-4">
                Хотите отправить сообщение?
              </h2>
              <p className="text-xl mb-8 text-gray-300">
                Для отправки сообщений через форму обратной связи необходимо зарегистрироваться
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                 <Link href="/register" className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base inline-block">
                   Зарегистрироваться
                 </Link>
                 <Link href="/login" className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base inline-block">
                   Войти
                 </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA секция */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-700 to-purple-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                     <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
             Остались вопросы?
           </h2>
           <p className="text-lg mb-8 text-white">
             Не стесняйтесь обращаться к нам любым удобным способом
           </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
                         <a href={`mailto:${getSensitiveValue('CONTACTS.EMAIL', 'dim457676@gmail.com')}`} className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors text-base inline-block">
               Написать на email
             </a>
             <a href={`https://t.me/${getSensitiveValue('CONTACTS.TELEGRAM', 'doc_chaizer')}`} target="_blank" rel="noopener noreferrer" className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-900 transition-colors text-base inline-block">
               Написать в Telegram
             </a>
          </div>
        </div>
      </section>
    </div>
  );
} 