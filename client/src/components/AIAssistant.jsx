import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { aiAPI } from '../services/api';

const QUICK_PROMPTS = ['Binary Search', 'React hooks', 'Interview tips', 'DBMS joins'];

const AIAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm your **LearnAI Advisor**. Ask me anything about BCA, Web Dev, DSA, AI/ML, or interview prep!",
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { if (isOpen) scrollToBottom(); }, [messages, isOpen]);

  const sendMessage = async e => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    try {
      const res = await aiAPI.chat(input);
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble. Please try again!" }]);
    } finally { setLoading(false); }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 group"
        aria-label="AI Assistant"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-[0_8px_30px_rgba(201,162,39,0.4)] transition-colors duration-300 relative ${
          isOpen
            ? 'bg-[#1a1a28] border border-[rgba(201,162,39,0.4)]'
            : 'bg-gradient-to-br from-[#c9a227] to-[#f0d060] group-hover:shadow-[0_8px_40px_rgba(201,162,39,0.6)]'
        }`}>
          {isOpen
            ? <span className="text-[#c9a227] font-bold text-lg">✕</span>
            : <span className="text-[#0a0a0f] text-2xl">🤖</span>
          }
          {/* Ping ring */}
          {!isOpen && (
            <div className="absolute inset-0 rounded-2xl border-2 border-[rgba(201,162,39,0.6)] animate-ping opacity-50" />
          )}
        </div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.3, type: "spring", stiffness: 200, damping: 20 }}
            className="fixed bottom-24 right-6 z-50 flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.7)] backdrop-blur-xl"
            style={{ width: 360, height: 520, borderRadius: 20, background: 'rgba(13,13,20,0.92)', border: '1px solid rgba(201,162,39,0.2)', overflow: 'hidden' }}
          >
            {/* Header */}
            <div style={{ background: 'linear-gradient(135deg, #0f0c1a 0%, #1a150a 100%)', borderBottom: '1px solid rgba(201,162,39,0.15)' }} className="p-4 flex items-center gap-3 flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center text-lg shadow-[0_0_12px_rgba(201,162,39,0.4)]">🤖</div>
              <div className="flex-1">
                <p className="font-bold text-[#f5f0e8] text-sm tracking-wide">LearnAI Advisor</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                  <p className="text-[10px] text-[#5a5548] font-medium uppercase tracking-wider">Active · BCA · DSA · Web Dev</p>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ scrollbarWidth: 'thin' }}>
              <AnimatePresence initial={false}>
                {messages.map((msg, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center text-xs mr-2 flex-shrink-0 mt-0.5">🤖</div>
                    )}
                    <div
                      className="max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed overflow-hidden"
                      style={msg.role === 'user'
                        ? { background: 'linear-gradient(135deg, #c9a227, #f0d060)', color: '#0a0a0f', fontWeight: 600, borderTopRightRadius: 4 }
                        : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: '#a89e8a', borderTopLeftRadius: 4 }
                      }
                    >
                      {msg.role === 'user' ? (
                        msg.content
                      ) : (
                        <div className="prose prose-invert prose-xs prose-p:text-[#a89e8a] prose-strong:text-[#c9a227] max-w-none">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                {loading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                    <div className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center text-xs">🤖</div>
                    <div className="px-4 py-3 rounded-2xl rounded-tl-sm" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                      <div className="flex gap-1.5 items-center">
                        <span className="text-[9px] text-[#3a3a4a] uppercase tracking-widest">Thinking</span>
                        {[0, 150, 300].map(d => (
                          <motion.div 
                            key={d} 
                            animate={{ y: [0, -4, 0] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: d/1000 }}
                            className="w-1.5 h-1.5 rounded-full bg-[#c9a227]" 
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 flex gap-1.5 overflow-x-auto flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', scrollbarWidth: 'none' }}>
              {QUICK_PROMPTS.map(p => (
                <button key={p} onClick={() => setInput(p)}
                  className="flex-shrink-0 text-[10px] px-2.5 py-1 rounded-full font-medium uppercase tracking-wider transition-all"
                  style={{ border: '1px solid rgba(201,162,39,0.2)', color: '#5a5548', background: 'transparent' }}
                  onMouseEnter={e => { e.target.style.borderColor = 'rgba(201,162,39,0.5)'; e.target.style.color = '#c9a227'; }}
                  onMouseLeave={e => { e.target.style.borderColor = 'rgba(201,162,39,0.2)'; e.target.style.color = '#5a5548'; }}
                >{p}</button>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-3 flex gap-2 flex-shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask anything..."
                className="flex-1 text-xs rounded-xl px-3 py-2.5 outline-none"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#f5f0e8' }}
                onFocus={e => { e.target.style.borderColor = 'rgba(201,162,39,0.4)'; }}
                onBlur={e => { e.target.style.borderColor = 'rgba(255,255,255,0.08)'; }}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-40 transition-all"
                style={{ background: 'linear-gradient(135deg, #c9a227, #f0d060)', color: '#0a0a0f' }}
              >
                ➤
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;
