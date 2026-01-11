'use client';

interface MoodSelectorProps {
    selected?: number;
    onSelect: (mood: number, emoji: string) => void;
}

const moods = [
    { level: 5, emoji: '😊', label: 'Great' },
    { level: 4, emoji: '😌', label: 'Good' },
    { level: 3, emoji: '😐', label: 'Okay' },
    { level: 2, emoji: '😔', label: 'Low' },
    { level: 1, emoji: '😰', label: 'Anxious' },
];

export default function MoodSelector({ selected, onSelect }: MoodSelectorProps) {
    return (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {moods.map((mood) => (
                <button
                    key={mood.level}
                    className={`mood-btn ${selected === mood.level ? 'selected' : ''}`}
                    onClick={() => onSelect(mood.level, mood.emoji)}
                >
                    <span className="emoji">{mood.emoji}</span>
                    <span className="label">{mood.label}</span>
                </button>
            ))}
        </div>
    );
}
