import { useState } from 'react';
import { useGame } from '../context/GameContext';

const BrainDump = () => {
    const { stickyNotes, addStickyNote, updateStickyNote, deleteStickyNote } = useGame();

    const handleAddNote = () => {
        const colors = ['#FFF9C4', '#FFCCBC', '#B3E5FC', '#DCEDC8', '#E1BEE7'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        addStickyNote('', randomColor);
    };

    return (
        <div style={{ padding: '20px', height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <div>
                    <h2 style={{ fontSize: '2.5rem', margin: 0, color: 'var(--text-primary)' }}>Brain Dump</h2>
                    <p style={{ opacity: 0.6, fontSize: '1rem' }}>Unload your thoughts. We'll keep them safe.</p>
                </div>
                <button
                    onClick={handleAddNote}
                    style={{
                        padding: '12px 24px',
                        background: 'var(--accent-color)',
                        color: '#FFF',
                        border: 'none',
                        borderRadius: '30px',
                        fontWeight: 'bold',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        boxShadow: 'var(--task-shadow)',
                        display: 'flex', alignItems: 'center', gap: '8px'
                    }}
                >
                    + New Note
                </button>
            </div>

            <div style={{
                columns: '250px',
                columnGap: '20px',
                paddingBottom: '50px'
            }}>
                {stickyNotes.length === 0 && (
                    <div style={{ textAlign: 'center', opacity: 0.5, padding: '50px', columnSpan: 'all' }}>
                        Your mind is clear. Click "+ New Note" to jot something down.
                    </div>
                )}

                {stickyNotes.map(note => (
                    <div key={note.id} style={{
                        background: note.color,
                        padding: '20px',
                        borderRadius: '12px',
                        boxShadow: '0 8px 25px rgba(0,0,0,0.08)',
                        transform: `rotate(${note.rotation}deg)`,
                        transition: 'transform 0.2s, background 0.2s',
                        position: 'relative',
                        minHeight: '180px',
                        height: 'fit-content', // Essential for expansion
                        display: 'flex', flexDirection: 'column',
                        breakInside: 'avoid',
                        marginBottom: '20px'
                    }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.02) rotate(0deg)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = `rotate(${note.rotation}deg)`}
                    >
                        <textarea
                            value={note.text}
                            onChange={(e) => {
                                updateStickyNote(note.id, { text: e.target.value });
                            }}
                            placeholder="Type here..."
                            ref={(el) => {
                                if (el) {
                                    el.style.height = 'auto';
                                    el.style.height = el.scrollHeight + 'px';
                                }
                            }}
                            style={{
                                width: '100%',
                                display: 'block',
                                background: 'transparent',
                                border: 'none',
                                resize: 'none',
                                overflow: 'hidden',
                                fontFamily: 'inherit',
                                fontSize: '1.1rem',
                                color: '#333',
                                outline: 'none',
                                lineHeight: '1.5',
                                minHeight: '100px'
                            }}
                        />

                        <button
                            onClick={() => deleteStickyNote(note.id)}
                            style={{
                                position: 'absolute', bottom: '10px', right: '10px',
                                background: 'white', border: 'none', opacity: 0.7,
                                width: '25px', height: '25px', borderRadius: '50%',
                                cursor: 'pointer', fontSize: '1rem', display: 'flex',
                                alignItems: 'center', justifyContent: 'center'
                            }}
                            title="Delete Note"
                        >
                            🗑️
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BrainDump;
