import { useGame } from '../context/GameContext';
import { useState, useEffect } from 'react';

const DeletedItems = () => {
    const { deletedItems, restoreItem, permanentDelete } = useGame();
    const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 900);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const getTimeLeft = (deletedAt) => {
        const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
        const elapsed = Date.now() - deletedAt;
        const remaining = thirtyDaysInMs - elapsed;
        
        const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
        return `${days} days left`;
    };

    return (
        <div style={{ padding: isMobile ? '20px' : '40px', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ marginBottom: '30px' }}>
                <h2 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--text-primary)' }}>Deleted</h2>
                <p style={{ opacity: 0.6, fontSize: '1rem' }}>Items here will be permanently removed after 30 days.</p>
            </div>

            {deletedItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '100px 0', opacity: 0.5 }}>
                    <span style={{ fontSize: '3rem' }}>🗑️</span>
                    <p>Trash is empty.</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {deletedItems.map(item => (
                        <div key={item.id} style={{
                            background: '#fff',
                            padding: '20px',
                            borderRadius: '20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                            borderLeft: `5px solid ${item.type === 'task' ? 'var(--accent-color)' : item.type === 'goal' ? '#B3E5FC' : item.color || '#DDD'}`
                        }}>
                            <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.4 }}>{item.type}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)', fontWeight: 'bold' }}>{getTimeLeft(item.deletedAt)}</span>
                                </div>
                                <div style={{ fontSize: '1.1rem', marginTop: '5px' }}>{item.title || item.text || "Untitled Note"}</div>
                            </div>
                            
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button 
                                    onClick={() => restoreItem(item.id)}
                                    style={{
                                        padding: '8px 16px',
                                        background: 'var(--bg-secondary)',
                                        color: 'var(--accent-color)',
                                        border: 'none',
                                        borderRadius: '10px',
                                        fontWeight: 'bold',
                                        cursor: 'pointer'
                                    }}
                                >
                                    Restore
                                </button>
                                <button 
                                    onClick={() => permanentDelete(item.id)}
                                    title="Delete Permanently"
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        color: '#EF5350',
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
            )}
        </div>
    );
};

export default DeletedItems;
