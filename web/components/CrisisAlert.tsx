'use client';

interface CrisisAlertProps {
    onCallHotline?: () => void;
    onBreathingExercise?: () => void;
    onContinueChat?: () => void;
}

export default function CrisisAlert({
    onCallHotline,
    onBreathingExercise,
    onContinueChat
}: CrisisAlertProps) {
    return (
        <div className="crisis-box animate-fade-in">
            <h3>🫂 Bạn không đơn độc</h3>
            <p style={{ marginBottom: '16px', color: '#333' }}>
                Mình hiểu bạn đang trải qua khoảng thời gian khó khăn.
                Xin hãy liên hệ với chuyên gia có thể hỗ trợ bạn.
            </p>

            <a
                href="tel:1800599920"
                className="hotline"
                onClick={onCallHotline}
                style={{ textDecoration: 'none' }}
            >
                <span style={{ fontSize: '28px' }}>📞</span>
                <div>
                    <div>Hotline Sức khỏe Tâm thần</div>
                    <div style={{ fontSize: '24px' }}>1800 599 920</div>
                    <div style={{ fontSize: '14px', fontWeight: 400, color: '#666' }}>Miễn phí, 24/7</div>
                </div>
            </a>

            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                <button
                    className="btn btn-outline"
                    style={{ flex: 1 }}
                    onClick={onBreathingExercise}
                >
                    🧘 Bài tập thở
                </button>
                <button
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    onClick={onContinueChat}
                >
                    💬 Tiếp tục chat
                </button>
            </div>
        </div>
    );
}
