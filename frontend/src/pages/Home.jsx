import { useState } from 'react';

const Home = () => {
    const [messages, setMessages] = useState([
        { id: 1, sender: 'bot', text: 'Hello! I am your AI legal assistant. I can help you understand legal terms, draft simple documents, or find a lawyer. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');

    const handleSend = async () => {
        if (!input.trim()) return;

        // Add User Message
        const userMsg = { id: Date.now(), sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');

        // Call Python API
        try {
            const data = await import('../api/pythonApi').then(module => module.publicBotChat(input));
            const botMsg = {
                id: Date.now() + 1,
                sender: 'bot',
                text: data.answer || "I'm sorry, I couldn't understand that.",
                sources: data.sources || []
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            const errorMsg = {
                id: Date.now() + 1,
                sender: 'bot',
                text: "Sorry, I am unable to connect to the server at the moment."
            };
            setMessages(prev => [...prev, errorMsg]);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

            {/* Hero Section */}
            <section className="hero-section" style={{
                padding: '4rem 0 6rem',
                textAlign: 'center',
                background: 'radial-gradient(circle at top, #eef2ff 0%, transparent 70%)'
            }}>
                <div className="container animate-in">
                    <div className="badge badge-blue" style={{
                        display: 'inline-block',
                        marginBottom: '1rem',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: '#dbeafe',
                        color: '#1e40af'
                    }}>
                        ✨ AI-Powered Legal Assistant
                    </div>
                    <h1 style={{ marginBottom: '1rem' }}>Making Law Accessible<br />For Everyone.</h1>
                    <p className="text-muted" style={{ maxWidth: '600px', margin: '0 auto 2rem', fontSize: '1.125rem' }}>
                        Get instant answers to your legal questions, drafted templates, and connect with top-rated lawyers near you.
                    </p>
                </div>
            </section>

            {/* Chat Demo */}
            <section className="container animate-in" style={{ animationDelay: '0.1s', flex: 1 }}>
                <div className="chat-demo" style={{
                    maxWidth: '800px',
                    margin: '-3rem auto 0',
                    background: 'white',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
                    border: '1px solid var(--border)',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column'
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
                            <span className="font-medium">Legal Bot</span>
                        </div>
                    </div>

                    <div className="chat-body" style={{
                        height: '400px',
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
                                            {/* Simple formatting for bold and newlines */}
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
                            placeholder="Ask a legal question..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <button className="btn btn-accent" onClick={handleSend} style={{ padding: '0 1rem' }}>
                            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
