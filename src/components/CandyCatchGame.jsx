import { useState, useEffect, useRef } from 'react';

const CandyCatchGame = ({ onComplete }) => {
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);

    // Game State Refs (for animation loop)
    const gameState = useRef({
        playerX: 150,
        candies: [],
        score: 0,
        lastSpawn: 0,
        animationId: null
    });

    useEffect(() => {
        const handleMouseMove = (e) => {
            if (!canvasRef.current || !gameStarted) return;
            const rect = canvasRef.current.getBoundingClientRect();
            let x = e.clientX - rect.left;
            // Clamp
            if (x < 30) x = 30;
            if (x > 270) x = 270;
            gameState.current.playerX = x;
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [gameStarted]);

    const startGame = () => {
        setGameStarted(true);
        setScore(0);
        setGameOver(false);
        gameState.current = {
            playerX: 150,
            candies: [],
            score: 0,
            lastSpawn: 0,
            animationId: null
        };
        loop();
    };

    const loop = (timestamp) => {
        if (!canvasRef.current) return;
        const ctx = canvasRef.current.getContext('2d');
        const state = gameState.current;

        // Clear
        ctx.clearRect(0, 0, 300, 400);

        // Spawn Candy
        if (!state.lastSpawn || (timestamp - state.lastSpawn > 1000)) {
            state.candies.push({
                x: Math.random() * 260 + 20,
                y: -20,
                type: ['🍬', '🍭', '🍫'][Math.floor(Math.random() * 3)],
                speed: Math.random() * 2 + 2
            });
            state.lastSpawn = timestamp;
        }

        // Update & Draw Candies
        for (let i = state.candies.length - 1; i >= 0; i--) {
            const candy = state.candies[i];
            candy.y += candy.speed;

            // Draw
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(candy.type, candy.x, candy.y);

            // Catch Collision
            // Jar is at bottom 350, width approx 60
            if (candy.y > 340 && candy.y < 360 && Math.abs(candy.x - state.playerX) < 40) {
                state.score += 1;
                setScore(state.score);
                state.candies.splice(i, 1); // Remove caught
            }
            // Missed
            else if (candy.y > 410) {
                state.candies.splice(i, 1);
            }
        }

        // Draw Player (Jar)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        // Simple U shape
        const px = state.playerX;
        ctx.moveTo(px - 30, 340);
        ctx.lineTo(px - 30, 380);
        ctx.arc(px, 380, 30, Math.PI, 0, true); // Bottom curve
        ctx.lineTo(px + 30, 340);
        ctx.stroke();
        ctx.fill();

        if (state.score >= 10 && !gameOver) {
            setGameOver(true);
            cancelAnimationFrame(state.animationId);
            onComplete && onComplete();
            return;
        }

        state.animationId = requestAnimationFrame(loop);
    };

    useEffect(() => {
        return () => cancelAnimationFrame(gameState.current.animationId);
    }, []);

    return (
        <div style={{ textAlign: 'center' }}>
            {!gameStarted && !gameOver && (
                <div style={{ padding: '40px' }}>
                    <h3>🍬 Candy Catch</h3>
                    <p>Catch 10 candies to unwind!</p>
                    <button
                        onClick={startGame}
                        style={{
                            padding: '10px 30px', fontSize: '1.2rem',
                            background: 'var(--accent-color)', color: '#fff',
                            border: 'none', borderRadius: '30px', cursor: 'pointer'
                        }}
                    >
                        Start
                    </button>
                    <button
                        onClick={onComplete} // Exit
                        style={{
                            display: 'block', margin: '20px auto',
                            background: 'transparent', border: 'none', textDecoration: 'underline', cursor: 'pointer'
                        }}
                    >
                        Exit
                    </button>
                    <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>Catch 10 items to win!</p>
                </div>
            )}

            {gameStarted && !gameOver && (
                <div style={{ position: 'relative' }}>
                    <h3 style={{ position: 'absolute', top: 10, left: 0, width: '100%', pointerEvents: 'none' }}>Score: {score}/10</h3>
                    <button
                        onClick={() => { setGameOver(true); onComplete && onComplete(); }}
                        style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '5px', padding: '5px', cursor: 'pointer' }}
                    >✕</button>
                    <canvas
                        ref={canvasRef}
                        width={300}
                        height={400}
                        style={{ background: 'rgba(0,0,0,0.1)', borderRadius: '20px', cursor: 'pointer' }}
                    />
                </div>
            )}

            {gameOver && (
                <div style={{ padding: '40px' }}>
                    <h3>🎉 Unwound!</h3>
                    <p>Good job!</p>
                </div>
            )}
        </div>
    );
};

export default CandyCatchGame;
