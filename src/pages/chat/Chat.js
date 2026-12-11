import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Bot, User, Sparkles,
  Copy, Check
} from 'lucide-react';
import api from '../../api/axios';

const suggestions = [
  "How can I improve my sales?",
  "What are the best pricing strategies?",
  "How to reduce dead stock?",
  "Tips for increasing profit margins",
  "How to manage inventory effectively?",
  "What is GST and how to calculate it?"
];

export default function Chat() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: `👋 Hello! I am your AI Business Assistant powered by Llama 3!

I can help you with:
- 📊 Business strategies and tips
- 💰 Pricing and profit optimization
- 📦 Inventory management advice
- 🧾 GST and tax guidance
- 📈 Sales growth strategies
- And much more!

What would you like to know today?`,
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [messages]);

  const buildConversationHistory = (currentMessages) => {
    return currentMessages
      .filter(m => m.id !== 1)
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
      console.error('Business Assistant Error:', err);
      const detail = err.response?.data?.error || err.message || 'Please try again.';
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'assistant',
        content: '❌ Unable to get an AI response: ' + detail,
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

  const formatMessage = (content) => {
    const lines = content.split('\n');
    return lines.map((line, i) => {
      if (!line.trim()) return <br key={i} />;

      if (line.match(/^\*{2}.*\*{2}$/) ||
          line.match(/^#+\s/)) {
        return (
          <p key={i} style={{
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: 6,
            marginTop: i > 0 ? 10 : 0,
            fontSize: 15
          }}>
            {line
              .replace(/\*\*/g, '')
              .replace(/^#+\s/, '')
            }
          </p>
        );
      }

      if (line.startsWith('•') ||
          line.startsWith('-') ||
          line.match(/^\d+\.\s/)) {
        const isNumbered =
          line.match(/^\d+\.\s/);
        return (
          <div key={i} style={{
            display: 'flex',
            gap: 8,
            paddingLeft: 8,
            marginBottom: 5
          }}>
            <span style={{
              color: isNumbered
                ? '#6366f1' : '#818cf8',
              fontWeight: 700,
              flexShrink: 0,
              minWidth: isNumbered ? 20 : 12
            }}>
              {isNumbered
                ? line.match(/^\d+/)?.[0] + '.'
                : '•'
              }
            </span>
            <span style={{
              color: 'var(--text-secondary)',
              fontSize: 14,
              lineHeight: 1.6
            }}>
              {line
                .replace(/^[•*-]\s*/, '')
                .replace(/^\d+\.\s*/, '')
                .replace(
                  /\*\*(.*?)\*\*/g,
                  (_, t) => t
                )
              }
            </span>
          </div>
        );
      }

      const parts = line.split(
        /\*\*(.*?)\*\*/g
      );
      return (
        <p key={i} style={{
          marginBottom: 4,
          color: 'var(--text-secondary)',
          fontSize: 14,
          lineHeight: 1.6
        }}>
          {parts.map((part, j) =>
            j % 2 === 1
              ? <strong key={j} style={{
                  color: 'var(--text-primary)',
                  fontWeight: 600
                }}>
                  {part}
                </strong>
              : part
          )}
        </p>
      );
    });
  };

  return (
    <div className="fade-in" style={{
      height: 'calc(100vh - 130px)',
      display: 'flex',
      flexDirection: 'column'
    }}>

      {/* Header */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16
      }}>
        <div className="page-header"
          style={{ marginBottom: 0 }}>
          <h1>AI Business Assistant</h1>
          <p>
            Powered by Groq AI
          </p>
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 14px',
          background:
            'rgba(16,185,129,0.1)',
          border:
            '1px solid rgba(16,185,129,0.2)',
          borderRadius: 20
        }}>
          <div style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            background: '#10b981'
          }}/>
          <span style={{
            fontSize: 13,
            color: '#34d399',
            fontWeight: 600
          }}>
            AI Assistant
          </span>
        </div>
      </div>

      {/* Chat Container */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden'
      }}>

        {/* Messages */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 20
        }}>
          {messages.map(message => (
            <div
              key={message.id}
              style={{
                display: 'flex',
                gap: 12,
                flexDirection:
                  message.role === 'user'
                    ? 'row-reverse'
                    : 'row',
                alignItems: 'flex-start',
                animation: 'fadeIn 0.3s ease'
              }}>

              {/* Avatar */}
              <div style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background:
                  message.role === 'user'
                    ? 'var(--gradient-purple)'
                    : 'linear-gradient(135deg,#06b6d4,#0284c7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow:
                  message.role === 'user'
                    ? '0 4px 12px rgba(99,102,241,0.4)'
                    : '0 4px 12px rgba(6,182,212,0.4)'
              }}>
                {message.role === 'user'
                  ? <User size={18}
                      color="white"/>
                  : <Bot size={18}
                      color="white"/>
                }
              </div>

              {/* Bubble */}
              <div style={{ maxWidth: '75%' }}>
                <div style={{
                  background:
                    message.role === 'user'
                      ? 'var(--gradient-purple)'
                      : 'var(--bg-secondary)',
                  border:
                    message.role === 'user'
                      ? 'none'
                      : '1px solid var(--border-light)',
                  borderRadius:
                    message.role === 'user'
                      ? '18px 4px 18px 18px'
                      : '4px 18px 18px 18px',
                  padding: '14px 18px',
                  color:
                    message.role === 'user'
                      ? 'white'
                      : 'var(--text-primary)'
                }}>
                  {message.role === 'assistant'
                    ? formatMessage(
                        message.content)
                    : <p style={{
                        fontSize: 14,
                        lineHeight: 1.6
                      }}>
                        {message.content}
                      </p>
                  }
                </div>

                {/* Time and Copy */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  marginTop: 6,
                  justifyContent:
                    message.role === 'user'
                      ? 'flex-end'
                      : 'flex-start'
                }}>
                  <span style={{
                    fontSize: 11,
                    color: 'var(--text-muted)'
                  }}>
                    {message.time
                      .toLocaleTimeString(
                        'en-IN', {
                          hour: '2-digit',
                          minute: '2-digit'
                        }
                      )}
                  </span>
                  {message.role ===
                      'assistant' && (
                    <button
                      onClick={() =>
                        copyMessage(
                          message.id,
                          message.content
                        )
                      }
                      title="Copy"
                      style={{
                        background: 'none',
                        border: 'none',
                        color:
                          copiedId ===
                            message.id
                            ? '#34d399'
                            : 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: 2,
                        display: 'flex',
                        transition:
                          'color 0.2s'
                      }}>
                      {copiedId === message.id
                        ? <Check size={12} />
                        : <Copy size={12} />
                      }
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {loading && (
            <div style={{
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start'
            }}>
              <div style={{
                width: 38,
                height: 38,
                borderRadius: '50%',
                background:
                  'linear-gradient(135deg,#06b6d4,#0284c7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow:
                  '0 4px 12px rgba(6,182,212,0.4)'
              }}>
                <Bot size={18} color="white"/>
              </div>
              <div style={{
                background:
                  'var(--bg-secondary)',
                border:
                  '1px solid var(--border-light)',
                borderRadius:
                  '4px 18px 18px 18px',
                padding: '16px 20px',
                display: 'flex',
                gap: 6,
                alignItems: 'center'
              }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#06b6d4',
                    animation:
                      'pulse 1s ease infinite',
                    animationDelay:
                      `${i * 0.25}s`
                  }}/>
                ))}
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div style={{
            padding: '0 20px 14px',
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap'
          }}>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => sendMessage(s)}
                style={{
                  padding: '7px 14px',
                  borderRadius: 20,
                  border:
                    '1px solid var(--border)',
                  background:
                    'var(--bg-secondary)',
                  color:
                    'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontFamily: 'inherit',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  transition: 'all 0.2s'
                }}>
                <Sparkles
                  size={12}
                  color="#818cf8"
                />
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{
          padding: '16px 20px',
          borderTop:
            '1px solid var(--border)',
          display: 'flex',
          gap: 12,
          alignItems: 'center',
          background: 'var(--bg-secondary)'
        }}>
          <input
            placeholder="Ask me anything about your business..."
            value={input}
            onChange={e =>
              setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' &&
                  !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            disabled={loading}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={
              loading || !input.trim()
            }
            className="btn btn-primary"
            style={{
              padding: '11px 20px',
              opacity:
                loading || !input.trim()
                  ? 0.5 : 1,
              transition: 'opacity 0.2s'
            }}>
            {loading
              ? <div className="spinner"
                  style={{
                    width: 16,
                    height: 16
                  }}
                />
              : <Send size={16} />
            }
          </button>
        </div>
      </div>
    </div>
  );
}