'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, OnboardingData } from '@/lib/api';

const STEPS = [
    { id: 'welcome', title: 'Chào mừng bạn! 🌿' },
    { id: 'name', title: 'Mình gọi bạn là gì nhỉ?' },
    { id: 'school', title: 'Bạn học trường nào?' },
    { id: 'year', title: 'Bạn năm mấy rồi?' },
    { id: 'challenges', title: 'Bạn đang gặp thách thức gì?' },
    { id: 'goals', title: 'CampusCalm giúp gì cho bạn?' },
    { id: 'notification', title: 'Nhận thông báo?' },
    { id: 'ready', title: 'Sẵn sàng bắt đầu! 🎉' },
];

const CHALLENGES = [
    { id: 'study', label: '📚 Học tập', icon: '📚' },
    { id: 'deadline', label: '⏰ Deadline', icon: '⏰' },
    { id: 'exam', label: '📝 Thi cử', icon: '📝' },
    { id: 'career', label: '💼 Tìm việc', icon: '💼' },
    { id: 'relationship', label: '❤️ Quan hệ', icon: '❤️' },
    { id: 'family', label: '👨‍👩‍👧 Gia đình', icon: '👨‍👩‍👧' },
    { id: 'finance', label: '💰 Tài chính', icon: '💰' },
    { id: 'sleep', label: '😴 Giấc ngủ', icon: '😴' },
];

const GOALS = [
    { id: 'reduce_stress', label: 'Giảm stress' },
    { id: 'better_sleep', label: 'Ngủ ngon hơn' },
    { id: 'manage_emotions', label: 'Quản lý cảm xúc' },
    { id: 'build_habits', label: 'Xây dựng thói quen' },
    { id: 'talk_someone', label: 'Có người để tâm sự' },
    { id: 'improve_focus', label: 'Tập trung tốt hơn' },
];

const YEARS = [
    { id: '1', label: 'Năm 1' },
    { id: '2', label: 'Năm 2' },
    { id: '3', label: 'Năm 3' },
    { id: '4', label: 'Năm 4' },
    { id: 'graduate', label: 'Sau Đại học' },
];

