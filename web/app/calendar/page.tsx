'use client';

import { useState, useEffect } from 'react';
import { api, Deadline, UpcomingDeadlines } from '@/lib/api';
import { BottomNav } from '@/components';

export default function CalendarPage() {
    const [upcoming, setUpcoming] = useState<UpcomingDeadlines | null>(null);
    const [deadlines, setDeadlines] = useState<Deadline[]>([]);
    const [showAddDeadline, setShowAddDeadline] = useState(false);
    const [newDeadline, setNewDeadline] = useState({
        title: '',
        description: '',
        category: 'assignment',
        due_date: '',
        priority: 'medium',
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [upcomingData, deadlinesData] = await Promise.all([
                api.getUpcomingDeadlines(),
                api.getDeadlines(30),
            ]);
            setUpcoming(upcomingData);
            setDeadlines(deadlinesData);
        } catch (err) {
            console.error('Failed to load calendar:', err);
            setError('Không thể tải dữ liệu. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDeadline = async () => {
        if (!newDeadline.title.trim()) {
            setError('Vui lòng nhập tên deadline');
            return;
        }
        if (!newDeadline.due_date) {
            setError('Vui lòng chọn thời gian deadline');
            return;
        }

        setSaving(true);
        setError('');

        try {
            await api.createDeadline({
                title: newDeadline.title.trim(),
                description: newDeadline.description.trim() || undefined,
                category: newDeadline.category,
                due_date: newDeadline.due_date,
                priority: newDeadline.priority,
            });

            // Reset form
            setNewDeadline({
                title: '',
                description: '',
                category: 'assignment',
                due_date: '',
                priority: 'medium',
            });
            setShowAddDeadline(false);

            // Show success message
            const successMsg = document.createElement('div');
            successMsg.textContent = '✅ Đã thêm deadline thành công!';
            successMsg.style.cssText = `
                position: fixed;
                top: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #4ECDC4;
                color: white;
                padding: 12px 24px;
                border-radius: 8px;
                font-weight: 600;
                z-index: 1000;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            `;
            document.body.appendChild(successMsg);
            setTimeout(() => successMsg.remove(), 3000);

            // Reload data
            await loadData();
        } catch (err: any) {
            console.error('Failed to create deadline:', err);
            setError(err.message || 'Không thể thêm deadline. Vui lòng thử lại.');
        } finally {
            setSaving(false);
        }
    };

    const handleComplete = async (id: number) => {
        try {
            await api.completeDeadline(id);
            await loadData();
        } catch (err) {
            console.error('Failed to complete deadline:', err);
            setError('Không thể hoàn thành deadline');
        }
    };

    const getCategoryIcon = (category: string) => {
        const icons: Record<string, string> = {
            assignment: '📝',
            exam: '📚',
            project: '💻',
            other: '📌',
        };
        return icons[category] || '📌';
    };

    const getCategoryName = (category: string) => {
        const names: Record<string, string> = {
            assignment: 'Bài tập',
            exam: 'Thi',
            project: 'Dự án',
            other: 'Khác',
        };
        return names[category] || 'Khác';
    };

    const getPriorityColor = (priority: string) => {
        const colors: Record<string, string> = {
            high: '#FF7675',
            medium: '#6C9BCF',
            low: '#9E9E9E',
        };
        return colors[priority] || colors.medium;
    };

    const getPriorityLabel = (priority: string) => {
        const labels: Record<string, string> = {
            high: 'Cao',
            medium: 'Trung bình',
            low: 'Thấp',
        };
        return labels[priority] || 'Trung bình';
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="page-container">
            <main style={{ padding: '20px', paddingTop: '40px', paddingBottom: '100px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                    <div>
                        <h1 style={{ color: '#FFFFFF', marginBottom: '4px' }}>📅 Quản lý Deadline</h1>
                        <p style={{ color: '#9E9E9E', fontSize: '14px' }}>Theo dõi và hoàn thành đúng hạn</p>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => {
                            setShowAddDeadline(true);
                            setError('');
                        }}
                        style={{ fontSize: '18px', fontWeight: 700 }}
                    >
                        + Thêm
                    </button>
                </div>

                {/* Error message */}
                {error && (
                    <div className="card animate-fade-in" style={{
                        marginBottom: '20px',
                        background: 'rgba(255, 118, 117, 0.1)',
                        border: '1px solid rgba(255, 118, 117, 0.3)',
                    }}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <span style={{ fontSize: '24px' }}>⚠️</span>
                            <div style={{ flex: 1, color: '#FF7675' }}>{error}</div>
                            <button
                                onClick={() => setError('')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#FF7675',
                                    cursor: 'pointer',
                                    fontSize: '20px',
                                    padding: '4px',
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* Stress Alert */}
                {upcoming && upcoming.stress_level !== 'normal' && (
                    <div
                        className="card animate-fade-in"
                        style={{
                            marginBottom: '20px',
                            background: upcoming.stress_level === 'high'
                                ? 'linear-gradient(135deg, rgba(255, 118, 117, 0.2), rgba(255, 118, 117, 0.1))'
                                : 'linear-gradient(135deg, rgba(255, 193, 7, 0.2), rgba(255, 193, 7, 0.1))',
                            border: `1px solid ${upcoming.stress_level === 'high' ? 'rgba(255, 118, 117, 0.3)' : 'rgba(255, 193, 7, 0.3)'}`,
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                            <span style={{ fontSize: '32px' }}>
                                {upcoming.stress_level === 'high' ? '⚠️' : '💡'}
                            </span>
                            <div>
                                <div style={{ fontWeight: 600, color: '#FFFFFF', fontSize: '16px' }}>
                                    {upcoming.stress_level === 'high' ? 'Tuần cao điểm!' : 'Có deadline sắp tới'}
                                </div>
                                <div style={{ fontSize: '14px', color: '#D0D0D0' }}>
                                    {upcoming.count} deadline trong 7 ngày tới
                                </div>
                            </div>
                        </div>
                        {upcoming.suggestions.map((suggestion, index) => (
                            <p key={index} style={{ fontSize: '14px', marginBottom: '4px', color: '#D0D0D0' }}>
                                {suggestion}
                            </p>
                        ))}
                    </div>
                )}

                {/* Add Deadline Form */}
                {showAddDeadline && (
                    <div className="card animate-fade-in" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ color: '#FFFFFF', fontSize: '18px', fontWeight: 600 }}>➕ Thêm deadline mới</h3>
                            <button
                                onClick={() => {
                                    setShowAddDeadline(false);
                                    setError('');
                                }}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#9E9E9E',
                                    cursor: 'pointer',
                                    fontSize: '24px',
                                    padding: '0',
                                    lineHeight: 1,
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Title */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#D0D0D0', fontSize: '14px', fontWeight: 500 }}>
                                    Tên deadline *
                                </label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="VD: Nộp bài tập Toán"
                                    value={newDeadline.title}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, title: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#D0D0D0', fontSize: '14px', fontWeight: 500 }}>
                                    Mô tả (tùy chọn)
                                </label>
                                <textarea
                                    className="input"
                                    placeholder="Thêm ghi chú về deadline này..."
                                    value={newDeadline.description}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, description: e.target.value })}
                                    style={{ width: '100%', minHeight: '80px', resize: 'vertical', fontFamily: 'inherit' }}
                                />
                            </div>

                            {/* Date and Time */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#D0D0D0', fontSize: '14px', fontWeight: 500 }}>
                                    Thời gian deadline *
                                </label>
                                <input
                                    type="datetime-local"
                                    className="input"
                                    value={newDeadline.due_date}
                                    onChange={(e) => setNewDeadline({ ...newDeadline, due_date: e.target.value })}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            {/* Category */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#D0D0D0', fontSize: '14px', fontWeight: 500 }}>
                                    Loại
                                </label>
                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                    {['assignment', 'exam', 'project', 'other'].map((cat) => (
                                        <button
                                            key={cat}
                                            className={`tag ${newDeadline.category === cat ? '' : 'secondary'}`}
                                            onClick={() => setNewDeadline({ ...newDeadline, category: cat })}
                                            style={{
                                                cursor: 'pointer',
                                                border: 'none',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                fontSize: '14px',
                                            }}
                                        >
                                            {getCategoryIcon(cat)} {getCategoryName(cat)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Priority */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '8px', color: '#D0D0D0', fontSize: '14px', fontWeight: 500 }}>
                                    Độ ưu tiên
                                </label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    {['high', 'medium', 'low'].map((priority) => (
                                        <button
                                            key={priority}
                                            onClick={() => setNewDeadline({ ...newDeadline, priority })}
                                            style={{
                                                flex: 1,
                                                padding: '12px',
                                                borderRadius: 'var(--radius-md)',
                                                border: newDeadline.priority === priority
                                                    ? `2px solid ${getPriorityColor(priority)}`
                                                    : '2px solid var(--color-border)',
                                                background: newDeadline.priority === priority
                                                    ? `${getPriorityColor(priority)}22`
                                                    : 'transparent',
                                                color: newDeadline.priority === priority
                                                    ? getPriorityColor(priority)
                                                    : '#9E9E9E',
                                                cursor: 'pointer',
                                                fontSize: '14px',
                                                fontWeight: 600,
                                                transition: 'all 0.2s ease',
                                            }}
                                        >
                                            {getPriorityLabel(priority)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Action buttons */}
                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <button
                                    className="btn"
                                    style={{
                                        flex: 1,
                                        background: 'var(--color-bg)',
                                        color: 'var(--color-text-secondary)',
                                    }}
                                    onClick={() => {
                                        setShowAddDeadline(false);
                                        setError('');
                                    }}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>
                                <button
                                    className="btn btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={handleCreateDeadline}
                                    disabled={!newDeadline.title.trim() || !newDeadline.due_date || saving}
                                >
                                    {saving ? 'Đang lưu...' : '✓ Lưu deadline'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Upcoming Deadlines */}
                <h3 style={{ marginBottom: '16px', color: '#FFFFFF', fontSize: '18px', fontWeight: 600 }}>📌 Deadline sắp tới</h3>
                {deadlines.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {deadlines.map((deadline) => {
                            const dueDate = new Date(deadline.due_date);
                            const now = new Date();
                            const daysUntil = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                            const isPastDue = daysUntil < 0;

                            return (
                                <div
                                    key={deadline.id}
                                    className="card"
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '16px',
                                        opacity: deadline.is_completed ? 0.5 : 1,
                                        background: 'var(--color-bg-card)',
                                        borderLeft: `4px solid ${deadline.is_completed ? 'var(--color-success)' : getPriorityColor(deadline.priority)}`,
                                    }}
                                >
                                    <button
                                        style={{
                                            width: '28px',
                                            height: '28px',
                                            borderRadius: '50%',
                                            border: `2px solid ${deadline.is_completed ? 'var(--color-success)' : getPriorityColor(deadline.priority)}`,
                                            background: deadline.is_completed ? 'var(--color-success)' : 'transparent',
                                            cursor: deadline.is_completed ? 'default' : 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white',
                                            fontSize: '16px',
                                            flexShrink: 0,
                                            marginTop: '2px',
                                            transition: 'all 0.2s ease',
                                        }}
                                        onClick={() => !deadline.is_completed && handleComplete(deadline.id)}
                                    >
                                        {deadline.is_completed && '✓'}
                                    </button>

                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '8px',
                                            marginBottom: '8px',
                                        }}>
                                            <div style={{ fontSize: '24px', flexShrink: 0 }}>
                                                {getCategoryIcon(deadline.category)}
                                            </div>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{
                                                    fontWeight: 600,
                                                    fontSize: '16px',
                                                    color: '#FFFFFF',
                                                    textDecoration: deadline.is_completed ? 'line-through' : 'none',
                                                    marginBottom: '4px',
                                                    wordWrap: 'break-word',
                                                }}>
                                                    {deadline.title}
                                                </div>
                                                {deadline.description && (
                                                    <p style={{
                                                        fontSize: '14px',
                                                        color: '#9E9E9E',
                                                        marginBottom: '8px',
                                                        lineHeight: 1.4,
                                                    }}>
                                                        {deadline.description}
                                                    </p>
                                                )}
                                                <div style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '8px',
                                                    flexWrap: 'wrap',
                                                }}>
                                                    <span style={{ fontSize: '13px', color: '#D0D0D0' }}>
                                                        🗓️ {dueDate.toLocaleDateString('vi-VN', {
                                                            weekday: 'short',
                                                            day: 'numeric',
                                                            month: 'short',
                                                            year: 'numeric'
                                                        })}
                                                    </span>
                                                    <span style={{ fontSize: '13px', color: '#D0D0D0' }}>
                                                        🕐 {dueDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {!deadline.is_completed && (
                                            <div style={{
                                                display: 'inline-block',
                                                padding: '6px 12px',
                                                borderRadius: 'var(--radius-full)',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                                background: isPastDue ? 'rgba(255, 118, 117, 0.2)' :
                                                           daysUntil <= 1 ? 'rgba(255, 193, 7, 0.2)' :
                                                           daysUntil <= 3 ? 'rgba(255, 193, 7, 0.1)' :
                                                           'rgba(78, 205, 196, 0.1)',
                                                color: isPastDue ? '#FF7675' :
                                                       daysUntil <= 1 ? '#FFC107' :
                                                       daysUntil <= 3 ? '#FFD54F' :
                                                       '#4ECDC4',
                                                border: `1px solid ${isPastDue ? 'rgba(255, 118, 117, 0.3)' :
                                                        daysUntil <= 1 ? 'rgba(255, 193, 7, 0.3)' :
                                                        daysUntil <= 3 ? 'rgba(255, 193, 7, 0.2)' :
                                                        'rgba(78, 205, 196, 0.2)'}`,
                                            }}>
                                                {isPastDue ? '🔴 Quá hạn' :
                                                 daysUntil === 0 ? '🔥 Hôm nay' :
                                                 daysUntil === 1 ? '⚡ Ngày mai' :
                                                 `📅 Còn ${daysUntil} ngày`}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="card" style={{
                        textAlign: 'center',
                        padding: '60px 20px',
                        background: 'var(--color-bg-card)',
                    }}>
                        <div style={{ fontSize: '64px', marginBottom: '16px' }}>📅</div>
                        <p style={{ color: '#D0D0D0', marginBottom: '8px', fontSize: '16px' }}>
                            Chưa có deadline nào
                        </p>
                        <p style={{ color: '#9E9E9E', fontSize: '14px', marginBottom: '20px' }}>
                            Thêm deadline để quản lý lịch học hiệu quả hơn
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() => {
                                setShowAddDeadline(true);
                                setError('');
                            }}
                        >
                            ➕ Thêm deadline đầu tiên
                        </button>
                    </div>
                )}

                {/* Helpful tip */}
                {deadlines.length > 0 && (
                    <div className="card" style={{
                        marginTop: '24px',
                        background: 'rgba(78, 205, 196, 0.1)',
                        border: '1px solid rgba(78, 205, 196, 0.3)',
                    }}>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <div style={{ fontSize: '24px' }}>💡</div>
                            <div>
                                <div style={{ color: '#FFFFFF', fontWeight: 600, marginBottom: '4px', fontSize: '15px' }}>
                                    Mẹo quản lý deadline hiệu quả
                                </div>
                                <p style={{ color: '#D0D0D0', fontSize: '14px', lineHeight: 1.5, margin: 0 }}>
                                    Hãy chia nhỏ deadline lớn thành các task nhỏ hơn. Đặt deadline cho từng task để
                                    theo dõi tiến độ tốt hơn và tránh stress phút chót!
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            <BottomNav />
        </div>
    );
}
