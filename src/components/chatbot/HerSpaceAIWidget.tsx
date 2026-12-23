import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Trash2, X, ShoppingBag } from 'lucide-react';
import { apiRequest, formatINR } from '../../services/api';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { useStore } from '../../context/StoreContext';
import type { ChatMessage } from '../../types';

const SUGGESTED_QUESTIONS = [
  'Suggest a skincare routine under ₹1,000 for combination skin.',
  'Style a festive outfit from my Digital Wardrobe ideas & matching makeup.',
  'Pick 5 mini samples for a glow-focused Discovery Box.',
  'Explain niacinamide vs salicylic acid for humid weather.',
  'Recommend a complete college-to-brunch kit under ₹1,500.',
];

export const HerSpaceAIWidget: React.FC = () => {
  const {
    user,
    isChatOpen,
    setIsChatOpen,
    chatSeedPrompt,
    clearChatSeedPrompt,
    navigate,
    addToCart,
    notify,
  } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isChatOpen) return;
    let active = true;
    apiRequest<{ messages: ChatMessage[] }>('/chatbot/history')
      .then((res) => {
        if (active) setMessages(res.messages);
      })
      .catch(() => {
        // Ignore initial history load issue
      });
    return () => {
      active = false;
    };
  }, [isChatOpen, user?.id]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string) => {
    const prompt = (textOverride ?? input).trim();
    if (!prompt || loading) return;
    setErrorMsg('');
    if (!textOverride) setInput('');

    const optimisticUser: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: prompt,
      recommendedProducts: [],
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setLoading(true);

    try {
      const res = await apiRequest<{ message: ChatMessage }>('/chatbot/message', {
        method: 'POST',
        body: JSON.stringify({ message: prompt }),
      });
      setMessages((prev) => [...prev, res.message]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'HerSpace Muse is momentarily unavailable. Please try again shortly.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isChatOpen && chatSeedPrompt) {
      const p = chatSeedPrompt;
      clearChatSeedPrompt();
      sendMessage(p);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isChatOpen, chatSeedPrompt]);

  const handleClear = async () => {
    try {
      await apiRequest('/chatbot/history', { method: 'DELETE' });
      setMessages([]);
      setErrorMsg('');
      notify('Conversation cleared.', 'info');
    } catch {
      notify('Could not clear conversation.', 'error');
    }
  };

  return (
    <>
      {!isChatOpen && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          aria-label="Open HerSpace Muse beauty and style companion"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#6B243B] text-white pl-4 pr-5 py-3 shadow-lg hover:bg-[#541B2D] transition-transform duration-200 hover:-translate-y-0.5"
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-sm font-medium whitespace-nowrap">HerSpace Muse</span>
        </button>
      )}

      {isChatOpen && (
        <aside
          aria-label="HerSpace Muse Personal Beauty and Style Companion"
          className="fixed bottom-0 right-0 sm:bottom-5 sm:right-5 z-50 w-full sm:w-[400px] h-[85vh] sm:h-[600px] bg-[#FCFBF9] border border-[#E8E1DC] shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="px-5 py-4 bg-[#6B243B] text-white flex items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-semibold leading-tight text-white">HerSpace Muse</h2>
              <p className="text-xs text-[#F4E6EA]">Your personal beauty &amp; style Muse</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="p-2 text-white/80 hover:text-white transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Close HerSpace AI"
                className="p-2 text-white/80 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 && (
              <div className="space-y-4">
                <div className="bg-[#F4F0ED] p-4 text-sm text-[#231C1E] leading-relaxed">
                  Welcome to HerSpace Muse. Ask me about routines, ingredient pairings, Discovery Box minis, outfit ideas from your wardrobe, occasion looks, or picks within your budget.
                  <p className="text-xs text-[#5C5053] mt-2">
                    Note: Cosmetic and styling guidance only — consult a dermatologist for persistent medical skin concerns.
                  </p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-[#5C5053]">Try asking</p>
                  {SUGGESTED_QUESTIONS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => sendMessage(q)}
                      className="block w-full text-left px-3.5 py-2.5 text-xs text-[#231C1E] bg-white border border-[#E8E1DC] hover:border-[#6B243B] hover:text-[#6B243B] transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-[#6B243B] text-white'
                      : 'bg-[#F4F0ED] text-[#231C1E]'
                  }`}
                >
                  {msg.content}
                </div>

                {msg.recommendedProducts && msg.recommendedProducts.length > 0 && (
                  <div className="mt-2.5 w-full space-y-2">
                    <p className="text-[11px] font-medium text-[#5C5053]">Recommended from HerSpace</p>
                    {msg.recommendedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center gap-3 p-2.5 bg-white border border-[#E8E1DC]"
                      >
                        <img
                          src={resolveAssetUrl(p.images[0])}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 object-cover bg-[#F4F0ED] shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsChatOpen(false);
                              navigate({ page: 'product', id: p.slug });
                            }}
                            className="block text-left text-xs font-semibold text-[#231C1E] hover:text-[#6B243B] truncate w-full"
                          >
                            {p.name}
                          </button>
                          <p className="text-xs text-[#5C5053] tabular-nums">{formatINR(p.price)} · {p.brandName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          aria-label={`Add ${p.name} to bag`}
                          className="p-2 bg-[#6B243B] text-white hover:bg-[#541B2D] shrink-0"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="bg-[#F4F0ED] px-4 py-3 text-xs text-[#5C5053] w-fit">
                Curating recommendations from HerSpace...
              </div>
            )}

            {errorMsg && (
              <div className="border border-[#B56576] bg-[#FDF5F7] px-3.5 py-2.5 text-xs text-[#6B243B]">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 border-t border-[#E8E1DC] bg-white flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about skin, shade, hair or budget..."
              className="flex-1 px-3 py-2 text-sm bg-[#FCFBF9] border border-[#E8E1DC] focus:border-[#6B243B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2.5 bg-[#6B243B] text-white hover:bg-[#541B2D] disabled:bg-[#D4C9C2] transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
};
