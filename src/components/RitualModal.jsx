import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const RitualModal = ({ manualOpen = null, onManualClose }) => {
    const { tasks, addHighlight, highlights, today } = useGame();

    // States: 'idle', 'planning' (9pm), 'reflection' (End of Day/Midnight)
    const [ritualType, setRitualType] = useState('idle');
    const [reflectionStep, setReflectionStep] = useState(0);
    const [mood, setMood] = useState('🙂');
    const [journalEntry, setJournalEntry] = useState('');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

    // Basic responsive listener
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const todayHighlight = highlights.find(h => h.date === today);

    // Handle Manual Triggers
    useEffect(() => {
        if (manualOpen) {
            setRitualType(manualOpen);
            setReflectionStep(0);
        }
    }, [manualOpen]);

    const handleClose = () => {
        setRitualType('idle');
        setReflectionStep(0);
        setJournalEntry('');
        if (onManualClose) onManualClose();
    };

    const handleFinishRitual = () => {
        if (!journalEntry.trim()) return;

        addHighlight(
            journalEntry,
            today,
            mood
        );

        handleClose();
    };

    if (!manualOpen && ritualType === 'idle') return null;

    // View: ALREADY DONE (Summary)
    if (todayHighlight) {
        return (
            <div style={{
                position: 'fixed',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'rgba(0,0,0,0.6)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 1000, backdropFilter: 'blur(5px)'
            }}>
                <div style={{
                    background: 'var(--bg-primary)',
                    padding: isMobile ? '25px' : '40px',
                    borderRadius: '32px',
                    width: '90%', maxWidth: '500px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    textAlign: 'center', position: 'relative'
                }}>
                    <button onClick={handleClose} style={{ position: 'absolute', top: '20px', right: '20px', fontSize: '1.5rem', opacity: 0.7, cursor: 'pointer', border: 'none', background: 'transparent' }}>✕</button>

                    <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem', marginBottom: '10px' }}>🌟 Day Wrapped!</h2>
                    <p style={{ marginBottom: '30px', opacity: 0.8, fontSize: isMobile ? '0.9rem' : '1rem' }}>You've already reflected today.</p>

                    <div style={{ background: 'var(--bg-secondary)', padding: isMobile ? '15px' : '25px', borderRadius: '20px', marginBottom: '20px' }}>
                        <div style={{ fontSize: isMobile ? '2rem' : '3rem', marginBottom: '10px' }}>{todayHighlight.mood}</div>
                        <p style={{ fontStyle: 'italic', fontSize: isMobile ? '1rem' : '1.1rem', color: 'var(--text-primary)' }}>"{todayHighlight.text}"</p>
                    </div>

                    <button
                        onClick={handleClose}
                        style={{
                            padding: '12px 30px',
                            background: 'var(--text-primary)', color: 'var(--bg-primary)',
                            borderRadius: '16px', fontWeight: 'bold'
                        }}
                    >
                        Close
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(5px)'
        }}>
            <div style={{
                background: 'var(--bg-primary)',
                padding: isMobile ? '25px' : '40px',
                borderRadius: isMobile ? '24px' : '32px',
                width: '90%',
                maxWidth: '500px',
                boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                textAlign: 'center',
                position: 'relative',
                maxHeight: '90vh',
                overflowY: 'auto'
            }}>
                <button
                    onClick={handleClose}
                    style={{ position: 'absolute', top: '20px', right: '20px', fontSize: '1.5rem', opacity: 0.7, cursor: 'pointer', zIndex: 10001, border: 'none', background: 'transparent', color: 'var(--text-primary)' }}
                >✕</button>

                {ritualType === 'planning' && (
                    <div>
                        <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem', marginBottom: '10px' }}>🌙 Night Shift</h2>
                        <p style={{ marginBottom: '20px', opacity: 0.8, fontSize: isMobile ? '0.9rem' : '1rem' }}>Time to organize your mind.</p>

                        <div style={{ textAlign: 'left', marginBottom: '20px', background: 'var(--bg-secondary)', padding: isMobile ? '15px' : '20px', borderRadius: '16px' }}>
                            <h4 style={{ marginBottom: '10px', fontSize: isMobile ? '1rem' : '1.1rem' }}>Inbox Check</h4>
                            {tasks.filter(t => t.inInbox).length > 0 ? (
                                <p style={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>You have <strong>{tasks.filter(t => t.inInbox).length}</strong> unscheduled tasks.</p>
                            ) : (
                                <p style={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>Inbox is empty! You are ready for tomorrow.</p>
                            )}
                        </div>

                        <button
                            onClick={() => setRitualType('reflection')}
                            style={{
                                width: '100%',
                                padding: '15px',
                                background: 'var(--accent-color)',
                                color: 'white',
                                borderRadius: '16px',
                                fontWeight: 'bold',
                                fontSize: '1.1rem'
                            }}
                        >
                            Start Reflection
                        </button>
                    </div>
                )}

                {ritualType === 'reflection' && (
                    <div>
                        {reflectionStep === 0 && (
                            <div style={{ animation: 'popIn 0.5s ease' }}>
                                <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem' }}>🧘 Unwind</h2>
                                <p style={{ margin: '20px 0', fontSize: isMobile ? '0.9rem' : '1rem' }}>Breathe in... Breathe out...</p>
                                <div style={{
                                    width: isMobile ? '80px' : '100px', height: isMobile ? '80px' : '100px', background: 'var(--easy-color)', borderRadius: '50%', margin: '0 auto',
                                    animation: 'breathe 4s infinite ease-in-out'
                                }}></div>
                                <style>{`
                                @keyframes breathe {
                                    0%, 100% { transform: scale(1); opacity: 0.8; }
                                    50% { transform: scale(1.5); opacity: 0.4; }
                                }
                            `}</style>
                                <button onClick={() => setReflectionStep(1)} style={{ marginTop: '30px', padding: '10px 30px', background: 'var(--bg-secondary)', borderRadius: '20px', fontWeight: 'bold' }}>Next</button>
                            </div>
                        )}

                        {reflectionStep === 1 && (
                            <div style={{ animation: 'popIn 0.5s ease' }}>
                                <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem' }}>How are you feeling?</h2>
                                <div style={{ display: 'flex', gap: isMobile ? '15px' : '10px', justifyContent: 'center', margin: '30px 0', flexWrap: 'wrap' }}>
                                    {['🤩', '🙂', '😐', '😣', '😴'].map(m => (
                                        <button
                                            key={m}
                                            onClick={() => setMood(m)}
                                            style={{
                                                fontSize: isMobile ? '2.5rem' : '2.5rem',
                                                padding: '5px',
                                                background: mood === m ? 'var(--task-bg)' : 'transparent',
                                                borderRadius: '50%',
                                                transform: mood === m ? 'scale(1.2)' : 'scale(1)',
                                                boxShadow: mood === m ? 'var(--task-shadow)' : 'none',
                                                transition: 'all 0.2s',
                                                minWidth: isMobile ? '60px' : 'auto'
                                            }}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => setReflectionStep(2)} style={{ padding: '10px 30px', background: 'var(--bg-secondary)', borderRadius: '20px', fontWeight: 'bold' }}>Next</button>
                            </div>
                        )}

                        {reflectionStep === 2 && (
                            <div style={{ animation: 'popIn 0.5s ease' }}>
                                <h2 style={{ fontSize: isMobile ? '1.5rem' : '2rem' }}>Daily Highlight</h2>
                                <p style={{ marginBottom: '20px', opacity: 0.7, fontSize: isMobile ? '0.9rem' : '1rem' }}>What went well today?</p>
                                <textarea
                                    value={journalEntry}
                                    onChange={(e) => setJournalEntry(e.target.value)}
                                    style={{
                                        width: '100%',
                                        height: '100px',
                                        padding: '15px',
                                        borderRadius: '16px',
                                        border: '1px solid var(--jar-border)',
                                        background: 'var(--bg-secondary)',
                                        fontFamily: 'inherit',
                                        marginBottom: '20px',
                                        resize: 'none',
                                        fontSize: isMobile ? '1rem' : '1rem'
                                    }}
                                    placeholder="I'm grateful for..."
                                ></textarea>
                                <button
                                    onClick={handleFinishRitual}
                                    disabled={!journalEntry.trim()}
                                    style={{
                                        width: '100%',
                                        padding: '15px',
                                        background: journalEntry.trim()
                                            ? 'var(--accent-color)'
                                            : '#ccc',
                                        color: 'white',
                                        borderRadius: '16px',
                                        fontWeight: 'bold',
                                        cursor: journalEntry.trim() ? 'pointer' : 'not-allowed',
                                        opacity: journalEntry.trim() ? 1 : 0.6,
                                        fontSize: isMobile ? '1.1rem' : '1.1rem'
                                    }}
                                >
                                    Wrap Up Day
                                </button>

                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RitualModal;
