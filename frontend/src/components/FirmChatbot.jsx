import { useState, useEffect, useRef } from 'react';
import { firmBotChat } from '../api/pythonApi';

const FirmChatbot = () => {
    const STORAGE_KEY = 'firmChatMessages';

    // Load messages from sessionStorage on mount
    const [messages, setMessages] = useState(() => {
        const saved = sessionStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to parse saved messages:', e);
            }
        }
        return [
            { id: 1, sender: 'bot', text: 'Hello! I am your Firm Legal Assistant. I can help you with case research, legal definitions, and drafting assistance.' }
        ];
    });

    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Save messages to sessionStorage whenever they change
    useEffect(() => {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = { id: Date.now(), sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsTyping(true);

        try {
            const response = await firmBotChat(input);
            const botMsg = {
                id: Date.now() + 1,
                sender: 'bot',
                text: response.answer || "I'm sorry, I couldn't process that request.",
                sources: response.sources || []
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            const errorMsg = {
                id: Date.now() + 1,
                sender: 'bot',
                text: "Sorry, I'm having trouble connecting to the legal database right now."
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="firm-chatbot" style={{
            background: 'white',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
            border: '1px solid var(--border)',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
            maxHeight: '80vh'
        }}>
            <div className="chat-header" style={{
                background: 'var(--primary)',
                color: 'white',
                padding: '1rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
            }}>
                <div className="flex items-center gap-2">
                    <div style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%' }}></div>
                    <span className="font-medium">Firm Assistant</span>
                </div>
            </div>

            <div className="chat-body" style={{
                flex: 1,
                padding: '1.5rem',
                background: '#fafafa',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem'
            }}>
                {messages.map(msg => (
                    <div key={msg.id} className={`message ${msg.sender}`} style={{
                        maxWidth: '85%',
                        padding: '1rem',
                        borderRadius: '12px',
                        fontSize: '0.95rem',
                        lineHeight: '1.6',
                        background: msg.sender === 'bot' ? 'white' : 'var(--accent)',
                        color: msg.sender === 'bot' ? '#1e293b' : 'white',
                        border: msg.sender === 'bot' ? '1px solid var(--border)' : 'none',
                        borderBottomLeftRadius: msg.sender === 'bot' ? '2px' : '12px',
                        borderBottomRightRadius: msg.sender === 'user' ? '2px' : '12px',
                        alignSelf: msg.sender === 'bot' ? 'flex-start' : 'flex-end',
                        boxShadow: msg.sender === 'bot' ? '0 2px 4px rgba(0,0,0,0.05)' : '0 2px 4px rgba(37, 99, 235, 0.2)'
                    }}>
                        {msg.sender === 'user' ? (
                            msg.text
                        ) : (
                            <div>
                                <div className="prose prose-sm max-w-none">
                                    {msg.text.split('\n').map((line, i) => (
                                        <p key={i} style={{ marginBottom: '0.5em', minHeight: line.trim() ? 'auto' : '1em' }}>
                                            {line.split(/(\*\*.*?\*\*)/).map((part, j) =>
                                                part.startsWith('**') && part.endsWith('**') ?
                                                    <strong key={j} className="text-gray-900 font-bold">{part.slice(2, -2)}</strong> : part
                                            )}
                                        </p>
                                    ))}
                                </div>
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-4 pt-3 border-t border-gray-100">
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">📚 Referenced Sources</p>
                                        <div className="flex flex-wrap gap-2">
                                            {msg.sources.map((src, idx) => (
                                                <span key={idx} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                                                    {src.source.replace(/_/g, ' ').replace('.pdf', '')}
                                                    <span className="ml-1 opacity-60">({Math.round(src.score * 100)}%)</span>
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ))}

                {isTyping && (
                    <div className="text-muted text-sm ml-2">Assistant is typing...</div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="chat-input" style={{
                padding: '1rem',
                background: 'white',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                gap: '0.5rem'
            }}>
                <input
                    type="text"
                    placeholder="Ask a firm-related question..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    disabled={isTyping}
                    style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: '1px solid #e2e8f0' }}
                />
                <button className="btn btn-accent" onClick={handleSend} disabled={isTyping} style={{ padding: '0 1rem' }}>
                    Send
                </button>
            </div>
        </div>
    );
};

export default FirmChatbot;
