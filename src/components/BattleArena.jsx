import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import { RefreshCw } from 'lucide-react';
import { BATTLE_METRICS } from '../constants';

export const BattleArena = ({ authors, avatarMap }) => {
    const playBattleIntro = () => {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioCtx.currentTime;

            // Deep Heavy Impact (Bass)
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(120, now);
            osc1.frequency.exponentialRampToValueAtTime(40, now + 1.5);
            gain1.gain.setValueAtTime(0.6, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start(now);
            osc1.stop(now + 1.5);

            // Metallic Clash (Noise/Hit)
            const bufferSize = audioCtx.sampleRate * 1.5;
            const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const output = noiseBuffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

            const noise = audioCtx.createBufferSource();
            noise.buffer = noiseBuffer;
            const noiseGain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 800;
            noiseGain.gain.setValueAtTime(0.3, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(audioCtx.destination);
            noise.start(now);
            noise.stop(now + 0.8);

            // Ominous Ring (High note)
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.setValueAtTime(80, now);
            osc2.frequency.linearRampToValueAtTime(100, now + 2);
            gain2.gain.setValueAtTime(0.1, now);
            gain2.gain.exponentialRampToValueAtTime(0.001, now + 2);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.start(now);
            osc2.stop(now + 2);

        } catch (e) {
            console.error('Audio fail:', e);
        }
    };

    const [fighter1, setFighter1] = useState(null);
    const [fighter2, setFighter2] = useState(null);
    const [metric, setMetric] = useState(null);
    const [winner, setWinner] = useState(null);
    const [strikeActive, setStrikeActive] = useState(false);
    const [strikePos, setStrikePos] = useState({ x: 0, y: 0 });
    const [isShaking, setIsShaking] = useState(false);
    const [isGlitching, setIsGlitching] = useState(false);
    const [isAscending, setIsAscending] = useState(false);
    const containerRef = useRef(null);
    const nameRef1 = useRef(null);
    const nameRef2 = useRef(null);

    const startBattle = () => {
        if (!authors || authors.length < 2) return;

        const m = BATTLE_METRICS[Math.floor(Math.random() * BATTLE_METRICS.length)];
        const pool = authors.filter(a => a.commits > 2); // Avoid near-empty accounts
        if (pool.length < 2) return;

        let p1 = pool[Math.floor(Math.random() * pool.length)];
        let p2 = pool[Math.floor(Math.random() * pool.length)];

        while (p1.name === p2.name) {
            p2 = pool[Math.floor(Math.random() * pool.length)];
        }

        if (Math.random() < 0.4) {
            playBattleIntro();
        }
        setMetric(m);
        setFighter1(p1);
        setFighter2(p2);

        const val1 = p1[m.key];
        const val2 = p2[m.key];

        if (val1 > val2) setWinner(p1.name);
        else if (val2 > val1) setWinner(p2.name);
        else setWinner('draw');

        // Dynamic multi-explosions and lightning
        setTimeout(() => {
            const winnerRef = val1 > val2 ? nameRef1.current : (val2 > val1 ? nameRef2.current : null);
            const loserRef = val1 > val2 ? nameRef2.current : (val2 > val1 ? nameRef1.current : null);

            if (winnerRef && loserRef) {
                const wRect = winnerRef.getBoundingClientRect();
                const lRect = loserRef.getBoundingClientRect();

                const sx = (wRect.left + wRect.width / 2);
                const sy = (wRect.top + wRect.height / 2);

                const lx = (lRect.left + lRect.width / 2);
                const ly = (lRect.top + lRect.height / 2);

                // Strike the loser
                setStrikePos({ x: lx, y: ly });
                setStrikeActive(true);

                // Random Epic Effects
                const shouldShake = Math.random() < 0.3;
                const shouldGlitch = Math.random() < 0.2;
                const shouldAscend = Math.random() < 0.15;

                if (shouldShake) setIsShaking(true);
                if (shouldGlitch) setIsGlitching(true);
                if (shouldAscend) setIsAscending(true);

                setTimeout(() => {
                    setStrikeActive(false);
                    setIsShaking(false);
                    setIsGlitching(false);
                    setIsAscending(false);
                }, 1000);

                // Multi-burst explosion ONLY for winner's glory
                const scalarOptions = { scalar: 2, shapes: ['circle'], ticks: 40 };

                confetti({
                    particleCount: 100,
                    spread: 360,
                    startVelocity: 45,
                    origin: { x: sx / window.innerWidth, y: sy / window.innerHeight },
                    ...scalarOptions,
                    colors: ['#bc8cff', '#ffffff', '#6272a4']
                });
            }
        }, 300);
    };

    useEffect(() => {
        startBattle();
        // Give a tiny delay for the mount animation/render to stabilize
        setTimeout(() => {
            containerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    }, [authors]);

    if (!fighter1 || !fighter2 || !metric) return null;

    return (
        <div ref={containerRef} className={`battle-container animate-fade-in ${isShaking ? 'effect-shake' : ''} ${isGlitching ? 'effect-glitch' : ''}`}>
            {strikeActive && (
                <div className="lightning-bolt-container lightning-active">
                    <svg width="100%" height="100%" style={{ position: 'absolute' }}>
                        <path
                            className="lightning-path"
                            d={`M ${strikePos.x - 100},0 L ${strikePos.x + 50},${strikePos.y * 0.3} L ${strikePos.x - 50},${strikePos.y * 0.6} L ${strikePos.x},${strikePos.y}`}
                        />
                    </svg>
                </div>
            )}
            <div className="battle-header">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
                    <div className="battle-vs" style={{ position: 'static', width: '50px', height: '50px', fontSize: '1rem', border: '2px solid' }}>
                        <metric.icon size={24} />
                    </div>
                    <h2 style={{ fontSize: '3rem', margin: 0, letterSpacing: '-0.02em', fontWeight: 900 }}>
                        {metric.label} <span style={{ color: 'var(--secondary)', WebkitTextFillColor: 'transparent', WebkitTextStroke: '1px var(--secondary)' }}>Duel</span>
                    </h2>
                </div>
                <div className="card-subtitle" style={{ fontSize: '1.2rem', opacity: 0.9, maxWidth: '600px', margin: '0 auto' }}>
                    {metric.description}
                </div>
            </div>

            <div className="battle-arena">
                <div className={`glass card battle-card ${winner === fighter1.name ? 'winner' : (winner !== 'draw' && winner !== null) ? 'loser' : ''} ${winner === fighter1.name && isAscending ? 'effect-ascension' : ''}`}>
                    <div className="battle-bg">
                        <img
                            src={avatarMap[fighter1.name] || '/default-avatar.png'}
                            alt={fighter1.name}
                            className="battle-pfp-full"
                        />
                    </div>
                    {winner === fighter1.name && <div className="battle-winner-badge">Champion</div>}
                    <div ref={nameRef1} className="battle-author-name">{fighter1.name}</div>
                </div>

                <div className="battle-pillar">
                    <div className={`battle-stat-box ${winner === fighter1.name ? 'winner' : (winner !== 'draw' && winner !== null) ? 'loser' : ''}`}>
                        <div className="battle-stat-val">{(fighter1[metric.key] || 0).toLocaleString()}</div>
                        <div className="battle-stat-label">{metric.label}</div>
                        <metric.icon size={22} color={winner === fighter1.name ? 'var(--secondary)' : 'var(--primary)'} style={{ marginTop: '0.2rem' }} />
                    </div>

                    <div className="battle-vs">VS</div>

                    <div className={`battle-stat-box ${winner === fighter2.name ? 'winner' : (winner !== 'draw' && winner !== null) ? 'loser' : ''}`}>
                        <div className="battle-stat-val">{(fighter2[metric.key] || 0).toLocaleString()}</div>
                        <div className="battle-stat-label">{metric.label}</div>
                        <metric.icon size={22} color={winner === fighter2.name ? 'var(--secondary)' : 'var(--primary)'} style={{ marginTop: '0.2rem' }} />
                    </div>
                </div>

                <div className={`glass card battle-card ${winner === fighter2.name ? 'winner' : (winner !== 'draw' && winner !== null) ? 'loser' : ''} ${winner === fighter2.name && isAscending ? 'effect-ascension' : ''}`}>
                    <div className="battle-bg">
                        <img
                            src={avatarMap[fighter2.name] || '/default-avatar.png'}
                            alt={fighter2.name}
                            className="battle-pfp-full"
                        />
                    </div>
                    {winner === fighter2.name && <div className="battle-winner-badge">Champion</div>}
                    <div ref={nameRef2} className="battle-author-name">{fighter2.name}</div>
                </div>
            </div>

            <button className="battle-refresh-btn" onClick={startBattle}>
                <RefreshCw size={20} /> New Match
            </button>
        </div>
    );
};
