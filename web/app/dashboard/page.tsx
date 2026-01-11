'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, UserProfile, MoodStats } from '@/lib/api';
import { BottomNav, MoodSelector } from '@/components';

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<UserProfile | null>(null);
    const [moodStats, setMoodStats] = useState<MoodStats | null>(null);
    const [dailyMessage, setDailyMessage] = useState('');
    const [showMoodEntry, setShowMoodEntry] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [profile, stats, checkin] = await Promise.all([
                api.getProfile(),
                api.getMoodStats(7).catch(() => null),
                api.getDailyCheckin().catch(() => ({ message: 'Chào bạn! 🌿' })),
            ]);
            setUser(profile);
            setMoodStats(stats);
            setDailyMessage(checkin.message);

            // Check if user logged mood today
            try {
                await api.getMoodEntries(1);
            } catch {
                setShowMoodEntry(true);
            }
        } catch {
            router.push('/auth/login');
        } finally {
            setLoading(false);
        }
    };

    const handleMoodSelect = async (moodLevel: number, moodEmoji: string) => {
        try {
            await api.createMoodEntry({ mood_level: moodLevel, mood_emoji: moodEmoji });
            setShowMoodEntry(false);
            loadData();
        } catch (err) {
            console.error('Failed to save mood:', err);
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
                {/* Header */}
                <div style={{ marginBottom: '24px' }}>
                    <p style={{ color: '#9E9E9E', marginBottom: '4px', fontSize: '15px' }}>Xin chào,</p>
                    <h1 style={{ fontSize: '32px', color: '#FFFFFF', fontWeight: 600 }}>{user?.name || 'Bạn'} 👋</h1>
                </div>

                {/* Daily Check-in Card */}
                <div className="card" style={{
                    marginBottom: '20px',
                    background: 'linear-gradient(135deg, rgba(232, 245, 233, 0.15), rgba(227, 242, 253, 0.15))',
                    border: 'none',
                }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
                        <div style={{ fontSize: '48px' }}>🌿</div>
                        <div style={{ flex: 1 }}>
                            <p style={{ lineHeight: 1.6, marginBottom: '16px', color: '#E0E0E0', fontSize: '15px' }}>{dailyMessage}</p>

                            {showMoodEntry && (
                                <div className="animate-fade-in">
                                    <p style={{ fontWeight: 500, marginBottom: '12px', color: '#FFFFFF' }}>Hôm nay bạn cảm thấy thế nào?</p>
                                    <MoodSelector onSelect={handleMoodSelect} />
                                </div>
                            )}

                            {!showMoodEntry && (
                                <Link href="/chat">
                                    <button className="btn btn-primary">💬 Chat với Calm</button>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* Mood Stats */}
                {moodStats && moodStats.total_entries > 0 && (
                    <div className="card" style={{ marginBottom: '20px' }}>
                        <h3 style={{ marginBottom: '16px', color: '#FFFFFF', fontSize: '17px', fontWeight: 600 }}>📊 Mood tuần này</h3>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                            {moodStats.weekly_moods.map((day, index) => (
                                <div key={index} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '24px', marginBottom: '4px' }}>
                                        {day.emoji || '○'}
                                    </div>
                                    <div style={{ fontSize: '12px', color: '#9E9E9E' }}>
                                        {new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'narrow' })}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            borderRadius: 'var(--radius-md)',
                        }}>
                            <span style={{ fontSize: '20px' }}>
                                {moodStats.mood_trend === 'improving' ? '📈' : moodStats.mood_trend === 'declining' ? '📉' : '➡️'}
                            </span>
                            <span style={{ color: '#D0D0D0', fontSize: '14px' }}>
                                {moodStats.mood_trend === 'improving'
                                    ? 'Mood đang cải thiện!'
                                    : moodStats.mood_trend === 'declining'
                                        ? 'Có vẻ tuần này hơi khó khăn'
                                        : 'Mood ổn định'}
                            </span>
                        </div>
                    </div>
                )}

                {/* Quick Actions */}
                <h3 style={{ marginBottom: '16px', color: '#FFFFFF', fontSize: '18px', fontWeight: 600 }}>✨ Gợi ý cho bạn</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' }}>
                    <Link href="/content" style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }}>
                            <div style={{ fontSize: '36px', marginBottom: '8px' }}>🧘</div>
                            <div style={{ fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>Thư giãn</div>
                            <div style={{ fontSize: '13px', color: '#9E9E9E' }}>Bài tập thở & thiền</div>
                        </div>
                    </Link>

                    <Link href="/community" style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }}>
                            <div style={{ fontSize: '36px', marginBottom: '8px' }}>🫂</div>
                            <div style={{ fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>Cộng đồng</div>
                            <div style={{ fontSize: '13px', color: '#9E9E9E' }}>Chia sẻ & kết nối</div>
                        </div>
                    </Link>

                    <Link href="/calendar" style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }}>
                            <div style={{ fontSize: '36px', marginBottom: '8px' }}>📅</div>
                            <div style={{ fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>Lịch học</div>
                            <div style={{ fontSize: '13px', color: '#9E9E9E' }}>Quản lý deadline</div>
                        </div>
                    </Link>

                    <Link href="/mood" style={{ textDecoration: 'none' }}>
                        <div className="card" style={{ textAlign: 'center', cursor: 'pointer' }}>
                            <div style={{ fontSize: '36px', marginBottom: '8px' }}>📊</div>
                            <div style={{ fontWeight: 600, color: '#FFFFFF', marginBottom: '4px' }}>Insights</div>
                            <div style={{ fontSize: '13px', color: '#9E9E9E' }}>Xem mood trends</div>
                        </div>
                    </Link>
                </div>

                {/* Premium Banner */}
                {!user?.is_premium && (
                    <Link href="/premium" style={{ textDecoration: 'none' }}>
                        <div className="card" style={{
                            background: 'linear-gradient(135deg, #A29BFE, #6C9BCF)',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '16px',
                        }}>
                            <div style={{ fontSize: '40px' }}>👑</div>
                            <div>
                                <div style={{ fontWeight: 600, marginBottom: '4px' }}>Nâng cấp Premium</div>
                                <div style={{ fontSize: '14px', opacity: 0.9 }}>Mở khóa tất cả tính năng</div>
                            </div>
                        </div>
                    </Link>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