export default function OnboardingPage() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(0);
    const [data, setData] = useState<OnboardingData>({
        name: '',
        school: '',
        year: '',
        challenges: [],
        goals: [],
    });
    const [loading, setLoading] = useState(false);

    const progress = ((currentStep + 1) / STEPS.length) * 100;

    const handleNext = () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleComplete = async () => {
        setLoading(true);
        try {
            await api.completeOnboarding(data);
            router.push('/dashboard');
        } catch (err) {
            console.error('Onboarding failed:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleArrayItem = (field: 'challenges' | 'goals', item: string) => {
        const current = data[field] || [];
        if (current.includes(item)) {
            setData({ ...data, [field]: current.filter((i) => i !== item) });
        } else {
            setData({ ...data, [field]: [...current, item] });
        }
    };

    const renderStep = () => {
        const step = STEPS[currentStep];

        switch (step.id) {
            case 'welcome':
                return (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '80px', marginBottom: '24px' }} className="animate-bounce">🌿</div>
                        <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#1a1a1a', fontWeight: 600 }}>Chào mừng đến với CampusCalm!</h2>
                        <p style={{ color: '#525252', lineHeight: 1.6, fontSize: '16px' }}>
                            Mình là Calm, người bạn đồng hành của bạn trong hành trình chăm sóc sức khỏe tinh thần.
                            <br /><br />
                            Hãy để mình hiểu thêm về bạn nhé! 💚
                        </p>
                    </div>
                );

            case 'name':
                return (
                    <div>
                        <input
                            type="text"
                            className="input"
                            placeholder="Tên của bạn"
                            value={data.name}
                            onChange={(e) => setData({ ...data, name: e.target.value })}
                            autoFocus
                            style={{ fontSize: '20px', textAlign: 'center' }}
                        />
                    </div>
                );

            case 'school':
                return (
                    <div>
                        <input
                            type="text"
                            className="input"
                            placeholder="Tên trường của bạn"
                            value={data.school}
                            onChange={(e) => setData({ ...data, school: e.target.value })}
                            autoFocus
                        />
                    </div>
                );

            case 'year':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {YEARS.map((year) => (
                            <button
                                key={year.id}
                                className={`btn ${data.year === year.id ? 'btn-primary' : 'btn-outline'}`}
                                onClick={() => setData({ ...data, year: year.id })}
                            >
                                {year.label}
                            </button>
                        ))}
                    </div>
                );

            case 'challenges':
                return (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
                        {CHALLENGES.map((challenge) => (
                            <button
                                key={challenge.id}
                                className={`btn ${(data.challenges || []).includes(challenge.id) ? 'btn-primary' : 'btn-outline'}`}
                                onClick={() => toggleArrayItem('challenges', challenge.id)}
                                style={{ padding: '16px 12px' }}
                            >
                                {challenge.label}
                            </button>
                        ))}
                    </div>
                );

            case 'goals':
                return (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {GOALS.map((goal) => (
                            <button
                                key={goal.id}
                                className={`btn ${(data.goals || []).includes(goal.id) ? 'btn-primary' : 'btn-outline'}`}
                                onClick={() => toggleArrayItem('goals', goal.id)}
                            >
                                {goal.label}
                            </button>
                        ))}
                    </div>
                );

            case 'notification':
                return (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '60px', marginBottom: '24px' }}>🔔</div>
                        <p style={{ color: '#525252', marginBottom: '24px', fontSize: '16px' }}>
                            Cho phép thông báo để nhận nhắc nhở check-in hàng ngày và các gợi ý từ Calm.
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={handleNext}>
                                Để sau
                            </button>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleNext}>
                                Cho phép
                            </button>
                        </div>
                    </div>
                );

            case 'ready':
                return (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '80px', marginBottom: '24px' }}>🎉</div>
                        <h2 style={{ fontSize: '24px', marginBottom: '16px', color: '#1a1a1a', fontWeight: 600 }}>
                            Tuyệt vời, {data.name || 'bạn'}!
                        </h2>
                        <p style={{ color: '#525252', lineHeight: 1.6, fontSize: '16px' }}>
                            Mọi thứ đã sẵn sàng. Hãy bắt đầu hành trình chăm sóc sức khỏe tinh thần của bạn nào!
                        </p>
                    </div>
                );

            default:
                return null;
        }
    };

    return (
        <main style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            padding: '20px',
            background: 'var(--color-bg)',
        }}>
            {/* Progress bar */}
            <div className="progress-bar" style={{ marginBottom: '40px' }}>
                <div className="progress" style={{ width: `${progress}%` }} />
            </div>

            {/* Step content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h1 style={{ textAlign: 'center', marginBottom: '32px', fontSize: '22px', color: '#1a1a1a', fontWeight: 600 }}>
                    {STEPS[currentStep].title}
                </h1>

                <div className="animate-fade-in" style={{ maxWidth: '400px', margin: '0 auto', width: '100%' }}>
                    {renderStep()}
                </div>
            </div>

            {/* Navigation */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '40px' }}>
                {currentStep > 0 && currentStep < STEPS.length - 1 && (
                    <button className="btn btn-outline" onClick={handleBack} style={{ flex: 1 }}>
                        Quay lại
                    </button>
                )}

                {currentStep < STEPS.length - 2 && (
                    <button className="btn btn-primary" onClick={handleNext} style={{ flex: 1 }}>
                        Tiếp tục
                    </button>
                )}

                {currentStep === STEPS.length - 1 && (
                    <button
                        className="btn btn-primary"
                        onClick={handleComplete}
                        style={{ flex: 1 }}
                        disabled={loading}
                    >
                        {loading ? 'Đang xử lý...' : 'Bắt đầu ngay! ✨'}
                    </button>
                )}
            </div>

            {/* Skip button */}
            {currentStep > 0 && currentStep < STEPS.length - 1 && (
                <button
                    style={{
                        marginTop: '16px',
                        background: 'none',
                        border: 'none',
                        color: '#757575',
                        cursor: 'pointer',
                        fontSize: '15px',
                    }}
                    onClick={handleNext}
                >
                    Bỏ qua
                </button>
            )}
        </main>
    );
}
