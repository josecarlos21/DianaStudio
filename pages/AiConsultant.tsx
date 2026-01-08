import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ArrowLeft, ArrowRight, Tag } from 'lucide-react';
import { ChatMessage, Service } from '../types';
import { getStylistAdvice, AIResponse } from '../services/geminiService';
import { Link } from 'react-router-dom';
import { SERVICES } from '../constants';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { Button } from '../components/Button';

const QUICK_PROMPTS = [
  "Corte para cara redonda",
  "Tratamiento cabello seco",
  "Cambio radical",
  "Precio Balayage"
];

const parseText = (text: string) => {
  if (!text) return "";
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="text-brand-600 dark:text-brand-400 font-bold">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

interface ExtendedMessage extends ChatMessage {
  recommendedService?: Service;
}

export const AiConsultant: React.FC = () => {
  const [messages, setMessages] = useState<ExtendedMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Bienvenida a Diana Studio AI. Cuéntame sobre tu cabello o el look que buscas para recibir una asesoría personalizada.',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => scrollToBottom(), [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;
    
    const userMsg: ExtendedMessage = { 
      id: Date.now().toString(), 
      role: 'user', 
      text, 
      timestamp: new Date() 
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const aiData: AIResponse = await getStylistAdvice(text);
      const recommendedService = aiData.recommendedServiceId 
        ? SERVICES.find(s => s.id === aiData.recommendedServiceId) 
        : undefined;

      const botMsg: ExtendedMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: aiData.chatResponse,
        timestamp: new Date(),
        recommendedService
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) { 
      console.error(error);
      setMessages(prev => [...prev, {
         id: Date.now().toString(), role: 'model', text: "Lo siento, tuve un error al procesar tu consulta.", timestamp: new Date()
      }]);
    } 
    finally { setIsLoading(false); }
  };

  return (
    <div className="bg-zinc-50 dark:bg-black h-[calc(100vh-64px)] flex flex-col pt-4">
      <div className="w-full max-w-3xl mx-auto flex-grow flex flex-col bg-white dark:bg-dark-900 border-x border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
        
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-white/80 dark:bg-dark-900/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-none border border-transparent hover:border-zinc-200 transition-all">
              <ArrowLeft className="w-5 h-5 text-black dark:text-white" />
            </Link>
            <div>
              <h2 className="font-black text-xs uppercase tracking-[0.2em] text-black dark:text-white flex items-center gap-2">
                AI Studio Concierge <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse"></span>
              </h2>
            </div>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto p-6 space-y-8">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex w-full flex-col ${isUser ? 'items-end' : 'items-start'} animate-fade-in`}>
                <div className={`max-w-[85%] p-5 text-sm leading-relaxed ${
                  isUser 
                    ? 'bg-black dark:bg-white text-white dark:text-black' 
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border-l-2 border-brand-500'
                }`}>
                  {parseText(msg.text)}
                </div>

                {!isUser && msg.recommendedService && (
                  <div className="mt-4 w-full max-w-[320px] bg-white dark:bg-black border border-zinc-200 dark:border-zinc-800 p-6 shadow-xl animate-scale-in relative overflow-hidden group">
                     <div className="absolute right-0 top-0 w-24 h-24 opacity-10">
                        <ImagePlaceholder type="abstract" seed={msg.recommendedService.id} />
                     </div>
                     <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3">
                           <Tag className="w-3 h-3 text-brand-500" />
                           <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">Recomendación IA</span>
                        </div>
                        <h3 className="font-bold text-xl text-black dark:text-white leading-tight mb-2 uppercase tracking-tighter">{msg.recommendedService.name}</h3>
                        <p className="text-xs text-zinc-500 mb-6 line-clamp-2 uppercase tracking-widest">{msg.recommendedService.description}</p>
                        <div className="flex items-center justify-between">
                           <span className="font-mono font-bold text-black dark:text-white text-lg">${msg.recommendedService.price}</span>
                           <Link to={`/booking?serviceId=${msg.recommendedService.id}`}>
                              <Button variant="brand" size="sm">
                                 Reservar <ArrowRight className="w-3 h-3 ml-2" />
                              </Button>
                           </Link>
                        </div>
                     </div>
                  </div>
                )}
              </div>
            );
          })}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-zinc-100 dark:bg-zinc-800 p-4 rounded-none flex gap-1">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce delay-200"></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-dark-900 p-6">
          {messages.length < 3 && !isLoading && (
            <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="whitespace-nowrap px-4 py-2 border border-zinc-200 dark:border-zinc-700 text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:border-black dark:hover:border-white hover:text-black dark:hover:text-white transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputValue); }} className="relative flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Pregunta a EstiloBot..."
              className="flex-grow bg-zinc-50 dark:bg-zinc-800 p-4 text-sm text-black dark:text-white placeholder-zinc-400 outline-none border border-transparent focus:border-zinc-300 dark:focus:border-zinc-700 transition-all"
              disabled={isLoading}
            />
            <Button type="submit" variant="primary" size="md" disabled={!inputValue.trim() || isLoading}>
              <Send className="w-5 h-5" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};