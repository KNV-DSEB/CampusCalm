'use client';

import { Content } from '@/lib/api';
import Link from 'next/link';

interface ContentCardProps {
    content: Content;
}

const categoryIcons: Record<string, string> = {
    breathing: '🌬️',
    meditation: '🧘',
    grounding: '🌿',
    journaling: '📝',
    cbt: '🧠',
    sleep: '🌙',
    focus: '🎯',
};

export default function ContentCard({ content }: ContentCardProps) {
    return (
        <Link href={`/content/${content.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="content-card">
                <div className="icon">
                    {categoryIcons[content.category] || '✨'}
                </div>
                <div className="info">
                    <h4>{content.title}</h4>
                    <p>{content.description}</p>
                </div>
                {content.duration_minutes && (
                    <div className="duration">{content.duration_minutes} phút</div>
                )}
                {content.is_premium && (
                    <span className="tag secondary">Premium</span>
                )}
            </div>
        </Link>
    );
}
