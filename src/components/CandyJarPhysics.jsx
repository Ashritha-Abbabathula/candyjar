import { useEffect, useRef } from 'react';
import Matter from 'matter-js';
import { useGame } from '../context/GameContext';
import '../styles/jar.css';

const CandyJarPhysics = () => {
    const { candies } = useGame();
    const sceneRef = useRef(null);
    const engineRef = useRef(null);
    const candiesRef = useRef(new Set());

    useEffect(() => {
        // --- SETUP MATTER.JS ---
        const Engine = Matter.Engine,
            Render = Matter.Render,
            World = Matter.World,
            Bodies = Matter.Bodies,
            Events = Matter.Events;

        const engine = Engine.create({
            positionIterations: 10, // Increase accuracy
            velocityIterations: 10
        });
        engineRef.current = engine;

        const width = 300;
        const height = 360;

        // Update CSS reference
        if (sceneRef.current && sceneRef.current.parentElement) {
            // We can't easily change CSS from here without refs to DOM elements outside
            // But we can ensure the canvas matches
        }

        const render = Render.create({
            element: sceneRef.current,
            engine: engine,
            options: {
                width,
                height,
                wireframes: false,
                background: 'transparent',
                pixelRatio: window.devicePixelRatio
            }
        });

        // --- CUSTOM RENDERER FOR CANDY SPRITES ---
        Events.on(render, 'afterRender', () => {
            const ctx = render.context;
            const bodies = Matter.Composite.allBodies(engine.world);

            bodies.forEach(body => {
                if (body.render.visible && body.circleRadius) {
                    const { x, y } = body.position;
                    const r = body.circleRadius;
                    const angle = body.angle;

                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(angle);

                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.font = `${r * 4.4}px Arial`;

                    // FORCE VISIBILITY: Reset alpha and set a color (emojis usually ignore color but some engines need non-transparent fill)
                    ctx.globalAlpha = 1;
                    ctx.fillStyle = '#000000';

                    let icon = '🍬';
                    if (body.difficulty === 'medium') icon = '🍭';
                    if (body.difficulty === 'hard') icon = '🍫';

                    ctx.fillText(icon, 0, 2);

                    ctx.restore();
                }
            });
        });

        // Helper for darkening color hex
        const adjustColor = (color, amount) => {
            return color; // Simplification: keeps original color if util missing, relies on gradient alpha
        };

        // --- JAR BOUNDARIES ---
        const wallOptions = { isStatic: true, render: { visible: false } };

        // Bounds matched to the new CSS jar dimensions (300x360)
        // REINFORCED WALLS

        const bottom = Bodies.rectangle(width / 2, 380, 1000, 100, { ...wallOptions }); // Huge Floor
        const left = Bodies.rectangle(0, 180, 80, 600, { ...wallOptions }); // Left Wall (x=0, w=80 -> right edge 40)
        const right = Bodies.rectangle(300, 180, 80, 600, { ...wallOptions }); // Right Wall (x=300, w=80 -> left edge 260)

        // Funnel - Adjusted for new walls
        const leftNeck = Bodies.rectangle(60, 50, 60, 200, { isStatic: true, angle: 0.3, render: { visible: false } });
        const rightNeck = Bodies.rectangle(240, 50, 60, 200, { isStatic: true, angle: -0.3, render: { visible: false } });

        World.add(engine.world, [bottom, left, right, leftNeck, rightNeck]);

        const Runner = Matter.Runner;
        const runner = Runner.create();
        Runner.run(runner, engine);
        Render.run(render);

        return () => {
            Render.stop(render);
            World.clear(engine.world);
            Engine.clear(engine);
            if (render.canvas) render.canvas.remove();
            candiesRef.current.clear();
        };
    }, []);

    // --- SYNC CANDIES (Combined Spawner & Reset) ---
    useEffect(() => {
        if (!engineRef.current) return;

        const { World, Bodies, Composite } = Matter;
        const currentWorld = engineRef.current.world;

        // 1. Reset Check: If state is empty, clear the world
        if (candies.length === 0) {
            // Keep walls, remove everything else
            const bodies = Composite.allBodies(currentWorld);
            bodies.forEach(body => {
                if (!body.isStatic) World.remove(currentWorld, body);
            });
            candiesRef.current.clear();
            return;
        }

        // 2. Spawn New Candies
        candies.forEach(c => {
            // Check if we already rendered this candy
            if (!candiesRef.current.has(c.id)) {
                candiesRef.current.add(c.id);

                const radius = c.difficulty === 'hard' ? 24 : c.difficulty === 'medium' ? 18 : 14;

                // Randomize X between 80 and 220 (Safe center zone)
                const x = 80 + Math.random() * 140;
                const y = -30 - Math.random() * 50; // Drop from slightly above visible area for effect

                let color = '#69F0AE'; // Easy Green
                if (c.difficulty === 'medium') color = '#FFD740'; // Med Yellow
                if (c.difficulty === 'hard') color = '#FF5252'; // Hard Red
                if (c.color) color = c.color; // Use stored color if available

                const body = Bodies.circle(x, y, radius, {
                    restitution: 0.5,
                    friction: 0.05,
                    density: 0.002, // Adjust weight
                    difficulty: c.difficulty, // Custom prop for renderer
                    render: {
                        fillStyle: 'transparent', // INVISIBLE PHYSICS BODY
                        strokeStyle: 'transparent',
                        lineWidth: 0
                    },
                    label: c.isMood ? 'mood-candy' : 'candy',
                    id: c.id // Sync physics ID with React ID
                });

                World.add(currentWorld, body);
            }
        });
    }, [candies]);

    return (
        <div className="jarContainer">
            <div className="lid"></div>
            <div className="glassBody">
                <div ref={sceneRef} style={{ width: '100%', height: '100%' }} />
            </div>

            <div style={{
                position: 'absolute',
                bottom: '-60px',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(255,255,255,0.8)',
                padding: '8px 15px',
                borderRadius: '15px',
                display: 'flex',
                gap: '15px',
                boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
                backdropFilter: 'blur(5px)',
                width: 'max-content'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>🍬</span>
                    10
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>🍭</span>
                    20
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.8rem' }}>
                    <span style={{ fontSize: '1.2rem' }}>🍫</span>
                    50
                </div>
            </div>
        </div>
    );
};

export default CandyJarPhysics;
