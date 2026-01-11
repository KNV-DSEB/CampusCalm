'use client';

import { useState, useEffect } from 'react';
import { api, Content, Category } from '@/lib/api';
import { BottomNav, ContentCard } from '@/components';

export default function ContentPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [content, setContent] = useState<Content[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (selectedCategory) {
            loadContent(selectedCategory);
        }
    }, [selectedCategory]);

    const loadData = async () => {
        try {
            const [categoriesData, contentData] = await Promise.all([
                api.getContentCategories(),
                api.getContent(),
            ]);
            setCategories(categoriesData.categories);
            setContent(contentData);
        } catch (err) {
            console.error('Failed to load content:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadContent = async (category: string) => {
        try {
            const contentData = await api.getContent(category);
            setContent(contentData);
        } catch (err) {
            console.error('Failed to load content:', err);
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
                <h1 style={{ marginBottom: '8px' }}>🧘 Thư viện nội dung</h1>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>
                    Khám phá các bài tập thư giãn và mindfulness
                </p>

                {/* Categories */}
                <div style={{
                    display: 'flex',
                    gap: '8px',
                    overflowX: 'auto',
                    paddingBottom: '16px',
                    marginBottom: '20px',
                }}>
                    <button
                        className={`tag ${!selectedCategory ? '' : 'secondary'}`}
                        onClick={() => {
                            setSelectedCategory(null);
                            loadData();
                        }}
                        style={{ whiteSpace: 'nowrap', cursor: 'pointer', border: 'none' }}
                    >
                        Tất cả
                    </button>
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            className={`tag ${selectedCategory === cat.id ? '' : 'secondary'}`}
                            onClick={() => setSelectedCategory(cat.id)}
                            style={{ whiteSpace: 'nowrap', cursor: 'pointer', border: 'none' }}
                        >
                            {cat.icon} {cat.name}
                        </button>
                    ))}
                </div>

                {/* Featured Section */}
                {!selectedCategory && (
                    <div style={{ marginBottom: '24px' }}>
                        <h3 style={{ marginBottom: '16px' }}>✨ Gợi ý hôm nay</h3>
                        <div className="card" style={{
                            background: 'linear-gradient(135deg, #E8F5E9, #E3F2FD)',
                            border: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                        }}>
                            <div style={{ fontSize: '48px' }}>🌬️</div>
                            <div>
                                <h4>Bài tập thở 4-7-8</h4>
                                <p style={{ fontSize: '14px', color: 'var(--color-text-secondary)' }}>
                                    5 phút để thư giãn nhanh chóng
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Content List */}
                <h3 style={{ marginBottom: '16px' }}>
                    {selectedCategory
                        ? categories.find(c => c.id === selectedCategory)?.name || 'Nội dung'
                        : 'Tất cả nội dung'}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {content.map((item) => (
                        <ContentCard key={item.id} content={item} />
                    ))}
                </div>

                {content.length === 0 && (
                    <div className="card" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        Không có nội dung nào trong danh mục này.
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
