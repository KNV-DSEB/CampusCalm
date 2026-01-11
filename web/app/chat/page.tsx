'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { api, Message, ChatResponse } from '@/lib/api';
import { BottomNav, ChatBubble, QuickReplies, CrisisAlert } from '@/components';

export default function ChatPage() {
    const router = useRouter();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [conversationId, setConversationId] = useState<number | null>(null);
    const [showCrisis, setShowCrisis] = useState(false);
    const [quickReplies, setQuickReplies] = useState<string[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        initChat();
    }, []);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const initChat = async () => {
        try {
            const checkin = await api.getDailyCheckin();
            const welcomeMessage: Message = {
                id: 0,
                role: 'assistant',
                content: checkin.message,
                metadata: {},
                created_at: new Date().toISOString(),
            };
            setMessages([welcomeMessage]);
            setQuickReplies(['😊 Tốt lắm!', '😐 Bình thường', '😔 Không tốt lắm']);
        } catch {
            router.push('/auth/login');
        }
    };

    const sendMessage = async (text: string) => {
        if (!text.trim() || loading) return;

        const userMessage: Message = {
            id: Date.now(),
            role: 'user',
            content: text,
            metadata: {},
            created_at: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setQuickReplies([]);
        setLoading(true);

        try {
            const response: ChatResponse = await api.sendMessage(text, conversationId || undefined);
            setConversationId(response.conversation_id);
            setMessages((prev) => [...prev, response.ai_response]);

            if (response.is_crisis && response.crisis_type === 'critical') {
                setShowCrisis(true);
            } else if (response.quick_replies) {
                setQuickReplies(response.quick_replies);
            }
        } catch (err) {
            console.error('Chat error:', err);
            const errorMessage: Message = {
                id: Date.now(),
                role: 'assistant',
                content: 'Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau. 🙏',
                metadata: {},
                created_at: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleQuickReply = (reply: string) => {
        sendMessage(reply);
    };

    return (
        <div className="page-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
            {/* Header */}
            <header style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--color-border)',
                background: 'var(--color-bg-card)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
            }}>
                <div style={{ fontSize: '36px' }}>🌿</div>
                <div>
                    <h1 style={{ fontSize: '18px', fontWeight: 600 }}>Calm</h1>
                    <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>Online</p>
                </div>
            </header>

            {/* Messages */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px',
                paddingBottom: '100px',
            }}>
                {messages.map((message, index) => (
                    <ChatBubble key={index} message={message} />
                ))}

                {loading && (
                    <ChatBubble
                        message={{ id: 0, role: 'assistant', content: '', metadata: {}, created_at: '' }}
                        isTyping
                    />
                )}

                {showCrisis && (
                    <CrisisAlert
                        onCallHotline={() => window.open('tel:1800599920')}
                        onBreathingExercise={() => router.push('/content/1')}
                        onContinueChat={() => setShowCrisis(false)}
                    />
                )}

                {quickReplies.length > 0 && !loading && (
                    <QuickReplies replies={quickReplies} onSelect={handleQuickReply} />
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form
                onSubmit={handleSubmit}
                style={{
                    position: 'fixed',
                    bottom: '70px',
                    left: 0,
                    right: 0,
                    padding: '12px 20px',
                    background: 'var(--color-bg)',
                    borderTop: '1px solid var(--color-border)',
                }}
            >
                <div style={{ display: 'flex', gap: '12px', maxWidth: '600px', margin: '0 auto' }}>
                    <input
                        type="text"
                        className="input"
                        placeholder="Nhập tin nhắn..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={loading}
                    />
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={loading || !input.trim()}
                        style={{ padding: '12px 20px' }}
                    >
                        ➤
                    </button>
                </div>
            </form>

            <BottomNav />
        </div>
    );
}
