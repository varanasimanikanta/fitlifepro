import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Sparkles,
  Zap,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
} from 'lucide-react';
import { api } from '../api.ts';
import { useAuth } from '../context/AuthContext.tsx';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

export const FitAIView: React.FC = () => {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello ${profile?.fullName || 'Athlete'}! I am **FitAI Pro**, your certified sports nutrition and conditioning intelligence coach. I have synced your profile data:
- **Goal:** ${profile?.fitnessGoal || 'Muscle Building'}
- **Current Weight:** ${profile?.weightKg || 78} kg (Target: ${profile?.targetWeightKg || 82} kg)
- **Diet Preference:** ${profile?.dietPreference || 'Non-Vegetarian'}
- **Calorie Blueprint:** ${profile?.dailyCaloriesTarget || 2600} kcal/day

How can I assist your athletic journey today? You can ask for custom meal plans, injury prevention, lifting technique cues, or recovery protocols.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (textToSend?: string) => {
    const question = textToSend || input;
    if (!question.trim() || isLoading) return;

    const userMsg: Message = {
      id: 'msg_' + Date.now(),
      role: 'user',
      text: question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsLoading(true);

    try {
      const response = await api.askFitAI(question);
      const botMsg: Message = {
        id: 'reply_' + Date.now(),
        role: 'assistant',
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: 'err_' + Date.now(),
        role: 'assistant',
        text: "I'm having trouble connecting right now, but please review your protein intake and ensure adequate hydration before your next set!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    'Design a 500 kcal high-protein pre-workout meal',
    'How do I fix elbow flare on bench press to prevent shoulder impingement?',
    'Create an optimal hydration and electrolyte schedule for a 90-minute hypertrophy session',
    'What should I eat if I experience late-night sugar cravings on a calorie deficit?',
  ];

  return (
    <div className="space-y-6 pb-12 animate-fadeIn flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> FitAI Pro Intelligence
            </span>
            <span className="text-xs text-neutral-400">Powered by Gemini Multimodal Coaching</span>
          </div>
          <h1 className="text-2xl font-bold font-display text-white">
            AI Sports Science & Nutrition Assistant
          </h1>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                id: 'welcome_reset',
                role: 'assistant',
                text: `Session refreshed! What workout or nutrition question can I solve for you, ${profile?.fullName}?`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-xs text-neutral-300 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 bg-neutral-900/80 border border-neutral-800/80 rounded-2xl p-4 sm:p-6 overflow-y-auto space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-3 text-xs ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div
              className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-1.5 ${
                msg.role === 'user'
                  ? 'bg-emerald-600 text-white rounded-tr-none'
                  : 'bg-neutral-950 border border-neutral-800 text-neutral-200 rounded-tl-none shadow-md'
              }`}
            >
              <div className="flex items-center justify-between gap-4 text-[10px] text-neutral-400 mb-1 border-b border-white/10 pb-1">
                <span className="font-bold uppercase tracking-wider text-neutral-300">
                  {msg.role === 'user' ? 'You' : 'FitAI Sports Scientist'}
                </span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message text with basic markdown rendering */}
              <div className="whitespace-pre-wrap leading-relaxed text-[13px]">{msg.text}</div>

              {msg.role === 'assistant' && (
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => handleCopy(msg.id, msg.text)}
                    className="p-1 text-neutral-500 hover:text-white rounded transition-colors"
                    title="Copy response"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-neutral-800 text-neutral-300 border border-neutral-700 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 text-xs justify-start">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl rounded-tl-none p-4 text-neutral-400 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-bounce [animation-delay:0.4s]" />
              <span className="ml-2 font-mono text-[11px] text-neutral-500">
                Synthesizing biomechanical & nutritional protocols...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Question Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 shrink-0">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(q)}
            className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-xl text-[11px] text-neutral-300 hover:text-white whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>{q}</span>
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSend();
        }}
        className="flex gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask FitAI anything about your workouts, calories, form cues, or supplements..."
          className="flex-1 bg-neutral-900 border border-neutral-800 rounded-2xl px-4 py-3 text-xs text-white focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="px-5 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-bold rounded-2xl text-xs transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
        >
          <span>Send</span>
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
