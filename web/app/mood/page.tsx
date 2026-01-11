'use client';

import { useState, useEffect } from 'react';
import { api, MoodEntry, MoodStats } from '@/lib/api';
import { BottomNav, MoodSelector } from '@/components';

export default function MoodPage() {
    const [moodStats, setMoodStats] = useState<MoodStats | null>(null);
    const [entries, setEntries] = useState<MoodEntry[]>([]);
    const [showAddMood, setShowAddMood] = useState(false);
    const [note, setNote] = useState('');
    const [selectedMood, setSelectedMood] = useState<{ level: number; emoji: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [stats, moodEntries] = await Promise.all([
                api.getMoodStats(30),
                api.getMoodEntries(30),
            ]);
            setMoodStats(stats);
            setEntries(moodEntries);
        } catch (err) {
            console.error('Failed to load mood data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveMood = async () => {
        if (!selectedMood) return;

        try {
            await api.createMoodEntry({
                mood_level: selectedMood.level,
                mood_emoji: selectedMood.emoji,
                note: note || undefined,
            });
            setShowAddMood(false);
            setNote('');
            setSelectedMood(null);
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
                <h1 style={{ marginBottom: '24px' }}>📊 Mood Tracker</h1>

                {/* Quick Add Mood */}
                <div className="card" style={{ marginBottom: '20px' }}>
                    {!showAddMood ? (
                        <div style={{ textAlign: 'center' }}>
                            <p style={{ marginBottom: '16px', color: 'var(--color-text-secondary)' }}>
                                Hôm nay bạn cảm thấy thế nào?
                            </p>
                            <button className="btn btn-primary" onClick={() => setShowAddMood(true)}>
                                + Ghi lại mood
                            </button>
                        </div>
                    ) : (
                        <div className="animate-fade-in">
                            <MoodSelector
                                selected={selectedMood?.level}
                                onSelect={(level, emoji) => setSelectedMood({ level, emoji })}
                            />
                            <textarea
                                className="input"
                                placeholder="Ghi chú thêm... (tùy chọn)"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                style={{ marginTop: '16px', minHeight: '80px', resize: 'none' }}
                            />
                            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                                <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowAddMood(false)}>
                                    Hủy
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={handleSaveMood}
                                    disabled={!selectedMood}
                                >
                                    Lưu
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Stats Overview */}
                {moodStats && moodStats.total_entries > 0 && (
                    <>
                        <div className="card" style={{ marginBottom: '20px' }}>
                            <h3 style={{ marginBottom: '16px' }}>📈 Insights tháng này</h3>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '20px' }}>
                                <div style={{ textAlign: 'center', padding: '12px', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-primary)' }}>
                                        {moodStats.average_mood.toFixed(1)}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Trung bình</div>
                                </div>
                                <div style={{ textAlign: 'center', padding: '12px', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ fontSize: '24px', fontWeight: 600, color: 'var(--color-secondary)' }}>
                                        {moodStats.total_entries}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Entries</div>
                                </div>
                                <div style={{ textAlign: 'center', padding: '12px', background: 'var(--color-bg)', borderRadius: 'var(--radius-md)' }}>
                                    <div style={{ fontSize: '24px' }}>
                                        {moodStats.mood_trend === 'improving' ? '📈' : moodStats.mood_trend === 'declining' ? '📉' : '➡️'}
                                    </div>
                                    <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Trend</div>
                                </div>
                            </div>

                            {/* Weekly Mood Chart */}
                            <h4 style={{ marginBottom: '12px' }}>7 ngày qua</h4>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '120px' }}>
                                {moodStats.weekly_moods.map((day, index) => (
                                    <div key={index} style={{ textAlign: 'center', flex: 1 }}>
                                        <div style={{
                                            height: day.mood ? `${day.mood * 20}px` : '10px',
                                            background: day.mood
                                                ? `linear-gradient(180deg, var(--color-primary), var(--color-primary-light))`
                                                : 'var(--color-border)',
                                            borderRadius: 'var(--radius-sm)',
                                            marginBottom: '8px',
                                            transition: 'height 0.3s ease',
                                        }} />
                                        <div style={{ fontSize: '18px' }}>{day.emoji || '○'}</div>
                                        <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                                            {new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'narrow' })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Top Factors */}
                        {moodStats.top_factors.length > 0 && (
                            <div className="card" style={{ marginBottom: '20px' }}>
                                <h3 style={{ marginBottom: '12px' }}>🔍 Yếu tố ảnh hưởng</h3>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                    {moodStats.top_factors.map((factor, index) => (
                                        <span key={index} className="tag">{factor}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Recent Entries */}
                <h3 style={{ marginBottom: '16px' }}>📝 Lịch sử gần đây</h3>
                {entries.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {entries.slice(0, 10).map((entry) => (
                            <div key={entry.id} className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ fontSize: '32px' }}>{entry.mood_emoji}</div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 500 }}>
                                        {new Date(entry.created_at!).toLocaleDateString('vi-VN', {
                                            weekday: 'long',
                                            day: 'numeric',
                                            month: 'short',
                                        })}
                                    </div>
                                    {entry.note && (
                                        <div style={{ fontSize: '14px', color: 'var(--color-text-secondary)', marginTop: '4px' }}>
                                            {entry.note}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="card" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>
                        Chưa có dữ liệu mood. Bắt đầu ghi lại mood hàng ngày nhé!
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
