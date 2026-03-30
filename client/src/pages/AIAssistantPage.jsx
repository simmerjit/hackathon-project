import { useState, useEffect, useRef } from 'react';
import { aiAPI } from '../services/api';
import ShinyText from '../components/reactbits/ShinyText';
import GradientText from '../components/reactbits/GradientText';

const QUICK_QUESTIONS = [
  { icon: '🧠', text: 'Explain Dynamic Programming with examples' },
  { icon: '💻', text: 'React hooks in detail — all of them' },
  { icon: '🎓', text: 'Most important OS exam topics' },
  { icon: '🎯', text: 'How to crack technical interviews at FAANG?' },
  { icon: '🤖', text: 'Machine Learning roadmap for beginners' },
  { icon: '📊', text: 'DBMS normalization — 1NF to BCNF' },
];

const formatMessage = (text) =>
  text
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#c9a227">$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>')
    .replace(/^- /gm, '• ');

const AIAssistantPage = () => {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: `Welcome to **LearnAI**. I am your personal academic advisor, specializing in:

- **BCA Subjects** — OS, DBMS, Computer Networks, Discrete Mathematics
- **Web Development** — HTML/CSS, JavaScript, React, MERN Stack
- **Data Structures & Algorithms** — Arrays to Advanced DP, Graph Theory
- **AI / Machine Learning** — Concepts, models, and applied projects
- **Interview Preparation** — Technical + HR coaching, DS/Algo rounds
- **Exam Strategy** — Revision plans, important topics, past patterns

How may I assist your learning journey today?`
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => scrollToBottom(), [messages]);

  useEffect(() => {
    aiAPI.getHistory().then(res => {
      if (res.data && res.data.length > 0) {
        setMessages(prev => [...prev, ...res.data.slice(-15)]);
      }
    }).catch(() => {});
  }, []);

  const sendMessage = async (text) => {
    const msg = text || input;
    if (!msg.trim() || loading) return;
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await aiAPI.chat(msg);
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Apologies — encountering a connection issue. Please try again.' }]);
    } finally { setLoading(false); }
  };

  const clearChat = async () => {
    try { await aiAPI.clearHistory(); } catch {}
    setMessages([{ role: 'assistant', content: 'Session cleared. How may I assist you?' }]);
  };

  return (
    <div className="min-h-screen pt-16 flex flex-col" style={{ background: '#08080d', height: '100vh' }}>
      <div className="max-w-4xl mx-auto w-full px-4 flex flex-col flex-1 py-6" style={{ height: 'calc(100vh - 64px)' }}>

        {/* Header */}
        <div className="luxury-card p-4 mb-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center shadow-[0_0_20px_rgba(201,162,39,0.3)]">
                <span className="text-xl">🤖</span>
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#10b981] border-2 border-[#08080d] animate-gold-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <ShinyText text="LearnAI Advisor" className="font-display font-bold text-base" color="#c9a227" shineColor="#fff8e1" speed={5} />
              </div>
              <p className="text-xs text-[#5a5548] mt-0.5 font-medium">Expert in BCA · DSA · Web Dev · AI/ML · Interviews</p>
            </div>
          </div>
          <button
            onClick={clearChat}
            className="text-xs px-4 py-2 rounded-lg border border-[rgba(255,255,255,0.07)] text-[#5a5548] hover:border-red-500/30 hover:text-red-400 transition-all font-medium uppercase tracking-wider"
          >
            Clear
          </button>
        </div>

        {/* Quick Questions — show only when minimal messages */}
        {messages.length <= 1 && (
          <div className="mb-4 flex-shrink-0">
            <p className="text-xs font-semibold text-[#3a3a4a] uppercase tracking-widest mb-3">Frequently Asked</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q.text}
                  onClick={() => sendMessage(q.text)}
                  className="group text-left p-3 rounded-xl border border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.02)] hover:border-[rgba(201,162,39,0.3)] hover:bg-[rgba(201,162,39,0.05)] transition-all duration-200"
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm flex-shrink-0 mt-0.5">{q.icon}</span>
                    <span className="text-xs text-[#5a5548] group-hover:text-[#a89e8a] transition-colors leading-relaxed">{q.text}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Messages Container */}
        <div className="luxury-card flex-1 overflow-y-auto p-5 space-y-5 mb-4" style={{ minHeight: 0 }}>
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex gap-3 animate-fade-in-up ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center flex-shrink-0 mt-1 shadow-[0_0_10px_rgba(201,162,39,0.25)]">
                  <span className="text-sm">🤖</span>
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-[#c9a227] to-[#f0d060] text-[#0a0a0f] font-medium rounded-tr-sm'
                    : 'bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.07)] text-[#a89e8a] rounded-tl-sm'
                }`}
                dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
              />
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-[rgba(201,162,39,0.15)] border border-[rgba(201,162,39,0.3)] flex items-center justify-center font-bold text-xs text-[#c9a227] flex-shrink-0 mt-1">
                  U
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#c9a227] to-[#f0d060] flex items-center justify-center text-sm shadow-[0_0_10px_rgba(201,162,39,0.25)]">🤖</div>
              <div className="px-5 py-4 rounded-2xl rounded-tl-sm bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.07)]">
                <div className="flex gap-2 items-center">
                  <span className="text-xs text-[#3a3a4a] mr-1 font-medium uppercase tracking-wider">Analyzing</span>
                  {[0, 160, 320].map(d => (
                    <div key={d} className="w-1.5 h-1.5 rounded-full bg-[#c9a227] animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="luxury-card p-3 flex-shrink-0">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about DSA, Web Development, BCA subjects, interviews..."
              className="input-luxury flex-1 px-4 py-3 text-sm"
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              className="btn-gold px-6 py-3 text-sm font-bold tracking-wider rounded-xl disabled:opacity-40 flex-shrink-0"
            >
              Send
            </button>
          </div>
          <p className="text-[9px] text-[#2a2a3a] text-center mt-2 uppercase tracking-widest font-semibold">
            Press Enter · AI specialized in academic excellence
          </p>
        </div>
      </div>
    </div>
  );
};

export default AIAssistantPage;
