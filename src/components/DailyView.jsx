import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';

const DailyView = () => {
    const {
        dailySchedule,
        dailyTodayTasks,
        dailyCompletions,
        isDailyComplete,
        addDailyScheduleTask,
        removeDailyScheduleTask,
        addDailyTodayTask,
        removeDailyTodayTask,
        completeDailyTask,
        skipDailyTask,
        dailyExclusions,
        setMode
    } = useGame();

    const [scheduleInput, setScheduleInput] = useState('');
    const [todayInput, setTodayInput] = useState('');
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const allTasks = [...dailySchedule, ...dailyTodayTasks].filter(t => !dailyExclusions.includes(t.id));
    const doneCount = allTasks.filter(t => dailyCompletions[t.id]).length;
    const totalCount = allTasks.length;

    const handleAddSchedule = (e) => {
        e.preventDefault();
        if (!scheduleInput.trim()) return;
        addDailyScheduleTask(scheduleInput.trim());
        setScheduleInput('');
    };

    const handleAddToday = (e) => {
        e.preventDefault();
        if (!todayInput.trim()) return;
        addDailyTodayTask(todayInput.trim());
        setTodayInput('');
    };

    const taskRowStyle = (isCompleted) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: isMobile ? '14px 16px' : '16px 20px',
        background: isCompleted ? 'rgba(105, 240, 174, 0.08)' : '#fff',
        borderRadius: '16px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
        transition: 'all 0.2s ease',
        animation: 'popIn 0.3s ease'
    });

    const checkBtnStyle = (isCompleted) => ({
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        border: isCompleted ? 'none' : '2px solid #DDD',
        background: isCompleted ? 'var(--easy-color)' : 'transparent',
        color: isCompleted ? '#fff' : 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        fontSize: '0.9rem',
        flexShrink: 0,
        transition: 'all 0.2s ease'
    });

    const removeBtnStyle = {
        background: 'rgba(239, 83, 80, 0.08)',
        border: 'none',
        color: '#EF5350',
        borderRadius: '10px',
        padding: '6px 12px',
        cursor: 'pointer',
        fontSize: '0.75rem',
        fontWeight: '600',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease'
    };

    const skipBtnStyle = {
        background: 'rgba(0, 0, 0, 0.05)',
        border: 'none',
        color: '#666',
        borderRadius: '10px',
        padding: '6px 12px',
        cursor: 'pointer',
        fontSize: '0.75rem',
        fontWeight: '600',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease'
    };

    const inputStyle = {
        flex: 1,
        padding: '12px 16px',
        borderRadius: '14px',
        border: '1.5px solid #EEE',
        fontSize: '0.95rem',
        outline: 'none',
        background: '#FAFAFA',
        transition: 'border-color 0.2s ease',
        fontFamily: 'inherit'
    };

    const addBtnStyle = (color) => ({
        padding: '12px 20px',
        borderRadius: '14px',
        border: 'none',
        background: color,
        color: '#fff',
        fontWeight: '700',
        cursor: 'pointer',
        fontSize: '0.85rem',
        whiteSpace: 'nowrap',
        transition: 'all 0.2s ease',
        boxShadow: `0 3px 10px ${color}40`
    });

    return (
        <div style={{
            padding: isMobile ? '20px' : '30px',
            maxWidth: '750px',
            width: '100%',
            margin: '0 auto',
            boxSizing: 'border-box'
        }}>
            {/* Back Button + Title */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '15px',
                marginBottom: '25px'
            }}>
                <button
                    onClick={() => setMode('FOCUS')}
                    style={{
                        background: '#F5F5F5',
                        border: 'none',
                        borderRadius: '14px',
                        padding: '10px 16px',
                        cursor: 'pointer',
                        fontSize: '1rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)',
                        transition: 'all 0.2s ease'
                    }}
                >
                    ← Back
                </button>
                <div style={{ flex: 1 }}>
                    <h2 style={{
                        fontSize: isMobile ? '1.5rem' : '2rem',
                        fontWeight: '800',
                        margin: 0,
                        color: 'var(--text-primary)'
                    }}>
                        Daily ✨
                    </h2>
                    <p style={{ margin: '4px 0 0', opacity: 0.6, fontSize: '0.85rem' }}>
                        Your self-care routine
                    </p>
                </div>
            </div>

            {/* Progress Card */}
            <div style={{
                background: isDailyComplete
                    ? 'linear-gradient(135deg, #69F0AE 0%, #00E676 100%)'
                    : 'linear-gradient(135deg, var(--cozy-cream) 0%, var(--cozy-peach) 100%)',
                borderRadius: '24px',
                padding: isMobile ? '20px' : '25px',
                marginBottom: '30px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                boxShadow: isDailyComplete
                    ? '0 8px 30px rgba(105, 240, 174, 0.3)'
                    : '0 8px 30px rgba(0,0,0,0.05)',
                transition: 'all 0.4s ease'
            }}>
                <div style={{
                    fontSize: '2.5rem',
                    animation: isDailyComplete ? 'none' : 'float 3s ease-in-out infinite'
                }}>
                    {isDailyComplete ? '🎉' : totalCount === 0 ? '🌱' : '🌸'}
                </div>
                <div>
                    <h3 style={{
                        margin: 0,
                        fontSize: isMobile ? '1.1rem' : '1.3rem',
                        fontWeight: '700',
                        color: isDailyComplete ? '#fff' : 'var(--text-primary)'
                    }}>
                        {isDailyComplete
                            ? 'All done! Amazing! 🎊'
                            : totalCount === 0
                                ? 'Add your first self-care task!'
                                : `${doneCount} / ${totalCount} completed`}
                    </h3>
                    {totalCount > 0 && (
                        <div style={{
                            marginTop: '10px',
                            background: isDailyComplete ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.06)',
                            borderRadius: '10px',
                            height: '8px',
                            overflow: 'hidden',
                            width: isMobile ? '200px' : '280px'
                        }}>
                            <div style={{
                                height: '100%',
                                width: `${(doneCount / totalCount) * 100}%`,
                                background: isDailyComplete ? '#fff' : 'var(--accent-color)',
                                borderRadius: '10px',
                                transition: 'width 0.4s ease'
                            }} />
                        </div>
                    )}
                </div>
            </div>

            {/* SCHEDULED SECTION */}
            <div style={{ marginBottom: '35px' }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '15px'
                }}>
                    <h3 style={{
                        margin: 0,
                        fontSize: '1.1rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{
                            background: 'var(--cozy-peach)',
                            padding: '4px 10px',
                            borderRadius: '10px',
                            fontSize: '0.8rem'
                        }}>📋</span>
                        Scheduled
                    </h3>
                    <span style={{
                        fontSize: '0.75rem',
                        opacity: 0.5,
                        fontStyle: 'italic'
                    }}>
                        Repeats every day
                    </span>
                </div>

                {/* Add Schedule Input */}
                <form onSubmit={handleAddSchedule} style={{
                    display: 'flex',
                    gap: '10px',
                    marginBottom: '15px'
                }}>
                    <input
                        value={scheduleInput}
                        onChange={(e) => setScheduleInput(e.target.value)}
                        placeholder="Add to daily schedule..."
                        style={inputStyle}
                    />
                    <button type="submit" style={addBtnStyle('var(--accent-color)')}>
                        + Schedule
                    </button>
                </form>

                {/* Schedule Tasks */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {dailySchedule.length === 0 && (
                        <div style={{
                            textAlign: 'center',
                            padding: '25px',
                            opacity: 0.4,
                            fontSize: '0.9rem',
                            border: '2px dashed #EEE',
                            borderRadius: '16px'
                        }}>
                            No scheduled tasks yet. Add your daily habits above!
                        </div>
                    )}
                    {dailySchedule.filter(t => !dailyExclusions.includes(t.id)).map(task => {
                        const done = !!dailyCompletions[task.id];
                        return (
                            <div key={task.id} style={taskRowStyle(done)}>
                                <button
                                    onClick={() => completeDailyTask(task.id)}
                                    style={checkBtnStyle(done)}
                                >
                                    {done ? '✓' : ''}
                                </button>
                                <span style={{
                                    flex: 1,
                                    fontSize: '1rem',
                                    fontWeight: '500',
                                    color: 'var(--text-primary)',
                                    textDecoration: done ? 'line-through' : 'none',
                                    opacity: done ? 0.5 : 1,
                                    transition: 'all 0.2s ease'
                                }}>
                                    {task.text}
                                </span>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <button
                                        onClick={() => skipDailyTask(task.id)}
                                        style={skipBtnStyle}
                                        title="Remove for today"
                                    >
                                        skip today
                                    </button>
                                    <button
                                        onClick={() => removeDailyScheduleTask(task.id)}
                                        style={removeBtnStyle}
                                    >
                                        − schedule
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* TODAY ONLY SECTION */}
            <div>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '15px'
                }}>
                    <h3 style={{
                        margin: 0,
                        fontSize: '1.1rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px'
                    }}>
                        <span style={{
                            background: '#E3F2FD',
                            padding: '4px 10px',
                            borderRadius: '10px',
                            fontSize: '0.8rem'
                        }}>⚡</span>
                        Today Only
                    </h3>
                    <span style={{
                        fontSize: '0.75rem',
                        opacity: 0.5,
                        fontStyle: 'italic'
                    }}>
                        Resets tomorrow
                    </span>
                </div>

                {/* Add Today Input */}
                <form onSubmit={handleAddToday} style={{
                    display: 'flex',
                    gap: '10px',
                    marginBottom: '15px'
                }}>
                    <input
                        value={todayInput}
                        onChange={(e) => setTodayInput(e.target.value)}
                        placeholder="Add for today only..."
                        style={inputStyle}
                    />
                    <button type="submit" style={addBtnStyle('#42A5F5')}>
                        + Today
                    </button>
                </form>

                {/* Today Tasks */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {dailyTodayTasks.length === 0 && (
                        <div style={{
                            textAlign: 'center',
                            padding: '25px',
                            opacity: 0.4,
                            fontSize: '0.9rem',
                            border: '2px dashed #EEE',
                            borderRadius: '16px'
                        }}>
                            No extra tasks for today.
                        </div>
                    )}
                    {dailyTodayTasks.map(task => {
                        const done = !!dailyCompletions[task.id];
                        return (
                            <div key={task.id} style={taskRowStyle(done)}>
                                <button
                                    onClick={() => completeDailyTask(task.id)}
                                    style={checkBtnStyle(done)}
                                >
                                    {done ? '✓' : ''}
                                </button>
                                <span style={{
                                    flex: 1,
                                    fontSize: '1rem',
                                    fontWeight: '500',
                                    color: 'var(--text-primary)',
                                    textDecoration: done ? 'line-through' : 'none',
                                    opacity: done ? 0.5 : 1,
                                    transition: 'all 0.2s ease'
                                }}>
                                    {task.text}
                                </span>
                                <button
                                    onClick={() => removeDailyTodayTask(task.id)}
                                    style={removeBtnStyle}
                                >
                                    − today
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default DailyView;
