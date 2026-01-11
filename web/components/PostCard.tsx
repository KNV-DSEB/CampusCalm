'use client';

import { Post } from '@/lib/api';

interface PostCardProps {
    post: Post;
    onReact?: (postId: number, reactionType: string) => void;
}

export default function PostCard({ post, onReact }: PostCardProps) {
    const timeAgo = getTimeAgo(new Date(post.created_at));

    return (
        <div className="post-card animate-fade-in">
            <div className="header">
                <span className="avatar">{post.anonymous_name}</span>
                <div>
                    <div style={{ fontWeight: 500 }}>Anonymous</div>
                    <div className="meta">{timeAgo}</div>
                </div>
                <span className="tag" style={{ marginLeft: 'auto' }}>#{post.topic}</span>
            </div>

            <div className="content">{post.content}</div>

            <div className="reactions">
                <button
                    className="reaction-btn"
                    onClick={() => onReact?.(post.id, 'heart')}
                >
                    ❤️ {post.reactions.heart}
                </button>
                <button
                    className="reaction-btn"
                    onClick={() => onReact?.(post.id, 'hug')}
                >
                    🫂 {post.reactions.hug}
                </button>
                <button
                    className="reaction-btn"
                    onClick={() => onReact?.(post.id, 'strong')}
                >
                    💪 {post.reactions.strong}
                </button>
                <button className="reaction-btn">
                    💬 {post.comment_count}
                </button>
            </div>
        </div>
    );
}

function getTimeAgo(date: Date): string {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Vừa xong';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} ngày trước`;
    return date.toLocaleDateString('vi-VN');
}
