'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api, UserProfile } from '@/lib/api';
import { BottomNav } from '@/components';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const profile = await api.getProfile();
            setUser(profile);
        } catch {
            router.push('/auth/login');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        api.clearToken();
        router.push('/auth/login');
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
                {/* Profile Header */}
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--color-primary-light), var(--color-accent-light))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 16px',
                        fontSize: '48px',
                    }}>
                        {user?.avatar_emoji || '🌸'}
                    </div>
                    <h1 style={{ fontSize: '24px', marginBottom: '4px' }}>{user?.name || 'User'}</h1>
                    <p style={{ color: 'var(--color-text-secondary)' }}>{user?.email}</p>
                    {user?.is_premium && (
                        <span className="tag" style={{ marginTop: '8px' }}>👑 Premium</span>
                    )}
                </div>

                {/* Info Cards */}
                <div className="card" style={{ marginBottom: '16px' }}>
                    <h3 style={{ marginBottom: '16px' }}>📋 Thông tin</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--color-text-secondary)' }}>Trường</span>
                            <span style={{ fontWeight: 500 }}>{user?.school || 'Chưa cập nhật'}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--color-text-secondary)' }}>Năm học</span>
                            <span style={{ fontWeight: 500 }}>
                                {user?.year === 'graduate' ? 'Sau ĐH' : user?.year ? `Năm ${user.year}` : 'Chưa cập nhật'}
                            </span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--color-text-secondary)' }}>Thành viên từ</span>
                            <span style={{ fontWeight: 500 }}>
                                {user?.created_at
                                    ? new Date(user.created_at).toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })
                                    : 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Challenges & Goals */}
                {user?.challenges && user.challenges.length > 0 && (
                    <div className="card" style={{ marginBottom: '16px' }}>
                        <h3 style={{ marginBottom: '12px' }}>🎯 Thách thức của bạn</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {user.challenges.map((challenge, index) => (
                                <span key={index} className="tag secondary">{challenge}</span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Menu Items */}
                <div className="card" style={{ marginBottom: '16px' }}>
                    <button style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 0',
                        background: 'none',
                        border: 'none',
                        borderBottom: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        textAlign: 'left',
                    }}>
                        <span style={{ fontSize: '20px' }}>⚙️</span>
                        <span>Cài đặt</span>
                    </button>
                    <button style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 0',
                        background: 'none',
                        border: 'none',
                        borderBottom: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        textAlign: 'left',
                    }}>
                        <span style={{ fontSize: '20px' }}>🔔</span>
                        <span>Thông báo</span>
                    </button>
                    <button style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 0',
                        background: 'none',
                        border: 'none',
                        borderBottom: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        textAlign: 'left',
                    }}>
                        <span style={{ fontSize: '20px' }}>❓</span>
                        <span>Trợ giúp</span>
                    </button>
                    <button style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 0',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'left',
                    }}>
                        <span style={{ fontSize: '20px' }}>📜</span>
                        <span>Điều khoản & Chính sách</span>
                    </button>
                </div>

                {/* Logout */}
                <button
                    className="btn btn-outline"
                    style={{ width: '100%', color: 'var(--color-warning)' }}
                    onClick={handleLogout}
                >
                    Đăng xuất
                </button>

                {/* App Version */}
                <p style={{
                    textAlign: 'center',
                    marginTop: '24px',
                    color: 'var(--color-text-muted)',
                    fontSize: '13px',
                }}>
                    CampusCalm v1.0.0 MVP
                </p>
            </main>

            <BottomNav />
        </div>
    );
}
