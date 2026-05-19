'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  X,
  Send,
  RefreshCw,
  Bot,
  User,
  AlertCircle,
  Link as LinkIcon,
  Sparkles,
  Trash2,
  HelpCircle
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'bot' | 'system';
  text: string;
  actions?: string[];
  timestamp: Date;
}

export default function SupportChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [orderId, setOrderId] = useState<string>('');
  const [orderIdInput, setOrderIdInput] = useState('');
  const [isAskingOrderId, setIsAskingOrderId] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load existing session data on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedOrderId = localStorage.getItem('chatbot_order_id');
      const savedHistory = localStorage.getItem('chatbot_history');

      if (savedOrderId) {
        setOrderId(savedOrderId);
        setOrderIdInput(savedOrderId);
      }

      if (savedHistory) {
        try {
          const parsed = JSON.parse(savedHistory);
          // Restore timestamps to Date objects
          const normalized = parsed.map((m: any) => ({
            ...m,
            timestamp: new Date(m.timestamp)
          }));
          setMessages(normalized);
        } catch (e) {
          initializeWelcome(savedOrderId || '');
        }
      } else {
        initializeWelcome(savedOrderId || '');
      }
    }
  }, []);

  // Sync message history to localStorage
  const saveHistory = (newMessages: Message[]) => {
    localStorage.setItem('chatbot_history', JSON.stringify(newMessages));
  };

  // Auto scroll to latest message bubble
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isAskingOrderId]);

  // Initial welcome dialog
  const initializeWelcome = (currentOrderId: string) => {
    const initialText = currentOrderId
      ? `Hello! Welcome to talabat Customer Support. I see you are tracking Order **#${currentOrderId}**. How can I assist you today?`
      : `Hello! Welcome to talabat Customer Support. Let me help you with your order inquiry or standard refund operations.`;
    
    const welcomeMsg: Message = {
      id: 'welcome',
      sender: 'bot',
      text: initialText,
      timestamp: new Date()
    };
    
    setMessages([welcomeMsg]);
    saveHistory([welcomeMsg]);

    // If no order ID is linked, trigger the optional prompt card
    if (!currentOrderId) {
      setIsAskingOrderId(true);
    }
  };

  // Save linked order ID
  const handleSaveOrderId = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanId = orderIdInput.trim();
    if (cleanId) {
      setOrderId(cleanId);
      localStorage.setItem('chatbot_order_id', cleanId);
      setIsAskingOrderId(false);

      const systemMsg: Message = {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: `Linked Order ID: #${cleanId}`,
        timestamp: new Date()
      };

      const followUpMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Perfect, I've linked Order **#${cleanId}** to this support session. How can I assist you with this order?`,
        timestamp: new Date()
      };

      const updated = [...messages, systemMsg, followUpMsg];
      setMessages(updated);
      saveHistory(updated);
    }
  };

  // Skip order ID prompt
  const handleSkipOrderId = () => {
    setIsAskingOrderId(false);
    const systemMsg: Message = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: 'Proceeding without an Order ID link.',
      timestamp: new Date()
    };
    
    const updated = [...messages, systemMsg];
    setMessages(updated);
    saveHistory(updated);
  };

  // Remove linked order ID
  const handleClearOrderId = () => {
    setOrderId('');
    setOrderIdInput('');
    localStorage.removeItem('chatbot_order_id');
    
    const systemMsg: Message = {
      id: `sys-clear-${Date.now()}`,
      sender: 'system',
      text: 'Unlinked Order ID.',
      timestamp: new Date()
    };
    
    const updated = [...messages, systemMsg];
    setMessages(updated);
    saveHistory(updated);
    setIsAskingOrderId(true);
  };

  // Reset conversation thread
  const handleResetChat = () => {
    localStorage.removeItem('chatbot_history');
    setMessages([]);
    setErrorStatus(null);
    initializeWelcome(orderId);
  };

  // Send message flow
  const handleSendMessage = async (textToSend: string) => {
    const cleanText = textToSend.trim();
    if (!cleanText || isLoading) return;

    setErrorStatus(null);

    // 1. Add user message to state
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanText,
      timestamp: new Date()
    };

    const updatedWithUser = [...messages, userMsg];
    setMessages(updatedWithUser);
    saveHistory(updatedWithUser);
    setInputText('');
    setIsLoading(true);

    // 2. Query chatbot endpoint
    try {
      const response = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: cleanText,
          order_id: orderId || null
        })
      });

      if (!response.ok) {
        throw new Error(`Server returned error status ${response.status}`);
      }

      const data = await response.json();
      
      // 3. Add bot reply
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.response || "I didn't receive a specific response text from the assistant service.",
        actions: data.actions || [],
        timestamp: new Date()
      };

      const finalMessages = [...updatedWithUser, botMsg];
      setMessages(finalMessages);
      saveHistory(finalMessages);
    } catch (err: any) {
      console.error('Chatbot API network failure:', err);
      setErrorStatus(err.message || 'Network exception.');

      // Add a friendly failure bubble
      const errBubble: Message = {
        id: `err-${Date.now()}`,
        sender: 'system',
        text: `⚠️ Connection to Support Assistant Offline.\nFailed to reach the chatbot service at http://127.0.0.1:8000/chat.\nPlease verify that your local support backend is running.`,
        timestamp: new Date()
      };

      const finalMessages = [...updatedWithUser, errBubble];
      setMessages(finalMessages);
      saveHistory(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* 1. FLOATING CHAT TRIGGER BUTTON */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-orange-600 text-white shadow-xl shadow-orange-600/30 hover:bg-orange-500 transition-all duration-300 scale-100 hover:scale-[1.06] active:scale-95 group focus:outline-none"
        title="Customer Support Chat"
        id="chatbot-trigger-btn"
      >
        {isOpen ? (
          <X className="w-6 h-6 transition-transform group-hover:rotate-90 duration-300" />
        ) : (
          <div className="relative">
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-orange-600 animate-pulse" />
          </div>
        )}
      </button>

      {/* 2. CHAT WINDOW WRAPPER */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 z-50 w-[350px] sm:w-[400px] h-[500px] sm:h-[550px] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-scale-in text-left font-sans"
          id="chatbot-window"
        >
          {/* A. HEADER SECTION */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-500 text-white px-5 py-4 flex items-center justify-between shrink-0 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center border border-white/10 shadow-inner">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold tracking-tight leading-none flex items-center gap-1.5">
                  <span>talabat Support</span>
                  <Sparkles className="w-3 h-3 text-amber-200 animate-pulse" />
                </h3>
                <span className="text-[10px] text-orange-100 flex items-center gap-1 mt-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AI Assistant Online
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Clear / Reset Thread */}
              <button
                onClick={handleResetChat}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/90 hover:text-white transition-colors"
                title="Restart Conversation"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              
              {/* Close Window */}
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-white/90 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* B. ORDER ID LINK STATUS BAR */}
          <div className="bg-slate-50 dark:bg-zinc-950 border-b border-slate-200/50 dark:border-zinc-850 px-4 py-2 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 dark:text-zinc-400 truncate">
              <LinkIcon className="w-3 h-3 text-orange-500" />
              {orderId ? (
                <span className="truncate">
                  Linked Order: <strong className="text-slate-800 dark:text-zinc-200">#{orderId}</strong>
                </span>
              ) : (
                <span>No Order Linked</span>
              )}
            </div>
            {orderId ? (
              <button
                onClick={handleClearOrderId}
                className="text-[9px] font-extrabold uppercase text-rose-500 hover:text-rose-600 flex items-center gap-1 p-0.5"
                title="Unlink Order"
              >
                <Trash2 className="w-3 h-3" />
                <span>Unlink</span>
              </button>
            ) : (
              <button
                onClick={() => setIsAskingOrderId(true)}
                className="text-[9px] font-extrabold uppercase text-orange-600 hover:text-orange-500 dark:text-orange-400"
              >
                + Link Order
              </button>
            )}
          </div>

          {/* C. MESSAGES SCROLL FEED AREA */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 dark:bg-zinc-900/10">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center my-2">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-zinc-850 text-slate-500 dark:text-zinc-400 text-[10px] font-bold border border-slate-200/50 dark:border-zinc-800">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isUser = msg.sender === 'user';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1.5`}>
                  <div className="flex items-center gap-2">
                    {!isUser && (
                      <div className="w-6 h-6 rounded-lg bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/10">
                        <Bot className="w-3.5 h-3.5" />
                      </div>
                    )}
                    <span className="text-[9px] font-bold text-slate-400">
                      {isUser ? 'You' : 'Assistant'} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isUser && (
                      <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-zinc-800 text-slate-500 dark:text-zinc-400 flex items-center justify-center shrink-0 border border-slate-200 dark:border-zinc-700">
                        <User className="w-3.5 h-3.5" />
                      </div>
                    )}
                  </div>

                  <div
                    className={`
                      px-4 py-2.5 rounded-2xl max-w-[85%] text-xs sm:text-sm leading-relaxed whitespace-pre-line font-medium shadow-sm
                      ${
                        isUser
                          ? 'bg-orange-600 text-white rounded-tr-none shadow-orange-600/10'
                          : 'bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 border border-slate-200/60 dark:border-zinc-750 rounded-tl-none'
                      }
                    `}
                  >
                    {msg.text}
                  </div>

                  {/* Render Custom Actions if Bot response has them */}
                  {!isUser && msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-8 mt-1">
                      {msg.actions.map((act, index) => (
                        <button
                          key={index}
                          onClick={() => handleSendMessage(act)}
                          className="px-2.5 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-200/50 dark:border-orange-900/25 text-[10px] font-bold hover:bg-orange-100 transition-colors"
                        >
                          {act}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* INTERACTIVE OPTIONAL ORDER ID PROMPT BOX */}
            {isAskingOrderId && (
              <div className="p-4 rounded-2xl bg-white dark:bg-zinc-800 border border-slate-200/70 dark:border-zinc-750 shadow-md space-y-3 my-2 text-xs">
                <div className="flex items-center gap-1.5 text-orange-600 dark:text-orange-400 font-bold">
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Link Your Order ID</span>
                </div>
                <p className="text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
                  Do you want to check the status or process refund actions on a specific order? Provide your **Order ID** below:
                </p>
                <form onSubmit={handleSaveOrderId} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 3001"
                    value={orderIdInput}
                    onChange={(e) => setOrderIdInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:outline-none dark:bg-zinc-950 dark:border-zinc-700"
                  />
                  <button
                    type="submit"
                    className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold transition-all text-xs"
                  >
                    Confirm
                  </button>
                </form>
                <div className="flex items-center justify-end">
                  <button
                    onClick={handleSkipOrderId}
                    className="text-[10px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    Skip & Ask General Questions
                  </button>
                </div>
              </div>
            )}

            {/* LOADING / TYPING DOTS INDICATOR */}
            {isLoading && (
              <div className="flex flex-col items-start gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0 border border-orange-500/10">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[9px] font-bold text-slate-400">talabat Assistant is typing...</span>
                </div>
                <div className="flex items-center gap-1 bg-white dark:bg-zinc-800 border border-slate-200/50 dark:border-zinc-750 self-start rounded-2xl rounded-tl-none px-4 py-3 max-w-[80%] shadow-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* D. DYNAMIC QUICK BUTTONS BAR */}
          <div className="px-4 py-2 border-t border-slate-100 dark:border-zinc-800 shrink-0 flex gap-2 overflow-x-auto bg-slate-50/20 dark:bg-zinc-950/10 no-scrollbar">
            <button
              onClick={() => handleSendMessage('Cancel my order')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-750 text-slate-650 dark:text-zinc-300 text-[10px] font-bold shrink-0 transition-colors shadow-sm"
            >
              ❌ Cancel my order
            </button>
            <button
              onClick={() => handleSendMessage('Refund my order')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-750 text-slate-650 dark:text-zinc-300 text-[10px] font-bold shrink-0 transition-colors shadow-sm"
            >
              💰 Refund my order
            </button>
            <button
              onClick={() => handleSendMessage('Help with my delivery')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-750 text-slate-650 dark:text-zinc-300 text-[10px] font-bold shrink-0 transition-colors shadow-sm"
            >
              🚴 Track Delivery
            </button>
          </div>

          {/* E. FOOTER TEXT INPUT WRAPPER */}
          <div className="p-3 border-t border-slate-200/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-2xl px-3.5 py-1.5 focus-within:ring-1 focus-within:ring-orange-500/50 transition-all">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage(inputText);
                  }
                }}
                disabled={isLoading}
                placeholder="Type your message..."
                className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 dark:text-zinc-200 focus:outline-none disabled:opacity-50"
              />
              <button
                onClick={() => handleSendMessage(inputText)}
                disabled={!inputText.trim() || isLoading}
                className="p-1.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white transition-all disabled:opacity-35 disabled:hover:bg-orange-600 shrink-0 focus:outline-none"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
