import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const LongTermGoals = () => {
    const { goals, addGoal, toggleGoal, updateGoal, deleteGoal } = useGame();
    const [newGoal, setNewGoal] = useState('');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!newGoal.trim()) return;
        addGoal(newGoal);
        setNewGoal('');
    };

    return (
        <div style={{ padding: isMobile ? '15px' : '20px', height: isMobile ? 'auto' : '100%', boxSizing: 'border-box', overflowY: isMobile ? 'visible' : 'auto' }}>
            <h1 style={{ fontSize: isMobile ? '1.8rem' : '2.5rem', marginBottom: '10px', color: 'var(--text-primary)' }}>Long Term Aspirations</h1>
            <p style={{ marginBottom: '30px', color: 'var(--text-secondary)', fontSize: isMobile ? '1rem' : '1.1rem' }}>Big dreams start with small steps.</p>

            <form onSubmit={handleSubmit} style={{ marginBottom: '40px', display: 'flex', gap: '15px', flexDirection: isMobile ? 'column' : 'row' }}>
                <textarea
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="I want to achieve..."
                    ref={(el) => {
                        if (el) {
                            el.style.height = 'auto';
                            el.style.height = el.scrollHeight + 'px';
                        }
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSubmit(e);
                        }
                    }}
                    style={{
                        flex: 1,
                        padding: '15px 20px',
                        borderRadius: '15px',
                        border: '2px solid rgba(0,0,0,0.1)',
                        fontSize: '1rem',
                        background: '#FFF',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                        resize: 'none',
                        overflow: 'hidden',
                        fontFamily: 'inherit',
                        lineHeight: '1.5'
                    }}
                />
                <button
                    type="submit"
                    style={{
                        padding: isMobile ? '15px' : '0 30px',
                        borderRadius: '15px',
                        background: 'var(--accent-color)',
                        color: '#FFF',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: 'var(--task-shadow)'
                    }}
                >
                    Add Goal
                </button>
            </form>

            <div style={{ columns: '280px', columnGap: '20px', paddingBottom: '30px' }}>
                {goals.map(goal => (
                    <div key={goal.id} style={{
                        background: '#FFF',
                        borderRadius: '20px',
                        padding: '25px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '150px',
                        position: 'relative',
                        breakInside: 'avoid',
                        marginBottom: '20px',
                        border: goal.completed ? '2px solid var(--easy-color)' : '2px solid transparent'
                    }}>
                        <textarea
                            value={goal.text}
                            onChange={(e) => updateGoal(goal.id, { text: e.target.value })}
                            ref={(el) => {
                                if (el) {
                                    el.style.height = 'auto';
                                    el.style.height = el.scrollHeight + 'px';
                                }
                            }}
                            style={{
                                fontSize: isMobile ? '1.1rem' : '1.2rem',
                                lineHeight: '1.5',
                                textDecoration: goal.completed ? 'line-through' : 'none',
                                opacity: goal.completed ? 0.6 : 1,
                                margin: '0 0 20px 0',
                                width: '100%',
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                resize: 'none',
                                overflow: 'hidden',
                                fontFamily: 'inherit',
                                color: 'inherit'
                            }}
                        />

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <button
                                onClick={() => toggleGoal(goal.id)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '10px',
                                    background: goal.completed ? 'var(--easy-color)' : 'rgba(249, 110, 91, 0.1)',
                                    color: goal.completed ? '#fff' : 'var(--accent-color)',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '0.9rem'
                                }}
                            >
                                {goal.completed ? 'Completed' : 'Mark Done'}
                            </button>
                            <button
                                onClick={() => deleteGoal(goal.id)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: '#BDBDBD',
                                    cursor: 'pointer',
                                    fontSize: '1.2rem'
                                }}
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LongTermGoals;
