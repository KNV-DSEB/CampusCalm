'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api, Content } from '@/lib/api';

const categoryColors: Record<string, string> = {
    breathing: 'linear-gradient(135deg, #B3E5FC, #81D4FA)',
    meditation: 'linear-gradient(135deg, #C5CAE9, #9FA8DA)',
    grounding: 'linear-gradient(135deg, #C8E6C9, #A5D6A7)',
    journaling: 'linear-gradient(135deg, #FFE0B2, #FFCC80)',
    cbt: 'linear-gradient(135deg, #D1C4E9, #B39DDB)',
    sleep: 'linear-gradient(135deg, #B39DDB, #9575CD)',
    focus: 'linear-gradient(135deg, #FFCCBC, #FFAB91)',
};

const categoryIcons: Record<string, string> = {
    breathing: '🌬️',
    meditation: '🧘',
    grounding: '🌿',
    journaling: '📝',
    cbt: '🧠',
    sleep: '🌙',
    focus: '🎯',
};

export default function ContentDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [content, setContent] = useState<Content | null>(null);
    const [loading, setLoading] = useState(true);
    const [started, setStarted] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [currentCycle, setCurrentCycle] = useState(1);
    const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale' | null>(null);
    const [timer, setTimer] = useState(0);

    useEffect(() => {
        loadContent();
    }, [params.id]);

    const loadContent = async () => {
        try {
            const data = await api.getContentDetail(Number(params.id));
            setContent(data);
        } catch (err) {
            console.error('Failed to load content:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleStart = () => {
        setStarted(true);
        if (content?.content_type === 'interactive' && content.category === 'breathing') {
            startBreathingExercise();
        }
    };

    const startBreathingExercise = () => {
        if (!content?.content_data?.steps) return;

        const steps = content.content_data.steps;
        let stepIndex = 0;
        let cycle = 1;

        const runCycle = () => {
            if (cycle > (content.content_data?.cycles || 4)) {
                setStarted(false);
                setBreathPhase(null);
                alert('Hoàn thành! Bạn cảm thấy thế nào? 🌿');
                return;
            }

            setCurrentCycle(cycle);

            const runStep = () => {
                if (stepIndex >= steps.length) {
                    stepIndex = 0;
                    cycle++;
                    setTimeout(runCycle, 1000);
                    return;
                }

                const step = steps[stepIndex];
                setCurrentStep(stepIndex);
                setBreathPhase(step.phase);
                setTimer(step.duration);

                let timeLeft = step.duration;
                const interval = setInterval(() => {
                    timeLeft--;
                    setTimer(timeLeft);

                    if (timeLeft <= 0) {
                        clearInterval(interval);
                        stepIndex++;
                        runStep();
                    }
                }, 1000);
            };

            runStep();
        };

        runCycle();
    };

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--color-bg)' }}>
                <div className="spinner" />
            </div>
        );
    }

    if (!content) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'var(--color-bg)' }}>
                <div style={{ fontSize: '64px', marginBottom: '16px' }}>😕</div>
                <p style={{ color: 'var(--color-text-secondary)', marginBottom: '24px' }}>Không tìm thấy nội dung</p>
                <button className="btn btn-primary" onClick={() => router.push('/content')}>
                    Quay lại
                </button>
            </div>
        );
    }

    const gradient = categoryColors[content.category] || categoryColors.breathing;
    const icon = categoryIcons[content.category] || '✨';

    return (
        <div style={{ minHeight: '100vh', background: 'var(--color-bg)', paddingBottom: '40px' }}>
            {/* Header with gradient */}
            <div style={{
                background: gradient,
                padding: '60px 20px 40px',
                position: 'relative',
            }}>
                <button
                    onClick={() => router.push('/content')}
                    style={{
                        position: 'absolute',
                        top: '20px',
                        left: '20px',
                        background: 'rgba(255, 255, 255, 0.3)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        fontSize: '20px',
                    }}
                >
                    ←
                </button>

                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '64px', marginBottom: '16px' }}>{icon}</div>
                    <h1 style={{ fontSize: '28px', color: '#1B1F3B', marginBottom: '8px', fontWeight: 700 }}>
                        {content.title}
                    </h1>
                    <p style={{ color: '#424242', fontSize: '16px', maxWidth: '400px', margin: '0 auto' }}>
                        {content.description}
                    </p>
                    {content.duration_minutes && (
                        <div style={{
                            marginTop: '16px',
                            display: 'inline-block',
                            padding: '8px 16px',
                            background: 'rgba(255, 255, 255, 0.4)',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '14px',
                            color: '#1B1F3B',
                            fontWeight: 600,
                        }}>
                            ⏱️ {content.duration_minutes} phút
                        </div>
                    )}
                </div>
            </div>

            <main style={{ padding: '20px' }}>
                {/* Breathing Exercise Interactive */}
                {content.content_type === 'interactive' && content.category === 'breathing' && (
                    <div>
                        {!started ? (
                            <>
                                <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                                    <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>📖 Hướng dẫn</h3>
                                    <div style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px' }}>
                                        <p style={{ marginBottom: '12px' }}>
                                            Bài tập thở này sẽ giúp bạn thư giãn và giảm căng thẳng chỉ trong vài phút.
                                        </p>
                                        <ol style={{ paddingLeft: '20px', margin: '0' }}>
                                            <li style={{ marginBottom: '8px' }}>Tìm một nơi yên tĩnh, ngồi hoặc nằm thoải mái</li>
                                            <li style={{ marginBottom: '8px' }}>Nhắm mắt lại và thư giãn các cơ</li>
                                            <li style={{ marginBottom: '8px' }}>Theo dõi hướng dẫn trên màn hình</li>
                                            <li style={{ marginBottom: '8px' }}>Thực hiện {content.content_data?.cycles || 4} chu kỳ thở</li>
                                        </ol>
                                    </div>
                                </div>

                                <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                                    <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>🧘 Các bước thở</h3>
                                    <div style={{ color: '#D0D0D0' }}>
                                        {content.content_data?.steps?.map((step: any, idx: number) => (
                                            <div key={idx} style={{
                                                padding: '12px',
                                                background: 'rgba(255, 255, 255, 0.05)',
                                                borderRadius: 'var(--radius-md)',
                                                marginBottom: '8px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                            }}>
                                                <div style={{
                                                    background: gradient,
                                                    borderRadius: '50%',
                                                    width: '40px',
                                                    height: '40px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 700,
                                                    color: '#1B1F3B',
                                                    fontSize: '16px',
                                                }}>
                                                    {step.duration}s
                                                </div>
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ color: '#FFFFFF', fontWeight: 600, marginBottom: '2px' }}>
                                                        {step.text}
                                                    </div>
                                                    <div style={{ fontSize: '13px', color: '#9E9E9E' }}>
                                                        {step.phase === 'inhale' ? 'Hít thở qua mũi' :
                                                         step.phase === 'hold' ? 'Giữ nhẹ nhàng' :
                                                         'Thở ra từ từ qua miệng'}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    className="btn btn-primary"
                                    onClick={handleStart}
                                    style={{ width: '100%', fontSize: '16px', padding: '16px' }}
                                >
                                    Bắt đầu 🌿
                                </button>
                            </>
                        ) : (
                            <div style={{
                                minHeight: '400px',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '40px 20px',
                            }}>
                                <div style={{
                                    fontSize: '14px',
                                    color: '#9E9E9E',
                                    marginBottom: '24px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '1px',
                                }}>
                                    Chu kỳ {currentCycle} / {content.content_data?.cycles || 4}
                                </div>

                                <div style={{
                                    width: '200px',
                                    height: '200px',
                                    borderRadius: '50%',
                                    background: gradient,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '32px',
                                    animation: breathPhase === 'inhale' ? 'breatheIn 4s ease-in-out' :
                                               breathPhase === 'exhale' ? 'breatheOut 8s ease-in-out' : 'none',
                                    transform: breathPhase === 'inhale' ? 'scale(1.2)' :
                                              breathPhase === 'exhale' ? 'scale(0.8)' : 'scale(1)',
                                    transition: 'transform 1s ease-in-out',
                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
                                }}>
                                    <div style={{
                                        fontSize: '64px',
                                        color: '#1B1F3B',
                                        fontWeight: 700,
                                    }}>
                                        {timer}
                                    </div>
                                </div>

                                <div style={{
                                    fontSize: '24px',
                                    color: '#FFFFFF',
                                    fontWeight: 600,
                                    marginBottom: '8px',
                                    textAlign: 'center',
                                }}>
                                    {content.content_data?.steps?.[currentStep]?.text || ''}
                                </div>

                                <div style={{
                                    fontSize: '15px',
                                    color: '#9E9E9E',
                                    textAlign: 'center',
                                }}>
                                    {breathPhase === 'inhale' ? 'Hít thở qua mũi, tập trung vào hơi thở' :
                                     breathPhase === 'hold' ? 'Giữ nhẹ nhàng, đừng căng thẳng' :
                                     breathPhase === 'exhale' ? 'Thở ra từ từ, buông bỏ căng thẳng' :
                                     'Chuẩn bị...'}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Grounding Exercise */}
                {content.content_type === 'interactive' && content.category === 'grounding' && (
                    <div>
                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>🌿 Về kỹ thuật này</h3>
                            <p style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px' }}>
                                Kỹ thuật 5-4-3-2-1 giúp bạn quay về với hiện tại khi cảm thấy lo âu hay hoảng loạn.
                                Bằng cách tập trung vào các giác quan, bạn sẽ đưa tâm trí ra khỏi những suy nghĩ tiêu cực.
                            </p>
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>📝 Các bước thực hiện</h3>
                            {content.content_data?.steps?.map((step: any, idx: number) => (
                                <div key={idx} style={{
                                    padding: '16px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '12px',
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                        <div style={{
                                            background: gradient,
                                            borderRadius: '50%',
                                            width: '36px',
                                            height: '36px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            fontWeight: 700,
                                            color: '#1B1F3B',
                                            fontSize: '18px',
                                        }}>
                                            {step.count}
                                        </div>
                                        <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '16px' }}>
                                            {step.prompt}
                                        </div>
                                    </div>
                                    <p style={{ color: '#9E9E9E', fontSize: '14px', marginLeft: '48px', lineHeight: 1.5 }}>
                                        {step.sense === 'see' ? 'Nhìn xung quanh và chỉ ra 5 thứ bạn có thể thấy. Ví dụ: bức tường, cái bàn, cây cối...' :
                                         step.sense === 'touch' ? 'Chạm vào 4 thứ gần bạn. Cảm nhận kết cấu, nhiệt độ của chúng.' :
                                         step.sense === 'hear' ? 'Lắng nghe và xác định 3 âm thanh. Có thể là tiếng chim hót, xe cộ, gió...' :
                                         step.sense === 'smell' ? 'Ngửi và nhận biết 2 mùi hương xung quanh bạn.' :
                                         'Nếm một thứ gì đó - có thể là kẹo, nước, hoặc chỉ là vị trong miệng.'}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'rgba(139, 195, 74, 0.1)', border: '1px solid rgba(139, 195, 74, 0.3)' }}>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ fontSize: '24px' }}>💡</div>
                                <div>
                                    <div style={{ color: '#FFFFFF', fontWeight: 600, marginBottom: '4px' }}>Mẹo nhỏ</div>
                                    <p style={{ color: '#D0D0D0', fontSize: '14px', lineHeight: 1.5, margin: 0 }}>
                                        Làm từ từ, không cần vội. Hãy thực sự chú ý đến từng chi tiết.
                                        Bạn có thể lặp lại bài tập này bất cứ khi nào cảm thấy cần thiết.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Journaling */}
                {content.category === 'journaling' && (
                    <div>
                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>✍️ Về Journaling</h3>
                            <p style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px' }}>
                                Viết nhật ký biết ơn giúp bạn tập trung vào những điều tích cực trong cuộc sống,
                                cải thiện tâm trạng và tăng cường sự hài lòng. Chỉ cần 10 phút mỗi ngày thôi!
                            </p>
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>💭 Câu hỏi gợi ý</h3>
                            {content.content_data?.prompts?.map((prompt: string, idx: number) => (
                                <div key={idx} style={{
                                    padding: '16px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '12px',
                                    borderLeft: `4px solid ${gradient}`,
                                }}>
                                    <div style={{ color: '#FFFFFF', fontSize: '15px', fontWeight: 500 }}>
                                        {idx + 1}. {prompt}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'rgba(33, 150, 243, 0.1)', border: '1px solid rgba(33, 150, 243, 0.3)' }}>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ fontSize: '24px' }}>📔</div>
                                <div>
                                    <div style={{ color: '#FFFFFF', fontWeight: 600, marginBottom: '4px' }}>Ghi chú của bạn</div>
                                    <p style={{ color: '#D0D0D0', fontSize: '14px', lineHeight: 1.5, margin: 0 }}>
                                        Bạn có thể viết vào sổ tay, ghi chú điện thoại, hoặc sử dụng tab Mood
                                        để lưu lại những suy nghĩ của mình.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* CBT Exercise */}
                {content.category === 'cbt' && (
                    <div>
                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>🧠 Về CBT</h3>
                            <p style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px', marginBottom: '12px' }}>
                                Liệu pháp nhận thức hành vi (CBT) giúp bạn nhận ra và thay đổi những suy nghĩ tiêu cực
                                không chính xác. Đây là kỹ thuật được chứng minh hiệu quả cho lo âu và trầm cảm.
                            </p>
                            <p style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px' }}>
                                Hãy trả lời từng câu hỏi một cách trung thực. Không có câu trả lời đúng hay sai.
                            </p>
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>📋 Các bước</h3>
                            {content.content_data?.steps?.map((step: any, idx: number) => (
                                <div key={idx} style={{
                                    padding: '16px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '12px',
                                }}>
                                    <div style={{
                                        color: gradient,
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        letterSpacing: '1px',
                                        marginBottom: '8px',
                                    }}>
                                        Bước {idx + 1}
                                    </div>
                                    <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '16px', marginBottom: '8px' }}>
                                        {step.title}
                                    </div>
                                    <p style={{ color: '#9E9E9E', fontSize: '14px', margin: 0, lineHeight: 1.5 }}>
                                        {step.prompt}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'rgba(156, 39, 176, 0.1)', border: '1px solid rgba(156, 39, 176, 0.3)' }}>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <div style={{ fontSize: '24px' }}>💡</div>
                                <div>
                                    <div style={{ color: '#FFFFFF', fontWeight: 600, marginBottom: '4px' }}>Lời khuyên</div>
                                    <p style={{ color: '#D0D0D0', fontSize: '14px', lineHeight: 1.5, margin: 0 }}>
                                        Thực hành thường xuyên sẽ giúp bạn dễ dàng nhận ra và thay đổi những
                                        pattern suy nghĩ tiêu cực. Hãy kiên nhẫn với bản thân!
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Meditation & Audio Content */}
                {(content.category === 'meditation' || content.category === 'sleep' || content.category === 'focus') && (
                    <div>
                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>
                                {content.category === 'meditation' ? '🧘 Về thiền' :
                                 content.category === 'sleep' ? '🌙 Về giấc ngủ' :
                                 '🎯 Về tập trung'}
                            </h3>
                            <p style={{ color: '#D0D0D0', lineHeight: 1.6, fontSize: '15px' }}>
                                {content.category === 'meditation' ?
                                    'Thiền chánh niệm giúp bạn tập trung vào hiện tại, giảm stress và tăng cường sự tỉnh thức. Chỉ cần vài phút mỗi ngày cũng mang lại hiệu quả đáng kể.' :
                                 content.category === 'sleep' ?
                                    'Thiền giấc ngủ giúp bạn thư giãn sâu và dễ dàng chìm vào giấc ngủ hơn. Hãy nằm thoải mái và để âm thanh dẫn dắt bạn.' :
                                    'Âm thanh tự nhiên giúp bạn tập trung tốt hơn khi học tập hoặc làm việc. Chặn các tạp âm xung quanh và tạo không gian yên tĩnh.'}
                            </p>
                        </div>

                        <div className="card" style={{ marginBottom: '20px', background: 'var(--color-bg-card)' }}>
                            <h3 style={{ color: '#FFFFFF', marginBottom: '16px', fontSize: '18px' }}>📖 Hướng dẫn</h3>
                            <ol style={{ paddingLeft: '20px', color: '#D0D0D0', lineHeight: 1.8, fontSize: '15px' }}>
                                {content.category === 'meditation' && (
                                    <>
                                        <li>Tìm một nơi yên tĩnh, ngồi thoải mái với lưng thẳng</li>
                                        <li>Đeo tai nghe để trải nghiệm tốt nhất</li>
                                        <li>Nhắm mắt lại và thư giãn toàn bộ cơ thể</li>
                                        <li>Tập trung vào giọng nói hướng dẫn</li>
                                        <li>Nếu tâm trí lang thang, nhẹ nhàng đưa về với hơi thở</li>
                                    </>
                                )}
                                {content.category === 'sleep' && (
                                    <>
                                        <li>Nằm trên giường trong tư thế thoải mái</li>
                                        <li>Điều chỉnh âm lượng vừa đủ nghe rõ</li>
                                        <li>Nhắm mắt và thả lỏng toàn bộ cơ thể</li>
                                        <li>Theo dõi hướng dẫn và để cơ thể thư giãn dần</li>
                                        <li>Đừng lo nếu bạn ngủ quên giữa chừng - đó là mục đích!</li>
                                    </>
                                )}
                                {content.category === 'focus' && (
                                    <>
                                        <li>Điều chỉnh âm lượng vừa phải, không quá to</li>
                                        <li>Để âm thanh chạy liên tục trong nền</li>
                                        <li>Tập trung vào công việc của bạn</li>
                                        <li>Âm thanh sẽ tự động lặp lại</li>
                                    </>
                                )}
                            </ol>
                        </div>

                        <div className="card" style={{
                            marginBottom: '20px',
                            background: 'var(--color-bg-card)',
                            textAlign: 'center',
                            padding: '40px 20px',
                        }}>
                            <div style={{ fontSize: '64px', marginBottom: '16px' }}>🎧</div>
                            <p style={{ color: '#9E9E9E', marginBottom: '16px' }}>
                                Nội dung âm thanh sẽ được thêm vào trong phiên bản tiếp theo
                            </p>
                            {content.is_premium && (
                                <span className="tag" style={{ background: 'linear-gradient(135deg, #FFD700, #FFA500)', color: '#1B1F3B' }}>
                                    👑 Premium
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Back button */}
                <button
                    className="btn"
                    onClick={() => router.push('/content')}
                    style={{
                        width: '100%',
                        background: 'var(--color-bg-card)',
                        color: 'var(--color-text)',
                        marginTop: '20px',
                    }}
                >
                    Quay lại thư viện
                </button>
            </main>
        </div>
    );
}
