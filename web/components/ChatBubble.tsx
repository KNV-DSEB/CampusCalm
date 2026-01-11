'use client';

import { Message } from '@/lib/api';

interface ChatBubbleProps {
    message: Message;
    isTyping?: boolean;
}

export default function ChatBubble({ message, isTyping }: ChatBubbleProps) {
    const isUser = message.role === 'user';

    return (
        <div className={`chat-bubble ${isUser ? 'user' : 'assistant'} animate-fade-in`}>
            {isTyping ? (
                <div className="typing-indicator" style={{ display: 'flex', gap: '4px' }}>
                    <span className="breathing" style={{ fontSize: '24px' }}>•</span>
                    <span className="breathing" style={{ fontSize: '24px', animationDelay: '0.2s' }}>•</span>
                    <span className="breathing" style={{ fontSize: '24px', animationDelay: '0.4s' }}>•</span>
                </div>
            ) : (
                <div style={{ whiteSpace: 'pre-wrap' }}>{message.content}</div>
            )}
        </div>
    );
}

interface QuickRepliesProps {
    replies: string[];
    onSelect: (reply: string) => void;
}

export function QuickReplies({ replies, onSelect }: QuickRepliesProps) {
    return (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
            {replies.map((reply, index) => (
                <button
                    key={index}
                    className="quick-reply"
                    onClick={() => onSelect(reply)}
                >
                    {reply}
                </button>
            ))}
        </div>
    );
}
