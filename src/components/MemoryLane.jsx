import { useGame } from '../context/GameContext';
import MoodGrid from './MoodGrid';

const MemoryLane = () => {
    const { highlights } = useGame();

    return (
        <div style={{ padding: '20px', height: '100%' }}>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '30px', color: 'var(--text-primary)' }}>Your Journey</h2>

            <MoodGrid />

            {highlights.length === 0 ? (
                <div style={{
                    textAlign: 'center',
                    marginTop: '50px',
                    opacity: 0.6,
                    display: 'flex', flexDirection: 'column', alignItems: 'center'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📔</div>
                    <p>No memories yet. Complete a Night Shift ritual to save a highlight.</p>
                </div>
            ) : (
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                    gap: '20px'
                }}>
                    {[...highlights].reverse().map((h) => (
                        <div key={h.id} style={{
                            background: '#fff',
                            padding: '25px',
                            borderRadius: '20px',
                            boxShadow: '0 5px 20px rgba(0,0,0,0.05)',
                            position: 'relative',
                            overflow: 'hidden',
                            animation: 'popIn 0.5s ease'
                        }}>
                            {/* Tape decoration */}
                            <div style={{
                                position: 'absolute', top: '-15px', left: '50%',
                                width: '80px', height: '30px', background: 'rgba(255,255,255,0.5)', border: '1px solid rgba(0,0,0,0.05)',
                                backdropFilter: 'blur(2px)', transform: 'translateX(-50%) rotate(-2deg)'
                            }}></div>

                            <div style={{ fontSize: '0.8rem', opacity: 0.6, marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', justifyContent: 'space-between' }}>
                                <span>{new Date(h.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                                {h.candyCount !== undefined && <span>🍬 {h.candyCount}</span>}
                            </div>
                            <p style={{ fontSize: '1.1rem', lineHeight: '1.5', fontStyle: 'italic', color: 'var(--text-primary)' }}>
                                "{h.text}"
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MemoryLane;
