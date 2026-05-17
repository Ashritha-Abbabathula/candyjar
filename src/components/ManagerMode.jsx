import { useState, useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';
import CalendarModal from './CalendarModal';
import TaskCreator from './TaskCreator';
import TaskDeletionModal from './TaskDeletionModal';


const ManagerMode = () => {
    const { score, dailyScore, candies, tasks, deleteTask, scheduleTask, moveTaskToInbox, completeTask, reorderTask, isZenMode, setIsZenMode, today, setMode, dailySchedule, dailyTodayTasks, dailyCompletions, isDailyComplete } = useGame();

    // State for the 7-day window

    // HELPER: Get Local Date String (YYYY-MM-DD) to fix Timezone issues (UTC vs Local)
    const getLocalDateStr = (d) => {
        const offset = d.getTimezoneOffset();
        const local = new Date(d.getTime() - (offset * 60 * 1000));
        return local.toISOString().split('T')[0];
    };

    // For Week View: This tracks the MONDAY of the active week
    const getMonday = (d) => {
        d = new Date(d);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
        const newDate = new Date(d.setDate(diff));
        return getLocalDateStr(newDate);
    }

    const [weekMonday, setWeekMonday] = useState(getMonday(new Date()));
    const [selectedDay, setSelectedDay] = useState(today || getLocalDateStr(new Date())); // Use today from context if avail
    const [dayViewAnchor, setDayViewAnchor] = useState(today || getLocalDateStr(new Date())); // Anchor for day view 7-day window
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const [viewMode, setViewMode] = useState('day'); // 'day' or 'week'
    const [activeAddingDate, setActiveAddingDate] = useState(null); // Date string for inline adder
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
    const dateRailRef = useRef(null);
    const [dragOverId, setDragOverId] = useState(null);
    const [deletingTask, setDeletingTask] = useState(null); // Task object being considered for deletion

    // Basic responsive listener
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Sync Zen Mode with View Mode
    useEffect(() => {
        if (viewMode === 'week') setIsZenMode(true);
        else setIsZenMode(false);
        return () => setIsZenMode(false); // Cleanup on unmount
    }, [viewMode, setIsZenMode]);

    // Update selected day if today changes (and we were likely on today)
    // Actually simpler: just ensure 'Jump to Today' works with new today

    // DERIVED DATES
    const upcomingDates = viewMode === 'week'
        ? (() => {
            // Week View: 7 days from weekMonday
            const dates = [];
            // Use T00:00:00 to avoid any midday shifts, relying on the string date we calculated
            const startYMD = weekMonday.split('-');
            const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);

            for (let i = 0; i < 7; i++) {
                const next = new Date(curr);
                next.setDate(curr.getDate() + i);
                dates.push(getLocalDateStr(next));
            }
            return dates;
        })()
        : (() => {
            // Day View: 7 days starting from dayViewAnchor (navigable)
            const dates = [];
            const startYMD = dayViewAnchor.split('-');
            const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);

            for (let i = 0; i < 7; i++) {
                const next = new Date(curr);
                next.setDate(curr.getDate() + i);
                dates.push(getLocalDateStr(next));
            }
            return dates;
        })();

    const handleDateSelect = (date) => {
        // If jumping from calendar, update week view anchor too
        setWeekMonday(getMonday(date));
        setDayViewAnchor(date);
        setSelectedDay(date);
    };

    const handleJumpToToday = () => {
        setWeekMonday(getMonday(today));
        setDayViewAnchor(today);
        setSelectedDay(today);
    };

    // Day View: Navigate the 7-day rail by week
    const handleDayViewNextWeek = () => {
        const startYMD = dayViewAnchor.split('-');
        const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);
        curr.setDate(curr.getDate() + 7);
        const newAnchor = getLocalDateStr(curr);
        setDayViewAnchor(newAnchor);
        setSelectedDay(newAnchor);
    };

    const handleDayViewPrevWeek = () => {
        const startYMD = dayViewAnchor.split('-');
        const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);
        curr.setDate(curr.getDate() - 7);
        const newAnchor = getLocalDateStr(curr);
        setDayViewAnchor(newAnchor);
        setSelectedDay(newAnchor);
    };

    // Week View: Click day column to open in Day View
    const handleWeekDayClick = (date) => {
        setSelectedDay(date);
        setDayViewAnchor(date);
        setViewMode('day');
    };

    const handleNextWeek = () => {
        const startYMD = weekMonday.split('-');
        const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);
        curr.setDate(curr.getDate() + 7);
        setWeekMonday(getLocalDateStr(curr));
    };

    const handlePrevWeek = () => {
        const startYMD = weekMonday.split('-');
        const curr = new Date(startYMD[0], startYMD[1] - 1, startYMD[2]);
        curr.setDate(curr.getDate() - 7);
        setWeekMonday(getLocalDateStr(curr));
    };

    // HELPER: Parse YYYY-MM-DD as local date (not UTC) to avoid timezone day-shift
    const parseLocalDate = (dateStr) => {
        const [y, m, d] = dateStr.split('-').map(Number);
        return new Date(y, m - 1, d);
    };

    const getDayName = (dateStr) => {
        const date = parseLocalDate(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    };

    const getDayShort = (dateStr) => parseLocalDate(dateStr).toLocaleDateString('en-US', { weekday: 'short' });
    const getDayNum = (dateStr) => parseLocalDate(dateStr).getDate();
    const getMonth = (dateStr) => parseLocalDate(dateStr).toLocaleDateString('en-US', { month: 'short' });
    const getJustDayName = (dateStr) => parseLocalDate(dateStr).toLocaleDateString('en-US', { weekday: 'long' });

    const getDifficultyColor = (diff) => {
        if (diff === 'hard') return 'var(--hard-color)';
        if (diff === 'medium') return 'var(--medium-color)';
        return 'var(--easy-color)';
    };

    const inboxTasks = tasks.filter(t => t.inInbox && !t.completed);
    const dayTasks = tasks.filter(t => t.scheduledDate === selectedDay && !t.completed);

    return (
        <div style={{ padding: '0px', paddingBottom: '30px', height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

            {/* Top Stats Row */}
            <div style={{
                display: 'flex',
                gap: isMobile ? '10px' : '20px',
                marginBottom: '20px',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <div style={{ display: 'flex', gap: isMobile ? '10px' : '20px', width: isMobile ? '100%' : 'auto' }}>
                    <div style={{
                        padding: isMobile ? '8px 15px' : '10px 20px',
                        background: '#fff',
                        borderRadius: '20px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                        display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '15px',
                        flex: isMobile ? 1 : 'none'
                    }}>
                        <div style={{ fontSize: isMobile ? '1.2rem' : '1.5rem', background: 'var(--cozy-cream)', width: isMobile ? '35px' : '40px', height: isMobile ? '35px' : '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>🏆</div>
                        <div>
                            <h3 style={{ fontSize: isMobile ? '1rem' : '1.2rem', color: 'var(--text-primary)', margin: 0 }}>{score}</h3>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>Total</p>
                        </div>
                    </div>

                    <div style={{
                        padding: isMobile ? '8px 15px' : '10px 20px',
                        background: '#fff',
                        borderRadius: '20px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                        display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '15px',
                        flex: isMobile ? 1 : 'none'
                    }}>
                        <div style={{ fontSize: isMobile ? '1.2rem' : '1.5rem', background: '#E3F2FD', width: isMobile ? '35px' : '40px', height: isMobile ? '35px' : '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>🎯</div>
                        <div>
                            <h3 style={{ fontSize: isMobile ? '1rem' : '1.2rem', color: 'var(--text-primary)', margin: 0 }}>{dailyScore}</h3>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>Today</p>
                        </div>
                    </div>

                    <div style={{
                        padding: isMobile ? '8px 15px' : '10px 20px',
                        background: '#fff',
                        borderRadius: '20px',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                        display: 'flex', alignItems: 'center', gap: isMobile ? '10px' : '15px',
                        flex: isMobile ? 1 : 'none'
                    }}>
                        <div style={{ fontSize: isMobile ? '1.2rem' : '1.5rem', background: 'rgba(249, 110, 91, 0.2)', width: isMobile ? '35px' : '40px', height: isMobile ? '35px' : '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>🍬</div>
                        <div>
                            <h3 style={{ fontSize: isMobile ? '1rem' : '1.2rem', color: 'var(--text-primary)', margin: 0 }}>{candies.length}</h3>
                            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', margin: 0 }}>Candies</p>
                        </div>
                    </div>
                </div>

                {/* View Switcher & AI */}
                <div style={{ display: 'flex', gap: '15px', width: isMobile ? '100%' : 'auto', justifyContent: isMobile ? 'center' : 'flex-end' }}>
                    <div style={{ background: '#E0E0E0', borderRadius: '25px', padding: '5px', display: 'flex', gap: '5px' }}>
                        <button
                            onClick={() => setViewMode('day')}
                            style={{
                                padding: isMobile ? '6px 15px' : '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold',
                                background: viewMode === 'day' ? '#FFF' : 'transparent',
                                boxShadow: viewMode === 'day' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none',
                                color: '#333',
                                fontSize: isMobile ? '0.8rem' : '0.9rem'
                            }}>Day View</button>
                        <button
                            onClick={() => setViewMode('week')}
                            style={{
                                padding: isMobile ? '6px 15px' : '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontWeight: 'bold',
                                background: viewMode === 'week' ? '#FFF' : 'transparent',
                                boxShadow: viewMode === 'week' ? '0 2px 5px rgba(0,0,0,0.1)' : 'none',
                                color: '#333',
                                fontSize: isMobile ? '0.8rem' : '0.9rem'
                            }}>Week View</button>
                    </div>
                </div>
            </div>


            {/* Main Workspace */}
            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '20px',
                flex: 1, // Take remaining height
                minHeight: 0, // Critical for nested scroll
                overflow: 'hidden',
                paddingBottom: '0px'
            }}>

                {/* 1. Inbox Area (Hidden in Week View to save space? Or kept on side? User asked for entire screen for weekly view, implies hiding inbox or making it small. Keeping it for drag-drop flow is usually essential though. Let's keep it but maybe narrower or collapsible if needed. Actually user "use the entire screen for the weekly view" implies Hide Jar AND standard inbox might be distracting. 
                   But how to schedule? Drag from inbox is the main flow. 
                   Let's keep Inbox but maybe in a drawer or just normally, expecting the Zen Mode to give enough width (70% -> 100%).
                */}
                {viewMode === 'day' && (
                    <div style={{
                        background: 'rgba(255,255,255,0.6)',
                        borderRadius: '30px',
                        padding: isMobile ? '15px' : '20px',
                        display: 'flex',
                        flexDirection: 'column',
                        boxShadow: 'inset 0 0 20px rgba(255,255,255,0.5)',
                        border: '1px solid rgba(255,255,255,0.8)',
                        flex: isMobile ? '1 1 100%' : '1 1 350px',
                        width: isMobile ? '100%' : '350px',
                        height: isMobile ? 'auto' : '100%',
                        maxHeight: isMobile ? '600px' : '100%',
                        minHeight: 0, // Prevent flex blowout
                        overflow: 'hidden',
                        boxSizing: 'border-box'
                    }}>
                        <h3 style={{ marginBottom: '15px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ background: '#C8E6C9', padding: '5px 10px', borderRadius: '15px' }}>📥 Inbox</span>
                        </h3>
                        <div style={{ marginBottom: '15px' }}>
                            <TaskCreator placeholder="Add un-scheduled tasks..." />
                        </div>

                        <div style={{ marginTop: '20px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', paddingRight: '5px' }}>
                            {inboxTasks.length === 0 && (
                                <p style={{ opacity: 0.5, textAlign: 'center', fontSize: '0.9rem', marginTop: '40px' }}>Your mind is clear.</p>
                            )}
                            {inboxTasks.map(task => (
                                <div
                                    key={task.id}
                                    draggable
                                    onDragStart={(e) => {
                                        e.dataTransfer.setData('taskId', task.id);
                                        e.dataTransfer.effectAllowed = 'move';
                                    }}
                                    style={{
                                        padding: '15px',
                                        background: '#fff',
                                        borderRadius: '16px',
                                        borderLeft: `4px solid ${getDifficultyColor(task.difficulty)}`,
                                        fontSize: '0.9rem',
                                        boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
                                        cursor: 'grab',
                                        userSelect: 'none'
                                    }}>
                                    <div style={{ marginBottom: '8px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '5px' }}>
                                        <span style={{ wordBreak: 'break-word', flex: 1 }}>{task.title}</span>
                                        {task.recurrence && task.recurrence !== 'none' && <span style={{ fontSize: '0.8rem', marginLeft: '5px', flexShrink: 0 }}>Let's 🔁</span>}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (task.recurrence && task.recurrence !== 'none') {
                                                    setDeletingTask(task);
                                                } else {
                                                    if (window.confirm('Delete this task?')) deleteTask(task.id);
                                                }
                                            }}
                                            title="Delete Task"
                                            style={{ background: 'transparent', border: 'none', color: '#EF5350', cursor: 'pointer', fontSize: '1.1rem', padding: '0 5px', zIndex: 10, position: 'relative', flexShrink: 0 }}
                                        >✕</button>
                                    </div>
                                    <button
                                        onClick={() => scheduleTask(task.id, selectedDay)}
                                        style={{
                                            fontSize: '0.75rem',
                                            padding: '6px 12px',
                                            background: 'var(--cozy-peach)',
                                            color: 'var(--text-primary)',
                                            borderRadius: '12px',
                                            fontWeight: '600',
                                            width: '100%'
                                        }}
                                    >
                                        Plan for {new Date(selectedDay).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}


                {/* 2. Planning Area (Day or Week) */}
                <div style={{
                    flex: '2 1 300px', // Allow shrinking/growing
                    display: 'flex',
                    flexDirection: isMobile ? 'column' : 'row',
                    gap: isMobile ? '5px' : '15px',
                    height: isMobile ? 'auto' : '100%',
                    minHeight: 0, // Prevent flex blowout
                    overflow: isMobile ? 'visible' : 'hidden'
                }}>

                    {/* Timeline Rail - Only show in Day Mode */}
                    {viewMode === 'day' && (
                        <div
                            ref={dateRailRef}
                            style={{
                                display: 'flex',
                                flexDirection: isMobile ? 'row' : 'column',
                                gap: isMobile ? '5px' : '10px',
                                alignItems: 'center',
                                justifyContent: isMobile ? 'space-between' : 'center',
                                padding: isMobile ? '5px' : '20px 0',
                                width: isMobile ? '100%' : '70px',
                                height: isMobile ? 'auto' : '100%',
                                position: 'relative',
                                flexShrink: 0,
                                overflowX: isMobile ? 'visible' : 'hidden',
                                overflowY: isMobile ? 'hidden' : 'auto',
                                scrollbarWidth: 'none',
                                background: 'rgba(255,255,255,0.3)',
                                borderRadius: isMobile ? '15px' : '35px',
                                boxSizing: 'border-box'
                            }}
                        >
                            {!isMobile && <div style={{ position: 'absolute', top: '10px', bottom: '10px', left: '50%', width: '2px', background: 'var(--cozy-peach)', opacity: 0.5, zIndex: 0 }}></div>}

                            {/* Prev Week Arrow */}
                            <button
                                onClick={handleDayViewPrevWeek}
                                title="Previous week"
                                style={{
                                    width: isMobile ? '32px' : '40px', height: isMobile ? '32px' : '40px', borderRadius: '50%',
                                    background: '#F5F5F5', color: '#555',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: isMobile ? '0.9rem' : '1rem', border: '1px solid #E0E0E0',
                                    cursor: 'pointer', zIndex: 2, flexShrink: 0,
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {isMobile ? '←' : '↑'}
                            </button>

                            <div
                                title="Calendar"
                                style={{
                                    width: '50px', height: '50px', borderRadius: '50%',
                                    background: '#333', color: '#fff',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '1.2rem', marginBottom: '5px',
                                    boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                                    zIndex: 2
                                }}
                            >
                                📅
                            </div>


                            {upcomingDates.map((date, idx) => {
                                const isSelected = selectedDay === date;
                                const hasTasks = tasks.some(t => t.scheduledDate === date && !t.completed);
                                const isFirstOfMonth = idx === 0 || parseLocalDate(date).getDate() === 1;

                                return (
                                    <div key={date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px', position: 'relative', zIndex: 5 }}>
                                        <button
                                            onClick={() => setSelectedDay(date)}
                                            style={{
                                                width: isMobile ? '38px' : '45px',
                                                height: isMobile ? '38px' : '45px',
                                                borderRadius: '50%',
                                                background: isSelected ? 'var(--accent-color)' : '#fff',
                                                color: isSelected ? '#fff' : 'var(--text-primary)',
                                                boxShadow: isSelected ? '0 5px 15px rgba(253, 121, 121, 0.4)' : '0 2px 5px rgba(0,0,0,0.05)',
                                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                                                zIndex: 5,
                                                position: 'relative',
                                                transition: 'all 0.2s ease',
                                                border: isSelected ? 'none' : '1px solid rgba(0,0,0,0.05)',
                                                flexShrink: 0
                                            }}
                                        >
                                            <span style={{ fontSize: isMobile ? '0.5rem' : '0.6rem', fontWeight: 'bold', opacity: isSelected ? 0.9 : 0.6 }}>{getDayShort(date)}</span>
                                            <span style={{ fontSize: isMobile ? '0.8rem' : '0.9rem', fontWeight: 'bold' }}>{getDayNum(date)}</span>
                                            {hasTasks && !isSelected && <div style={{ position: 'absolute', top: '0', right: '0', width: isMobile ? '6px' : '8px', height: isMobile ? '6px' : '8px', background: 'var(--cozy-red)', borderRadius: '50%' }} />}
                                        </button>
                                    </div>
                                );
                            })}

                            {/* Next Week Arrow */}
                            <button
                                onClick={handleDayViewNextWeek}
                                title="Next week"
                                style={{
                                    width: isMobile ? '32px' : '40px', height: isMobile ? '32px' : '40px', borderRadius: '50%',
                                    background: '#F5F5F5', color: '#555',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: isMobile ? '0.9rem' : '1rem', border: '1px solid #E0E0E0',
                                    cursor: 'pointer', zIndex: 2, flexShrink: 0,
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                {isMobile ? '→' : '↓'}
                            </button>
                        </div>
                    )}


                    {viewMode === 'day' ? (
                        // Standard Day View
                        <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                const taskId = e.dataTransfer.getData('taskId');
                                if (taskId) scheduleTask(parseInt(taskId, 10), selectedDay);
                            }}
                            style={{
                                background: '#fff',
                                borderRadius: '30px',
                                padding: '25px',
                                flex: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
                                position: 'relative',
                                overflow: 'hidden'
                            }}>
                            {/* Decorative Circle */}
                            <div style={{
                                position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', borderRadius: '50%', background: 'var(--cozy-cream)', zIndex: 0
                            }}></div>

                            <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                    <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>{getDayName(selectedDay)}</h2>
                                    <span style={{ fontSize: '0.8rem', background: '#F5F5F5', padding: '5px 15px', borderRadius: '20px' }}>{dayTasks.length} planned</span>
                                </div>

                                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {/* Daily Self-Care Card */}
                                    <div
                                        onClick={() => setMode('DAILY')}
                                        style={{
                                            padding: '14px',
                                            background: isDailyComplete
                                                ? 'rgba(105,240,174,0.1)'
                                                : 'linear-gradient(135deg, rgba(255,249,196,0.5) 0%, rgba(255,224,178,0.3) 100%)',
                                            borderRadius: '16px',
                                            borderLeft: `4px solid ${isDailyComplete ? 'var(--easy-color)' : '#FFB74D'}`,
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '10px',
                                            transition: 'all 0.2s ease'
                                        }}
                                    >
                                        <span style={{ fontSize: '1.1rem' }}>{isDailyComplete ? '✅' : '✨'}</span>
                                        <div style={{ flex: 1 }}>
                                            <span style={{
                                                fontWeight: '600',
                                                fontSize: '0.95rem',
                                                color: 'var(--text-primary)',
                                                textDecoration: isDailyComplete ? 'line-through' : 'none',
                                                opacity: isDailyComplete ? 0.5 : 1
                                            }}>Daily</span>
                                            <div style={{ fontSize: '0.7rem', opacity: 0.6 }}>
                                                {(() => {
                                                    const all = [...dailySchedule, ...dailyTodayTasks];
                                                    const done = all.filter(t => dailyCompletions[t.id]).length;
                                                    return all.length === 0 ? 'Set up routine' : `${done}/${all.length}`;
                                                })()}
                                            </div>
                                        </div>
                                        <span style={{ fontSize: '0.7rem', opacity: 0.5 }}>→</span>
                                    </div>

                                    {dayTasks.length === 0 && (
                                        <div style={{ padding: '30px', textAlign: 'center', border: '2px dashed #EEE', borderRadius: '20px', color: '#9E9E9E', fontSize: '0.9rem' }}>
                                            Drag items here or add new ones to plan your day.
                                        </div>
                                    )}

                                    {dayTasks.map(task => (
                                        <div key={task.id}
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
                                                if (draggedId) {
                                                    reorderTask(parseInt(draggedId, 10), task.id);
                                                }
                                                setDragOverId(null);
                                            }}
                                            style={{
                                                padding: '15px',
                                                background: '#FAFAFA',
                                                borderRadius: '20px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                borderTop: dragOverId === task.id ? '3px solid var(--accent-color)' : '3px solid transparent',
                                                cursor: 'grab',
                                                transition: 'all 0.15s ease'
                                            }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                                                <button
                                                    onClick={() => completeTask(task.id)}
                                                    title="Complete Task"
                                                    style={{
                                                        width: '24px', height: '24px',
                                                        borderRadius: '50%',
                                                        border: `2px solid ${getDifficultyColor(task.difficulty)}`,
                                                        background: 'transparent',
                                                        cursor: 'pointer',
                                                        flexShrink: 0
                                                    }}
                                                ></button>
                                                <div style={{ flex: 1, minWidth: 0 }}>
                                                    <span style={{ fontWeight: '600', fontSize: '1rem', color: 'var(--text-primary)', wordBreak: 'break-word', display: 'block' }}>{task.title}</span>
                                                    <div style={{ fontSize: '0.75rem', opacity: 0.6, display: 'flex', gap: '10px' }}>
                                                        {task.scheduledTime && <span>⏰ {task.scheduledTime}</span>}
                                                    </div>
                                                </div>
                                                {task.recurrence && task.recurrence !== 'none' && <span style={{ fontSize: '0.7rem', color: 'var(--accent-color)', fontWeight: 'bold', flexShrink: 0 }}>🔁</span>}
                                            </div>
                                            <div style={{ display: 'flex', gap: '5px', flexShrink: 0, marginLeft: '10px' }}>
                                                <button onClick={() => moveTaskToInbox(task.id)} style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#FFF', border: '1px solid #EEE' }}>🔙</button>
                                                <button
                                                    onClick={() => {
                                                        if (task.recurrence && task.recurrence !== 'none') {
                                                            setDeletingTask(task);
                                                        } else {
                                                            if (window.confirm('Delete this task?')) deleteTask(task.id);
                                                        }
                                                    }}
                                                    style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#FFEBEE', color: '#D32F2F', border: 'none', cursor: 'pointer', zIndex: 10, position: 'relative' }}
                                                >✕</button>
                                            </div>
                                        </div>
                                    ))}

                                    <div style={{ marginTop: 'auto' }}>
                                        <TaskCreator defaultDate={selectedDay} placeholder={`Plan for ${new Date(selectedDay).getDate()}...`} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        // WEEKLY VIEW
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>

                            {/* Navigation Header */}
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: isMobile ? '5px' : '0 10px',
                                gap: '10px',
                                flexWrap: 'wrap' // Prevent clipping on smaller screens
                            }}>
                                <div style={{
                                    display: 'flex',
                                    justifyContent: isMobile ? 'space-between' : 'center',
                                    alignItems: 'center',
                                    gap: isMobile ? '10px' : '20px',
                                    flex: isMobile ? '1 1 100%' : '1 1 auto',
                                    order: isMobile ? 2 : 1
                                }}>
                                    <button onClick={handlePrevWeek} style={{ background: '#FFF', border: '1px solid #DDD', borderRadius: '10px', padding: isMobile ? '8px' : '5px 12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>{isMobile ? '←' : '← Prev Week'}</button>
                                    <h2 style={{ fontSize: isMobile ? '0.9rem' : '1.1rem', margin: 0, fontWeight: '800', textAlign: 'center', color: 'var(--text-primary)' }}>
                                        {isMobile ? `${getDayName(weekMonday).split(' ')[0]} - ${getDayName(upcomingDates[6]).split(' ')[0]}` : `${getDayShort(weekMonday)}, ${getDayNum(weekMonday)} - ${getDayShort(upcomingDates[6])}, ${getDayNum(upcomingDates[6])}`}
                                    </h2>
                                    <button onClick={handleNextWeek} style={{ background: '#FFF', border: '1px solid #DDD', borderRadius: '10px', padding: isMobile ? '8px' : '5px 12px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.8rem' }}>{isMobile ? '→' : 'Next Week →'}</button>
                                </div>
                                <button onClick={handleJumpToToday} style={{
                                    background: 'var(--accent-color)',
                                    color: '#FFF', border: 'none',
                                    borderRadius: '10px',
                                    padding: isMobile ? '8px 15px' : '8px 20px',
                                    fontWeight: 'bold', cursor: 'pointer',
                                    fontSize: '0.9rem',
                                    order: isMobile ? 1 : 2,
                                    boxShadow: '0 2px 8px rgba(249, 110, 91, 0.3)'
                                }}>
                                    Jump to Today
                                </button>
                            </div>

                            {/* 7-Column Grid */}
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: isMobile ? '1fr' : 'repeat(7, 1fr)',
                                gridTemplateRows: isMobile ? 'auto' : '1fr',
                                gap: '15px',
                                height: isMobile ? 'auto' : '100%',
                                overflowX: isMobile ? 'visible' : 'hidden',
                                overflowY: isMobile ? 'visible' : 'hidden',
                                paddingBottom: isMobile ? '20px' : '0',
                                scrollSnapType: 'none'
                            }}>
                                {upcomingDates.map((date, idx) => {
                                    const tasksForDay = tasks.filter(t => t.scheduledDate === date && !t.completed);
                                    const isToday = today === date; // USE CONTEXT TODAY

                                    return (
                                        <div
                                            key={date}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                e.preventDefault();
                                                const taskId = e.dataTransfer.getData('taskId');
                                                if (taskId) scheduleTask(parseInt(taskId, 10), date);
                                            }}
                                            style={{
                                                background: isToday ? 'var(--cozy-cream)' : '#FFF',
                                                borderRadius: '15px',
                                                borderTop: `4px solid ${isToday ? 'var(--accent-color)' : '#EEE'}`,
                                                padding: '10px',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                                                minWidth: isMobile ? '150px' : '120px',
                                                minHeight: 0,
                                                position: 'relative', // Anchor for popup
                                                overflow: 'visible', // Allow popup to exceed bounds if needed (though we aim to overlay internally)
                                                scrollSnapAlign: 'start'
                                            }}>
                                            <div
                                                onClick={() => handleWeekDayClick(date)}
                                                style={{ textAlign: 'center', marginBottom: '10px', paddingBottom: '5px', borderBottom: '1px solid #F5F5F5', cursor: 'pointer', transition: 'opacity 0.2s' }}
                                                title="Click to open in Day View"
                                            >
                                                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#757575', textTransform: 'uppercase' }}>{getJustDayName(date)}</div>
                                                <div style={{ fontSize: '1.2rem', fontWeight: '900', color: isToday ? 'var(--accent-color)' : '#333' }}>{parseLocalDate(date).getDate()}</div>
                                            </div>

                                            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {/* Daily Self-Care Mini Card */}
                                                <div
                                                    onClick={() => setMode('DAILY')}
                                                    style={{
                                                        padding: '8px',
                                                        background: isDailyComplete ? 'rgba(105,240,174,0.12)' : 'rgba(255,249,196,0.5)',
                                                        borderRadius: '8px',
                                                        borderLeft: `3px solid ${isDailyComplete ? 'var(--easy-color)' : '#FFB74D'}`,
                                                        fontSize: '0.8rem',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <div style={{
                                                        fontWeight: 'bold',
                                                        whiteSpace: 'nowrap',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        textDecoration: isDailyComplete ? 'line-through' : 'none',
                                                        opacity: isDailyComplete ? 0.5 : 1
                                                    }}>
                                                        {isDailyComplete ? '✅' : '✨'} Daily
                                                    </div>
                                                </div>
                                                {tasksForDay.map(task => (
                                                    <div key={task.id} style={{
                                                        padding: '8px',
                                                        background: '#FAFAFA',
                                                        borderRadius: '8px',
                                                        borderLeft: `3px solid ${getDifficultyColor(task.difficulty)}`,
                                                        borderTop: dragOverId === task.id ? '2px solid var(--accent-color)' : '2px solid transparent',
                                                        fontSize: '0.8rem',
                                                        cursor: 'grab',
                                                        userSelect: 'none',
                                                        transition: 'border-top 0.15s ease',
                                                        position: 'relative'
                                                    }}
                                                        draggable
                                                        onDragStart={(e) => {
                                                            e.dataTransfer.setData('taskId', task.id);
                                                            e.dataTransfer.setData('reorderTaskId', String(task.id));
                                                            e.dataTransfer.effectAllowed = 'move';
                                                        }}
                                                        onDragOver={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            setDragOverId(task.id);
                                                        }}
                                                        onDragLeave={() => setDragOverId(null)}
                                                        onDrop={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            const draggedId = e.dataTransfer.getData('reorderTaskId');
                                                            if (draggedId) {
                                                                reorderTask(parseInt(draggedId, 10), task.id);
                                                            }
                                                            setDragOverId(null);
                                                        }}
                                                        onClick={() => {
                                                            if (window.confirm('Complete this task?')) completeTask(task.id);
                                                        }}
                                                        title={task.title}
                                                    >
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '4px' }}>
                                                            <div style={{ fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{task.title}</div>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    if (task.recurrence && task.recurrence !== 'none') {
                                                                        setDeletingTask(task);
                                                                    } else {
                                                                        if (window.confirm('Delete this task?')) deleteTask(task.id);
                                                                    }
                                                                }}
                                                                style={{
                                                                    background: 'transparent',
                                                                    border: 'none',
                                                                    color: '#EF5350',
                                                                    cursor: 'pointer',
                                                                    fontSize: '0.8rem',
                                                                    padding: '0 2px',
                                                                    fontWeight: 'bold',
                                                                    lineHeight: 1
                                                                }}
                                                            >✕</button>
                                                        </div>
                                                        {task.recurrence && task.recurrence !== 'none' && <div style={{ fontSize: '0.6rem', textAlign: 'right', marginTop: '2px' }}>🔁</div>}
                                                    </div>
                                                ))}
                                                {tasksForDay.length === 0 && (
                                                    <div style={{ fontSize: '0.7rem', color: '#BBB', textAlign: 'center', marginTop: '10px' }}>Empty</div>
                                                )}
                                            </div>
                                            {activeAddingDate === date ? (
                                                <>
                                                    {/* Backdrop for explicit close click */}
                                                    <div
                                                        onClick={() => setActiveAddingDate(null)}
                                                        style={{ position: 'fixed', inset: 0, zIndex: 90, background: 'rgba(0,0,0,0.5)', transition: 'background 0.2s' }}
                                                    />
                                                    <div style={{
                                                        position: 'fixed',
                                                        top: '50%',
                                                        left: '50%',
                                                        transform: 'translate(-50%, -50%)',
                                                        width: '90%',
                                                        maxWidth: '400px',
                                                        zIndex: 100,
                                                        animation: 'popIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                                                    }}>
                                                        <div style={{
                                                            background: '#fff',
                                                            borderRadius: '20px',
                                                            boxShadow: '0 15px 40px rgba(0,0,0,0.25)',
                                                            border: '1px solid var(--accent-color)',
                                                            position: 'relative',
                                                            paddingTop: '35px' // Space for close button
                                                        }}>
                                                            <button
                                                                onClick={() => setActiveAddingDate(null)}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '10px',
                                                                    right: '10px',
                                                                    background: '#F5F5F5',
                                                                    border: 'none',
                                                                    borderRadius: '50%',
                                                                    width: '24px',
                                                                    height: '24px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    cursor: 'pointer',
                                                                    color: '#666',
                                                                    fontWeight: 'bold',
                                                                    zIndex: 10
                                                                }}
                                                            >✕</button>
                                                            <TaskCreator
                                                                defaultDate={date}
                                                                onTaskAdded={() => setActiveAddingDate(null)}
                                                                onCancel={() => setActiveAddingDate(null)}
                                                                placeholder="+ Add task..."
                                                            />
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <button
                                                    onClick={() => setActiveAddingDate(date)}
                                                    style={{ width: '100%', border: '1px dashed #DDD', background: 'transparent', color: '#AAA', borderRadius: '5px', cursor: 'pointer', fontSize: '0.9rem', padding: '8px' }}
                                                >
                                                    + Add Task
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            <style>{`
                                @keyframes popIn {
                                    from { transform: scale(0.9); opacity: 0; }
                                    to { transform: scale(1); opacity: 1; }
                                }
                            `}</style>
                        </div>
                    )}
                </div>
            </div>

            {/* Deletion Choice Modal */}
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

            <CalendarModal
                isOpen={isCalendarOpen}
                onClose={() => setIsCalendarOpen(false)}
                onDateSelect={handleDateSelect}
                tasks={tasks}
            />


        </div >
    );
};

export default ManagerMode;
