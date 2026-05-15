import { useState } from 'react';
import { useGame } from '../context/GameContext';

const MoodGrid = () => {
    const { highlights } = useGame();
    const [year] = useState(new Date().getFullYear());

    // Config
    const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
    const days = Array.from({ length: 31 }, (_, i) => i + 1);

    // Helper to get mood emoji for a date
    const getMoodEmoji = (monthIndex, day) => {
        // Construct date string YYYY-MM-DD
        const monthStr = (monthIndex + 1).toString().padStart(2, '0');
        const dayStr = day.toString().padStart(2, '0');
        const dateStr = `${year}-${monthStr}-${dayStr}`;

        // Check if date is valid
        const dateObj = new Date(year, monthIndex, day);
        if (dateObj.getMonth() !== monthIndex) return null;

        const entry = highlights.find(h => h.date === dateStr);
        if (!entry) return null;

        // Map mood text to emoji if stored as text, else return raw
        // Moods from Ritual: '🤩', '🙂', '😐', '😣', '😴'
        // Or text: 'happy', 'calm' etc.
        const mood = entry.mood;
        if (!mood) return '😐';

        // If it's already an emoji (simple regex check or length)
        if (mood.match(/(\u00a9|\u00ae|[\u2000-\u3300]|\ud83c[\ud000-\udfff]|\ud83d[\ud000-\udfff]|\ud83e[\ud000-\udfff])/)) {
            return mood;
        }

        // Fallback text to emoji map
        switch (mood.toLowerCase()) {
            case 'happy': return '🤩';
            case 'calm': return '🙂';
            case 'excited': return '🤩';
            case 'tired': return '😴';
            case 'neutral': return '😐';
            default: return '🙂';
        }
    };

    return (
        <div style={{ background: '#FFF', borderRadius: '30px', padding: '30px', margin: '20px 0', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--text-primary)' }}>{year} Mood Tracker</h2>

            <div style={{
                display: 'grid',
                gridTemplateColumns: '30px repeat(31, 1fr)',
                gap: '2px',
                overflowX: 'auto',
                paddingBottom: '10px'
            }}>
                {/* Header Row (Days) */}
                <div /> {/* Corner */}
                {days.map(d => (
                    <div key={d} style={{ fontSize: '0.6rem', textAlign: 'center', color: '#AAA' }}>{d}</div>
                ))}

                {/* Rows (Months) */}
                {months.map((month, mIdx) => (
                    <>
                        <div key={`m-${month}-${mIdx}`} style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#888', alignSelf: 'center' }}>{month}</div>
                        {days.map(d => (
                            <div
                                key={`${mIdx}-${d}`}
                                title={`${month} ${d}`}
                                style={{
                                    aspectRatio: '1',
                                    background: '#FAFAFA',
                                    borderRadius: '4px',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.8rem',
                                    border: '1px solid #EEE'
                                }}
                            >
                                {getMoodEmoji(mIdx, d)}
                            </div>
                        ))}
                    </>
                ))}
            </div>

            {/* Legend / Info */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '15px', marginTop: '20px', justifyContent: 'center' }}>
                {/* No clickable legend, just display */}
                {['🤩 Happy', '🙂 Calm', '😐 Neutral', '😣 Stressed', '😴 Tired'].map(m => (
                    <span key={m} style={{ fontSize: '0.9rem', color: '#666', padding: '5px 10px', background: '#F5F5F5', borderRadius: '10px' }}>{m}</span>
                ))}
            </div>
            <p style={{ textAlign: 'center', fontSize: '0.7rem', color: '#CCC', marginTop: '10px' }}>(Your Year in Pixels)</p>
        </div>
    );
};

export default MoodGrid;
