import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const TaskCreator = ({ defaultDate = null, onTaskAdded, onCancel, placeholder = "Add a new task..." }) => {
    const { addTask } = useGame();
    const [title, setTitle] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [recurrence, setRecurrence] = useState('none');
    const [scheduledDate, setScheduledDate] = useState(defaultDate || '');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

    // Basic responsive listener
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        addTask({
            title,
            difficulty,
            scheduledDate: defaultDate || scheduledDate || null, // If null, goes to Inbox
            recurrence
        });

        setTitle('');
        setRecurrence('none');
        if (!defaultDate) setScheduledDate('');
        if (onTaskAdded) onTaskAdded();
    };

    return (
        <form onSubmit={handleSubmit} style={{
            background: 'var(--bg-secondary)',
            padding: isMobile ? '15px' : '20px',
            borderRadius: '24px',
            boxShadow: 'var(--task-shadow)',
            boxSizing: 'border-box'
        }}>
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={placeholder}
                style={{
                    width: '100%',
                    padding: isMobile ? '14px' : '12px',
                    borderRadius: '12px',
                    border: '1px solid var(--task-border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: isMobile ? '1.1rem' : '1rem', // Larger for mobile tap
                    marginBottom: '15px',
                    boxSizing: 'border-box'
                }}
            />

            <div style={{ 
                display: 'flex', 
                gap: '10px', 
                flexDirection: 'row', 
                alignItems: 'center', 
                justifyContent: 'space-between', 
                flexWrap: 'wrap' // Always allow wrapping for better responsiveness
            }}>
                {/* Difficulty Section */}
                <div style={{ 
                    display: 'flex', 
                    gap: '5px', 
                    flexDirection: 'row', 
                    flexWrap: 'wrap', 
                    justifyContent: 'flex-start',
                    flex: '1 1 auto',
                    minWidth: '150px'
                }}>
                    {['easy', 'medium', 'hard'].map(level => (
                        <button
                            key={level}
                            type="button"
                            onClick={() => setDifficulty(level)}
                            style={{
                                padding: '6px 10px',
                                borderRadius: '15px',
                                border: `2px solid var(--${level}-color)`,
                                background: difficulty === level ? `var(--${level}-color)` : 'transparent',
                                color: difficulty === level ? '#000' : 'var(--text-secondary)',
                                fontSize: '0.75rem',
                                textTransform: 'capitalize',
                                fontWeight: '700',
                                transition: 'all 0.2s',
                                cursor: 'pointer',
                                flex: '1 0 auto'
                            }}
                        >
                            {level}
                        </button>
                    ))}
                </div>

                {/* Date & Recurrence Section */}
                <div style={{ 
                    display: 'flex', 
                    gap: '8px', 
                    alignItems: 'center', 
                    justifyContent: 'flex-start', 
                    flexWrap: 'wrap',
                    flex: '1 1 auto'
                }}>
                    <select
                        value={recurrence}
                        onChange={(e) => setRecurrence(e.target.value)}
                        style={{
                            padding: '6px 8px',
                            borderRadius: '10px',
                            border: '1px solid var(--task-border)',
                            background: 'transparent',
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            flex: '1 0 auto'
                        }}
                    >
                        <option value="none">Once</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                    </select>

                    {!defaultDate && (
                        <input
                            type="date"
                            value={scheduledDate}
                            onChange={(e) => setScheduledDate(e.target.value)}
                            style={{
                                padding: '6px',
                                borderRadius: '8px',
                                border: '1px solid var(--task-border)',
                                background: 'var(--bg-primary)',
                                color: 'var(--text-primary)',
                                fontFamily: 'inherit',
                                fontSize: '0.8rem',
                                flex: '1 0 auto'
                            }}
                        />
                    )}
                </div>

                {/* Add Button Section */}
                <div style={{ display: 'flex', gap: '8px', flex: '1 0 auto', justifyContent: 'flex-end' }}>
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            style={{
                                padding: '8px 12px',
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                border: '1px solid var(--text-secondary)',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '0.8rem'
                            }}
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        style={{
                            padding: '8px 16px',
                            background: 'var(--accent-color)',
                            color: 'var(--bg-secondary)',
                            borderRadius: '12px',
                            fontWeight: '700',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                            fontSize: '0.9rem',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        Add +
                    </button>
                </div>
            </div>
        </form>
    );
};

export default TaskCreator;
