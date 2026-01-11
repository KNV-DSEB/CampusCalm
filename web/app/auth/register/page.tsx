'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Mật khẩu không khớp');
            return;
        }

        if (password.length < 6) {
            setError('Mật khẩu phải có ít nhất 6 ký tự');
            return;
        }

        setLoading(true);

        try {
            await api.register(email, password, name);
            router.push('/onboarding');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            padding: '40px 20px',
            background: 'linear-gradient(180deg, #E3F2FD 0%, #FAFAFA 50%)',
        }}>
            <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                <div style={{ fontSize: '60px', marginBottom: '16px' }}>🌿</div>
                <h1 style={{ fontSize: '28px', marginBottom: '8px', color: '#1a1a1a', fontWeight: 600 }}>Bắt đầu hành trình</h1>
                <p style={{ color: '#525252', fontSize: '16px' }}>Tạo tài khoản CampusCalm</p>
            </div>

            <form onSubmit={handleSubmit} style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
                {error && (
                    <div style={{
                        background: '#FFEBEE',
                        color: '#C62828',
                        padding: '12px 16px',
                        borderRadius: 'var(--radius-md)',
                        marginBottom: '20px',
                    }}>
                        {error}
                    </div>
                )}

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#2a2a2a', fontSize: '15px' }}>Tên của bạn</label>
                    <input
                        type="text"
                        className="input"
                        placeholder="Nhập tên của bạn"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#2a2a2a', fontSize: '15px' }}>Email</label>
                    <input
                        type="email"
                        className="input"
                        placeholder="email@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#2a2a2a', fontSize: '15px' }}>Mật khẩu</label>
                    <input
                        type="password"
                        className="input"
                        placeholder="Ít nhất 6 ký tự"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: '#2a2a2a', fontSize: '15px' }}>Xác nhận mật khẩu</label>
                    <input
                        type="password"
                        className="input"
                        placeholder="Nhập lại mật khẩu"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', padding: '16px' }}
                    disabled={loading}
                >
                    {loading ? 'Đang tạo tài khoản...' : 'Đăng ký'}
                </button>

                <p style={{ textAlign: 'center', marginTop: '24px', color: '#525252', fontSize: '15px' }}>
                    Đã có tài khoản?{' '}
                    <Link href="/auth/login" style={{ color: '#4ECDC4', fontWeight: 600, textDecoration: 'none' }}>
                        Đăng nhập
                    </Link>
                </p>
            </form>
        </main>
    );
}
