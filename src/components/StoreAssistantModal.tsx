import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Bot,
  User,
  CheckCircle2,
  RefreshCw,
  Calculator
} from 'lucide-react';
import { Currency, Language } from '../types/index.ts';
import { formatCurrency } from '../utils/format.ts';

interface StoreAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: Currency;
  language?: Language;
  storeId?: string;
  storeName?: string;
  ownerName?: string;
}

interface Message {
  sender: 'user' | 'assistant';
  text: string;
  stats?: {
    totalSpentThisMonthIQD?: number;
    totalOutstandingDebtIQD?: number;
    totalAvailableCreditIQD?: number;
    lowStockCount?: number;
    nearExpiryCount?: number;
  };
  timestamp: string;
}

interface QuickPromptOption {
  label: string;
  question: string;
}

export const StoreAssistantModal: React.FC<StoreAssistantModalProps> = ({
  isOpen,
  onClose,
  currency,
  language = 'ar',
  storeId = 'store_almansoor',
  storeName,
  ownerName
}) => {
  const isAr = language === 'ar';
  const resolvedStoreName =
    storeName || (isAr ? 'سوبرماركت المنصور المركزي' : 'Al-Mansoor Central Supermarket');
  const firstOwnerWord = (ownerName || '').trim().split(/\s+/)[0];
  const greetingPrefix = isAr
    ? firstOwnerWord
      ? `أهلاً بك يا ${firstOwnerWord}!`
      : 'أهلاً بك!'
    : firstOwnerWord
    ? `Welcome ${firstOwnerWord}!`
    : 'Welcome!';

  const [inputQuestion, setInputQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'assistant',
      text: isAr
        ? `${greetingPrefix} أنا المستشار المالي والتشغيلي لمتجر (${resolvedStoreName}). جميع الحسابات والمؤشرات تُستخرج مباشرة من سجل المتجر. كيف أساعدك اليوم في متابعة أرباحك ومخزونك؟`
        : `${greetingPrefix} I am the financial and operations advisor for (${resolvedStoreName}). All metrics are calculated directly from your store records. How can I help with your margins and stock today?`,
      timestamp: isAr ? 'الآن' : 'Now'
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isOpen) return null;

  const quickPrompts: QuickPromptOption[] = isAr
    ? [
        {
          label: 'مشتريات الشهر',
          question: 'شكد صرفت على مشتريات الجملة هذا الشهر؟'
        },
        {
          label: 'قرب انتهاء الصلاحية',
          question: 'شنو المواد القريبة من انتهاء الصلاحية هذا الأسبوع؟'
        },
        {
          label: 'الديون والائتمان',
          question: 'هل عليّ ديون متأخرة أو حسابات ائتمان موقوفة؟'
        },
        {
          label: 'نواقص المخزون',
          question: 'أي أصناف محتاجة إعادة طلب عاجلة بسبب نفاد المخزون؟'
        }
      ]
    : [
        {
          label: 'Monthly Spend',
          question: 'How much did I spend on wholesale purchases this month?'
        },
        {
          label: 'Near Expiry',
          question: 'Which items are near expiry this week?'
        },
        {
          label: 'Debt & Credit',
          question: 'Do I have any overdue debts or blocked credit lines?'
        },
        {
          label: 'Low Stock',
          question: 'Which products need urgent reordering due to low stock?'
        }
      ];

  const handleAsk = async (questionText: string) => {
    if (!questionText.trim() || loading) return;

    const nowLabel = new Date().toLocaleTimeString(isAr ? 'ar-IQ' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });

    const userMsg: Message = {
      sender: 'user',
      text: questionText,
      timestamp: nowLabel
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuestion('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storeId,
          question: questionText
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(
          data.message || (isAr ? 'فشلت معالجة الاستفسار' : 'Failed to process request')
        );
      }

      const assistantMsg: Message = {
        sender: 'assistant',
        text: data.data.answer,
        stats: data.data.calculatedStats,
        timestamp: new Date().toLocaleTimeString(isAr ? 'ar-IQ' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit'
        })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: isAr
            ? `عذراً، تعذر جلب المؤشرات حالياً: ${err.message}`
            : `Sorry, could not retrieve store metrics: ${err.message}`,
          timestamp: isAr ? 'الآن' : 'Now'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-3 sm:p-4 font-brand"
    >
      <div className="bg-[#F4F4EA] rounded-3xl max-w-2xl w-full h-[88vh] sm:h-[84vh] flex flex-col shadow-2xl overflow-hidden border border-[#DCE5DC]">
        {/* Store-Branded Header */}
        <div className="px-4 py-3.5 sm:px-5 sm:py-4 bg-[#0B5D32] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5 text-[#FFE600]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-sm sm:text-base text-white leading-snug truncate">
                {isAr ? 'المستشار المالي للمتجر' : 'Store Financial Advisor'}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#A7F3D0] mt-0.5 truncate">
                {resolvedStoreName} · {isAr ? 'حسابات مباشرة من سجل المتجر' : 'Live store ledger & stock insights'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Close'}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Questions Toolbar */}
        <div className="bg-white px-4 py-3 border-b border-[#DCE5DC] shrink-0 space-y-2">
          <div className="text-[11px] font-bold text-[#5F7164]">
            {isAr ? 'أسئلة سريعة' : 'Quick Questions'}
          </div>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((item, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => handleAsk(item.question)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F4F4EA] hover:bg-[#EFF7F1] border border-[#DCE5DC] hover:border-[#0B5D32] text-xs font-bold text-[#142018] hover:text-[#0B5D32] whitespace-nowrap transition cursor-pointer disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F4F4EA]">
          {messages.map((msg, i) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={i}
                className={`flex items-start gap-2.5 sm:gap-3 ${
                  isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    isUser
                      ? 'bg-[#142018] text-white'
                      : 'bg-[#0B5D32] text-[#FFE600]'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-[#0B5D32] text-white'
                      : 'bg-white text-[#142018] border border-[#DCE5DC]'
                  }`}
                >
                  <div className="whitespace-pre-line font-normal">{msg.text}</div>

                  {/* Verified Store Ledger Facts */}
                  {msg.stats && (
                    <div className="mt-3 pt-3 border-t border-[#DCE5DC] space-y-2.5 text-xs">
                      <div className="flex items-center gap-1.5 font-black text-[#0B5D32]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isAr
                            ? 'مؤشرات موثقة من سجل المتجر'
                            : 'Verified Store Metrics'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] sm:text-xs">
                        <div>
                          <div className="text-[#5F7164] font-semibold">
                            {isAr ? 'مشتريات الشهر' : 'Monthly Spend'}
                          </div>
                          <div className="font-mono tabular-nums font-black text-[#142018] mt-0.5">
                            {formatCurrency(
                              Number(msg.stats.totalSpentThisMonthIQD) || 0,
                              currency,
                              language
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[#5F7164] font-semibold">
                            {isAr ? 'الديون الآجلة' : 'Outstanding Debt'}
                          </div>
                          <div className="font-mono tabular-nums font-black text-[#142018] mt-0.5">
                            {formatCurrency(
                              Number(msg.stats.totalOutstandingDebtIQD) || 0,
                              currency,
                              language
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[#5F7164] font-semibold">
                            {isAr ? 'الائتمان المتاح' : 'Available Credit'}
                          </div>
                          <div className="font-mono tabular-nums font-black text-[#0B5D32] mt-0.5">
                            {formatCurrency(
                              Number(msg.stats.totalAvailableCreditIQD) || 0,
                              currency,
                              language
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[#5F7164] font-semibold">
                            {isAr ? 'أصناف منخفضة' : 'Low Stock Items'}
                          </div>
                          <div className="font-mono tabular-nums font-black text-[#142018] mt-0.5">
                            {Number(msg.stats.lowStockCount) || 0}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div
                    className={`text-[10px] mt-2 text-end tabular-nums ${
                      isUser ? 'text-[#A7F3D0]' : 'text-[#5F7164]'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#0B5D32] bg-white border border-[#DCE5DC] rounded-2xl px-4 py-3 max-w-xs">
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              <span>
                {isAr
                  ? 'جاري مراجعة أرقام المتجر وإعداد التوصية...'
                  : 'Checking store records and preparing advice...'}
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-[#DCE5DC] bg-white shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(inputQuestion);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder={
                isAr
                  ? 'اسأل عن المشتريات، الديون، أو الصلاحية...'
                  : 'Ask about spending, credit, or stock...'
              }
              className="flex-1 min-h-[44px] bg-[#F4F4EA] border border-[#DCE5DC] focus:border-[#0B5D32] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#142018] placeholder:text-[#5F7164] focus:outline-hidden focus:ring-2 focus:ring-[#0B5D32]/15 transition"
            />
            <button
              type="submit"
              disabled={loading || !inputQuestion.trim()}
              aria-label={isAr ? 'إرسال' : 'Send'}
              className="min-h-[44px] min-w-[44px] px-3.5 bg-[#0B5D32] hover:bg-[#084726] disabled:bg-[#DCE5DC] disabled:text-[#5F7164] text-white rounded-xl flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <Send className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
