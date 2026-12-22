import React, { useState, useRef, useEffect } from 'react';
import { RotateCcw, Send } from 'lucide-react';
import api from 'api/axios';

const bold = (text) => text.split(/\*\*(.*?)\*\*/g)
  .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

// Shows the simple markdown that the assistant writes.
const Answer = ({ text }) => text.split('\n').map((line, i) => {
  if (!line.trim()) return null;
  const item = line.match(/^\s*([-*•]|\d+\.)\s+(.*)$/);
  if (item) {
    return (
      <div key={i} className="item">
        <span>{/\d/.test(item[1]) ? item[1] : '•'}</span><span>{bold(item[2])}</span>
      </div>
    );
  }
  const heading = line.match(/^#+\s+(.*)$/);
  return <p key={i}>{heading ? <strong>{heading[1].replace(/\*\*/g, '')}</strong> : bold(line)}</p>;
});

const suggestions = [
  'How is my business doing this year?',
  'Which products should I restock first?',
  'What is not selling, and what should I do?',
  'Which category earns the most?',
  'How can I improve my profit margin?',
  'How do I calculate GST on a bill?'
];

const WELCOME = {
  id: 1,
  role: 'assistant',
  content: `I can see your sales, stock and category totals. Ask me things like:
- What sells best and what does not
- What to restock
- Pricing, profit and GST

I do not see customer names or phone numbers.`,
  time: new Date()
};

// The chat stays when you visit another page, until you sign out or close the tab.
const savedChat = () => {
  try {
    const saved = JSON.parse(sessionStorage.getItem('chat'));
    return saved?.length ? saved.map(m => ({ ...m, time: new Date(m.time) })) : [WELCOME];
  } catch {
    return [WELCOME];
  }
};

export default function Chat() {
  const [messages, setMessages] = useState(savedChat);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem('chat', JSON.stringify(messages.slice(-40)));
    } catch { /* storage can be full or blocked */ }
  }, [messages]);

  useEffect(() => {
    if (messages.length > 1) messagesEndRef.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  const buildConversationHistory = (currentMessages) => {
    return currentMessages
      .filter(m => m.id !== 1 && !m.failed)
      .slice(-10)
      .map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content
      }));
  };

  const sendMessage = async (text) => {
    const messageText = (text || input).trim();
    if (!messageText || loading) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: messageText,
      time: new Date()
    };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput('');
    setLoading(true);

    try {
      const history = buildConversationHistory(messages);
      const response = await api.post('/chat', {
        message: messageText,
        history
      });
      const aiResponse = response.data?.response;
      if (!aiResponse) {
        throw new Error(response.data?.error || 'The AI returned an empty response.');
      }
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: aiResponse,
        time: new Date()
      }]);
    } catch (err) {
      const detail = err.response?.data?.error || err.message || 'Please try again.';
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: `Sorry, I could not answer that. ${detail}`,
        failed: true,
        time: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const copyMessage = (id, content) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const submit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="chat">
      <div className="page-top">
        <div className="page-header">
          <h1>Assistant</h1>
          <p>Answers from your sales and stock totals. Check important figures.</p>
        </div>
        {messages.length > 1 && (
          <button className="btn btn-outline" disabled={loading} onClick={() => setMessages([WELCOME])}>
            <RotateCcw size={16} /> New chat
          </button>
        )}
      </div>

      <div className="sheet">
        <div className="chat-log" aria-live="polite">
          {messages.map(m => (m.role === 'user'
            ? <div key={m.id} className="mine">{m.content}</div>
            : (
              <div key={m.id} className="reply">
                <Answer text={m.content} />
                {m.id !== 1 && !m.failed && (
                  <button className="text-link" onClick={() => copyMessage(m.id, m.content)}>{copiedId === m.id ? 'Copied' : 'Copy'}</button>
                )}
              </div>
            )))}
          {loading && <div className="reply"><p className="muted">Checking your figures...</p></div>}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-foot">
          {messages.length <= 1 && (
            <div className="chat-ideas">
              {suggestions.map(s => <button key={s} className="btn btn-outline btn-sm" onClick={() => sendMessage(s)}>{s}</button>)}
            </div>
          )}
          <form onSubmit={submit}>
            <input aria-label="Your question" placeholder="Ask about your shop" value={input} onChange={e => setInput(e.target.value)} disabled={loading} />
            <button className="btn btn-primary" disabled={loading || !input.trim()}><Send size={17} /> Ask</button>
          </form>
        </div>
      </div>
    </div>
  );
}
