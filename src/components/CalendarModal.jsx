import { useState } from 'react';

const CalendarModal = ({ isOpen, onClose, onDateSelect, tasks }) => {
    if (!isOpen) return null;

    const [year] = useState(new Date().getFullYear());
    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const getDaysInMonth = (monthIndex) => {
        return new Date(year, monthIndex + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (monthIndex) => {
        return new Date(year, monthIndex, 1).getDay();
    };

    const handleDateClick = (monthIndex, day) => {
        const date = new Date(year, monthIndex, day);
        const dateStr = date.toISOString().split('T')[0];
        onDateSelect(dateStr);
        onClose();
    };

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            background: 'rgba(255, 255, 255, 0.95)',
            zIndex: 2000,
            display: 'flex', flexDirection: 'column',
            padding: '40px',
            boxSizing: 'border-box',
            overflowY: 'auto'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--text-primary)' }}>{year} Overview</h2>
                <button
                    onClick={onClose}
                    style={{
                        padding: '10px 20px',
                        fontSize: '1.2rem',
                        background: 'rgba(249, 110, 91, 0.1)',
                        color: 'var(--accent-color)',
                        border: 'none',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                    }}
                >
                    Close
                </button>
            </div>

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '30px',
                paddingBottom: '50px'
            }}>
                {months.map((month, monthIndex) => (
                    <div key={month} style={{ background: '#FFF', borderRadius: '20px', padding: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ margin: '0 0 15px 0', color: 'var(--accent-color)' }}>{month}</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '5px' }}>
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                                <div key={d} style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#BDBDBD', textAlign: 'center' }}>{d}</div>
                            ))}

                            {/* Empty Slots */}
                            {Array.from({ length: getFirstDayOfMonth(monthIndex) }).map((_, i) => (
                                <div key={`empty-${i}`} />
                            ))}

                            {/* Days */}
                            {Array.from({ length: getDaysInMonth(monthIndex) }).map((_, i) => {
                                const day = i + 1;
                                const dateStr = new Date(year, monthIndex, day).toISOString().split('T')[0];
                                // Check if tasks exist for this date
                                const hasTasks = tasks.some(t => t.scheduledDate === dateStr && !t.completed);

                                return (
                                    <button
                                        key={day}
                                        onClick={() => handleDateClick(monthIndex, day)}
                                        style={{
                                            width: '100%', aspectRatio: '1',
                                            background: hasTasks ? 'var(--cozy-cream)' : 'transparent',
                                            border: hasTasks ? '1px solid var(--accent-color)' : 'none',
                                            borderRadius: '20px',
                                            cursor: 'pointer',
                                            fontSize: '0.9rem',
                                            color: 'var(--text-primary)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        {day}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CalendarModal;
