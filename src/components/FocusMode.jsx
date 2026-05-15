import { useState, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import TaskCreator from './TaskCreator';
import TaskDeletionModal from './TaskDeletionModal';

const FocusMode = () => {
    const { tasks, completeTask, deleteTask, today, setMode, reorderTask, dailySchedule, dailyTodayTasks, dailyCompletions, isDailyComplete } = useGame();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
    const [dragOverId, setDragOverId] = useState(null);
    const [deletingTask, setDeletingTask] = useState(null);

    // Basic responsive listener
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const todayDate = today;
    const activeTasks = tasks.filter(t => !t.completed && t.scheduledDate === todayDate);

    const getDifficultyColor = (diff) => {
        if (diff === 'hard') return 'var(--hard-color)';
        if (diff === 'medium') return 'var(--medium-color)';
        return 'var(--easy-color)';
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 5) return "Late Night Hustle";
        if (hour < 12) return "Good Morning";
        if (hour < 18) return "Good Afternoon";
        return "Good Evening";
    };

    return (
        <div style={{ padding: isMobile ? '20px' : '40px', maxWidth: '700px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>

            {/* Mascot Header */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: isMobile ? '15px' : '20px',
                marginBottom: isMobile ? '25px' : '40px',
                background: 'rgba(255,255,255,0.5)',
                padding: isMobile ? '15px' : '20px',
                borderRadius: '30px',
                backdropFilter: 'blur(5px)'
            }}>
                <div style={{
                    fontSize: isMobile ? '2.5rem' : '3rem',
                    animation: 'float 3s ease-in-out infinite',
                    filter: 'drop-shadow(0 5px 10px rgba(0,0,0,0.1))'
                }}>
                    🐰
                </div>
                <div>
                    <h2 style={{ fontWeight: '700', fontSize: isMobile ? '1.5rem' : '2rem', margin: 0, color: 'var(--text-primary)' }}>{getGreeting()}</h2>
                    <p style={{ margin: 0, opacity: 0.7, fontSize: isMobile ? '0.85rem' : '1rem' }}>Ready to flow?</p>
                </div>
            </div>

            <div style={{ marginBottom: isMobile ? '25px' : '40px' }}>
                <TaskCreator defaultDate={todayDate} />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {/* Daily Self-Care Card */}
                {(() => {
                    const allDaily = [...dailySchedule, ...dailyTodayTasks];
                    const doneCount = allDaily.filter(t => dailyCompletions[t.id]).length;
                    const totalCount = allDaily.length;
                    return (
                        <div
                            onClick={() => setMode('DAILY')}
                            style={{
                                padding: isMobile ? '18px' : '22px',
                                background: isDailyComplete
                                    ? 'linear-gradient(135deg, rgba(105,240,174,0.15) 0%, rgba(0,230,118,0.1) 100%)'
                                    : 'linear-gradient(135deg, rgba(255,249,196,0.6) 0%, rgba(255,224,178,0.4) 100%)',
                                borderRadius: '24px',
                                borderLeft: `${isMobile ? '6px' : '8px'} solid ${isDailyComplete ? 'var(--easy-color)' : '#FFB74D'}`,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: isMobile ? 'flex-start' : 'center',
                                flexDirection: isMobile ? 'column' : 'row',
                                gap: isMobile ? '12px' : '0',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                boxShadow: isDailyComplete
                                    ? '0 5px 20px rgba(105,240,174,0.15)'
                                    : '0 5px 20px rgba(255,183,77,0.1)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <span style={{ fontSize: '1.5rem' }}>{isDailyComplete ? '✅' : '✨'}</span>
                                <div>
                                    <span style={{
                                        fontSize: isMobile ? '1.1rem' : '1.2rem',
                                        fontWeight: '600',
                                        color: 'var(--text-primary)',
                                        textDecoration: isDailyComplete ? 'line-through' : 'none',
                                        opacity: isDailyComplete ? 0.6 : 1
                                    }}>
                                        Daily
                                    </span>
                                    <div style={{ fontSize: '0.75rem', opacity: 0.6, marginTop: '2px' }}>
                                        {totalCount === 0 ? 'Tap to set up your routine' : `${doneCount}/${totalCount} self-care tasks`}
                                    </div>
                                </div>
                            </div>
                            <span style={{
                                fontSize: '0.8rem',
                                fontWeight: '600',
                                padding: '6px 14px',
                                background: isDailyComplete ? 'var(--easy-color)' : 'rgba(0,0,0,0.06)',
                                color: isDailyComplete ? '#fff' : 'var(--text-secondary)',
                                borderRadius: '20px'
                            }}>
                                {isDailyComplete ? 'Done!' : 'Open →'}
                            </span>
                        </div>
                    );
                })()}

                {activeTasks.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        opacity: 0.6,
                        padding: isMobile ? '30px' : '40px',
                        background: 'rgba(255,255,255,0.3)',
                        borderRadius: '20px',
                        border: '2px dashed rgba(0,0,0,0.05)'
                    }}>
                        <p style={{ fontSize: isMobile ? '1.1rem' : '1.2rem', marginBottom: '10px' }}>Testing the waters?</p>
                        <p style={{ fontSize: isMobile ? '0.85rem' : '0.9rem' }}>Add a task above to start your flow.</p>
                    </div>
                ) : (
                    activeTasks.map(task => (
                        <div
                            key={task.id}
                            draggable
                            onDragStart={(e) => {
                                e.dataTransfer.setData('reorderTaskId', String(task.id));
                                e.dataTransfer.effectAllowed = 'move';
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOverId(task.id);
                            }}
                            onDragLeave={() => setDragOverId(null)}
                            onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const draggedId = e.dataTransfer.getData('reorderTaskId');
                                if (draggedId) reorderTask(parseInt(draggedId, 10), task.id);
                                setDragOverId(null);
                            }}
                            style={{
                                padding: isMobile ? '20px' : '25px',
                                background: '#fff',
                                borderRadius: '24px',
                                boxShadow: '0 5px 20px rgba(0,0,0,0.02)',
                                borderLeft: `${isMobile ? '6px' : '8px'} solid ${getDifficultyColor(task.difficulty)}`,
                                borderTop: dragOverId === task.id ? '3px solid var(--accent-color)' : '3px solid transparent',
                                display: 'flex',
                                flexDirection: isMobile ? 'column' : 'row',
                                justifyContent: 'space-between',
                                alignItems: isMobile ? 'flex-start' : 'center',
                                gap: isMobile ? '15px' : '0',
                                transition: 'all 0.2s ease',
                                position: 'relative',
                                overflow: 'hidden',
                                cursor: 'grab'
                            }}
                        >
                            <span style={{ fontSize: isMobile ? '1.1rem' : '1.2rem', fontWeight: '500', color: 'var(--text-primary)' }}>{task.title}</span>

                            <div style={{ display: 'flex', gap: '10px', width: isMobile ? '100%' : 'auto' }}>
                                <button
                                    onClick={() => {
                                        if (task.recurrence && task.recurrence !== 'none') {
                                            setDeletingTask(task);
                                        } else {
                                            if (window.confirm('Delete this task?')) deleteTask(task.id);
                                        }
                                    }}
                                    style={{
                                        width: '40px', height: '40px',
                                        borderRadius: '50%',
                                        background: 'rgba(249, 110, 91, 0.1)',
                                        color: 'var(--accent-color)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        border: 'none',
                                        cursor: 'pointer',
                                        zIndex: 10,
                                        flexShrink: 0
                                    }}
                                    title="Delete"
                                >
                                    ✕
                                </button>
                                <button
                                    onClick={() => completeTask(task.id)}
                                    style={{
                                        padding: '10px 25px',
                                        background: 'var(--bg-secondary)',
                                        borderRadius: '20px',
                                        color: 'var(--accent-color)',
                                        fontWeight: '700',
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
                                        flex: isMobile ? 1 : 'none',
                                        minHeight: isMobile ? '45px' : 'auto'
                                    }}
                                >
                                    Complete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <TaskDeletionModal
                task={deletingTask}
                onCancel={() => setDeletingTask(null)}
                onDeleteToday={() => {
                    deleteTask(deletingTask.id, true);
                    setDeletingTask(null);
                }}
                onDeleteCompletely={() => {
                    deleteTask(deletingTask.id, false);
                    setDeletingTask(null);
                }}
            />
        </div>
    );
};

export default FocusMode;
