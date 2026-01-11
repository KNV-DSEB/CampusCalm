'use client';

import { useState, useEffect } from 'react';
import { api, Post, Topic } from '@/lib/api';
import { BottomNav, PostCard } from '@/components';

export default function CommunityPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [topics, setTopics] = useState<Topic[]>([]);
    const [selectedTopic, setSelectedTopic] = useState<string>('all');
    const [showNewPost, setShowNewPost] = useState(false);
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostTopic, setNewPostTopic] = useState('general');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        loadPosts(selectedTopic);
    }, [selectedTopic]);

    const loadData = async () => {
        try {
            const [postsData, topicsData] = await Promise.all([
                api.getPosts(),
                api.getTopics(),
            ]);
            setPosts(postsData);
            setTopics(topicsData.topics);
        } catch (err) {
            console.error('Failed to load community data:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadPosts = async (topic: string) => {
        try {
            const postsData = await api.getPosts(topic === 'all' ? undefined : topic);
            setPosts(postsData);
        } catch (err) {
            console.error('Failed to load posts:', err);
        }
    };

    const handleCreatePost = async () => {
        if (!newPostContent.trim()) return;

        try {
            await api.createPost(newPostContent, newPostTopic);
            setNewPostContent('');
            setShowNewPost(false);
            loadPosts(selectedTopic);
        } catch (err) {
            console.error('Failed to create post:', err);
        }
    };

    const handleReact = async (postId: number, reactionType: string) => {
        try {
            await api.reactToPost(postId, reactionType);
            loadPosts(selectedTopic);
        } catch (err) {
            console.error('Failed to react:', err);
        }
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="page-container">
            <main style={{ padding: '20px', paddingTop: '40px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <h1>🫂 Cộng đồng</h1>
                    <button className="btn btn-primary" onClick={() => setShowNewPost(true)}>
                        + Chia sẻ
                    </button>
                </div>

                {/* New Post Modal */}
                {showNewPost && (
                    <div className="card animate-fade-in" style={{ marginBottom: '20px' }}>
                        <h3 style={{ marginBottom: '16px' }}>Chia sẻ câu chuyện của bạn</h3>
                        <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginBottom: '16px' }}>
                            Bài viết sẽ hiển thị ẩn danh 🌸
                        </p>
                        <textarea
                            className="input"
                            placeholder="Bạn đang nghĩ gì...?"
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            style={{ minHeight: '100px', resize: 'none', marginBottom: '16px' }}
                        />
                        <div style={{ marginBottom: '16px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>Chủ đề</label>
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                {topics.filter(t => t.id !== 'all').map((topic) => (
                                    <button
                                        key={topic.id}
                                        className={`tag ${newPostTopic === topic.id ? '' : 'secondary'}`}
                                        onClick={() => setNewPostTopic(topic.id)}
                                        style={{ cursor: 'pointer', border: 'none' }}
                                    >
                                        {topic.icon} {topic.name}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowNewPost(false)}>
                                Hủy
                            </button>
                            <button
                                className="btn btn-primary"
                                style={{ flex: 1 }}
                                onClick={handleCreatePost}
                                disabled={!newPostContent.trim()}
                            >
                                Đăng
                            </button>
                        </div>
                    </div>
                )}

                {/* Topic Filter */}
                <div style={{
                    display: 'flex',
                    gap: '8px',
                    overflowX: 'auto',
                    paddingBottom: '16px',
                    marginBottom: '20px',
                }}>
                    {topics.map((topic) => (
                        <button
                            key={topic.id}
                            className={`tag ${selectedTopic === topic.id ? '' : 'secondary'}`}
                            onClick={() => setSelectedTopic(topic.id)}
                            style={{ whiteSpace: 'nowrap', cursor: 'pointer', border: 'none' }}
                        >
                            {topic.icon} {topic.name}
                        </button>
                    ))}
                </div>

                {/* Posts */}
                {posts.length > 0 ? (
                    posts.map((post) => (
                        <PostCard key={post.id} post={post} onReact={handleReact} />
                    ))
                ) : (
                    <div className="card" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        Chưa có bài viết nào. Hãy là người đầu tiên chia sẻ!
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
