import React from 'react';

const TaskDeletionModal = ({ task, onCancel, onDeleteToday, onDeleteCompletely }) => {
    if (!task) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 2000,
            background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '20px'
        }}>
            <div style={{
                background: '#fff', borderRadius: '30px', padding: '35px',
                maxWidth: '450px', width: '100%', textAlign: 'center',
                boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
                animation: 'popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            }}>
                <div style={{ fontSize: '3rem', marginBottom: '20px' }}>🔁</div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '15px', color: 'var(--text-primary)' }}>Recurring Task</h2>
                <p style={{ color: '#666', marginBottom: '30px', lineHeight: '1.5' }}>
                    "<strong>{task.title}</strong>" is a recurring task.<br /> How would you like to proceed?
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <button
                        onClick={onDeleteToday}
                        style={{
                            padding: '16px', borderRadius: '18px', border: 'none',
                            background: 'var(--cozy-peach)', color: 'var(--text-primary)',
                            fontWeight: '700', cursor: 'pointer', transition: 'transform 0.2s',
                            fontSize: '1rem'
                        }}
                        onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
                        onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                    >
                        Remove for Today (Reschedule)
                    </button>

                    <button
                        onClick={onDeleteCompletely}
                        style={{
                            padding: '16px', borderRadius: '18px', border: '2px solid #FFEBEE',
                            background: '#FFF', color: '#D32F2F',
                            fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s',
                            fontSize: '1rem'
                        }}
                    >
                        Remove Completely
                    </button>

                    <button
                        onClick={onCancel}
                        style={{
                            marginTop: '10px', background: 'transparent', border: 'none',
                            color: '#999', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600'
                        }}
                    >
                        Cancel
                    </button>
                </div>
                <style>{`
                    @keyframes popIn {
                        from { transform: scale(0.9); opacity: 0; }
                        to { transform: scale(1); opacity: 1; }
                    }
                `}</style>
            </div>
        </div>
    );
};

export default TaskDeletionModal;
