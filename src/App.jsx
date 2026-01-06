import React, { useState, useMemo, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
    Trophy,
    GitCommit,
    PlusCircle,
    MinusCircle,
    Users,
    Terminal,
    Activity,
    Flame,
    Trash2,
    Zap,
    Moon,
    Sun,
    Coffee,
    Calendar,
    Layers,
    HelpCircle,
    AlertTriangle,
    GitMerge,
    Search,
    MessageSquare,
    Clock,
    Eye,
    EyeOff,
    Swords,
    RefreshCw,
    Camera,
    ChevronRight,
    ChevronDown,
    Check,
    Save,
    X,
    Sunrise,
    ArrowUp,
    Wrench,
    RotateCcw,
    Minimize2,
    Code,
    TrendingUp,
    Target,
    Recycle,
    Fingerprint
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    PieChart,
    Pie,
    Cell,
    Legend,
    LabelList
} from 'recharts';
import { format, getHours, getDay, startOfYear, endOfYear, eachMonthOfInterval, startOfMonth } from 'date-fns';


const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{title}</h2>
                    <button className="close-btn" onClick={onClose}>&times;</button>
                </div>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
};

const LeaderboardModal = ({ isOpen, onClose, title, data, renderValue, icon: Icon, unit = '', color }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <div className="leaderboard-modal-content">
            {data.map((item, index) => {
                const rank = index + 1;
                return (
                    <div key={index} className={`leaderboard-item rank-${rank}`}>
                        <div className="leaderboard-rank">
                            {rank <= 3 ? <Trophy size={16} className={`medal medal-${rank}`} /> : `${rank}.`}
                        </div>
                        <div className="leaderboard-name">
                            <span className="truncate-text">{item.name}</span>
                            <div className="badge-container">
                                {item.project && <div className="project-tag">{item.project}</div>}
                                {item.author && <div className="author-tag">{item.author}</div>}
                            </div>
                        </div>
                        <span className="leaderboard-value" style={rank <= 3 ? { color: color || 'var(--primary)' } : {}}>
                            {Icon && <Icon size={16} style={{ marginRight: '8px', opacity: 0.8 }} />}
                            {renderValue(item)} {unit}
                        </span>
                    </div>
                );
            })}
        </div>
    </Modal>
);

const LeaderboardCard = ({ title, icon: Icon, data, renderValue, tooltip, color, unit = '', onExpand, topLimit = 5 }) => {
    const topData = data.slice(0, topLimit);
    return (
        <div className="glass card clickable-card" onClick={onExpand}>
            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                <Icon size={18} color={color} />
                <h3>{title}</h3>
            </div>
            <div className="card-subtitle">{tooltip}</div>
            {topData.map((item, i) => (
                <div key={item.name + i} className="leaderboard-item">
                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                    <div className="author-name">
                        <span className="truncate-text">{item.name}</span>
                        <div className="badge-container">
                            {item.project && <div className="project-tag">{item.project}</div>}
                            {item.author && <div className="author-tag">{item.author}</div>}
                        </div>
                    </div>
                    <div className="stat-value" style={{ color }}>
                        {renderValue(item)} {unit}
                    </div>
                </div>
            ))}
        </div>
    );
};

const AuthorAvatar = ({ authorName, avatarUrl, onUpload, onDelete }) => {
    const fileInputRef = useRef(null);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('avatar', file);
        formData.append('author', authorName);

        try {
            const res = await fetch('http://localhost:3001/api/upload-avatar', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                onUpload(authorName, data.url);
            }
        } catch (err) {
            console.error('Upload failed:', err);
        }
    };

    const handleDelete = async () => {
        try {
            const res = await fetch('http://localhost:3001/api/delete-avatar', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author: authorName })
            });
            const data = await res.json();
            if (data.success) {
                onDelete(authorName);
            }
        } catch (err) {
            console.error('Delete failed:', err);
        }
    };

    return (
        <div className="author-avatar-container">
            <img
                src={avatarUrl || '/default-avatar.png'}
                alt={authorName}
                className="author-card-pfp"
            />
            <div className="avatar-controls-overlay">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    style={{ display: 'none' }}
                />
                <button className="avatar-mini-btn upload" onClick={() => fileInputRef.current?.click()} title="Change Photo">
                    <Camera size={14} />
                </button>
                {avatarUrl && (
                    <button className="avatar-mini-btn delete" onClick={handleDelete} title="Remove Photo">
                        <Trash2 size={14} />
                    </button>
                )}
            </div>
        </div>
    );
};

const AuthorCard = ({ author, isHidden, onToggleHide, onRemoveAlias, avatarUrl, onAvatarUpload, onAvatarDelete }) => (
    <div className={`identity-card ${isHidden ? 'hidden-identity' : ''}`}>
        <div className="identity-header">
            <AuthorAvatar
                authorName={author.name}
                avatarUrl={avatarUrl}
                onUpload={onAvatarUpload}
                onDelete={onAvatarDelete}
            />
            <div className="author-info-main">
                <div className="author-name">{author.name}</div>
                <div className="badge">{author.aliases.length + 1} identities</div>
            </div>
            <button
                className={`hide-toggle-btn ${isHidden ? 'is-hidden' : ''}`}
                onClick={() => onToggleHide(author.name)}
                title={isHidden ? 'Show in stats' : 'Hide from stats'}
            >
                {isHidden ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
        </div>

        {author.aliases.length > 0 && (
            <div className="alias-section">
                <div className="alias-label">Linked Identities</div>
                <div className="alias-pills">
                    {author.aliases.map(alias => (
                        <div key={alias} className="alias-pill">
                            <span className="truncate-text" style={{ maxWidth: '150px' }}>{alias}</span>
                            <button onClick={() => onRemoveAlias(alias)} title="Detach identity">&times;</button>
                        </div>
                    ))}
                </div>
            </div>
        )}
    </div>
);

const IdentityView = ({ authors, aliasMap, hiddenAuthors, onMerge, onRemoveAlias, onToggleHide, avatarMap, onAvatarUpload, onAvatarDelete }) => {
    const [selectedSource, setSelectedSource] = useState('');
    const [selectedTarget, setSelectedTarget] = useState('');

    const handleMerge = () => {
        if (selectedSource && selectedTarget && selectedSource !== selectedTarget) {
            onMerge(selectedSource, selectedTarget);
            setSelectedSource('');
            setSelectedTarget('');
        }
    };

    return (
        <div className="identity-view animate-fade-in">
            <div className="card glass" style={{ marginBottom: '2rem' }}>
                <div className="card-header">
                    <GitMerge size={20} color="var(--primary)" />
                    <h2>Merge Identities</h2>
                </div>
                <div className="merge-form">
                    <div className="form-group">
                        <label>Source Author (to be merged)</label>
                        <select
                            value={selectedSource}
                            onChange={e => setSelectedSource(e.target.value)}
                            className="glass-select"
                        >
                            <option value="">Select source...</option>
                            {authors.map(a => (
                                <option key={a.name} value={a.name}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-icon">➜</div>
                    <div className="form-group">
                        <label>Target Author (canonical name)</label>
                        <select
                            value={selectedTarget}
                            onChange={e => setSelectedTarget(e.target.value)}
                            className="glass-select"
                        >
                            <option value="">Select target...</option>
                            {authors.filter(a => a.name !== selectedSource).map(a => (
                                <option key={a.name} value={a.name}>{a.name}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        onClick={handleMerge}
                        disabled={!selectedSource || !selectedTarget}
                        style={{ marginTop: 'auto' }}
                    >
                        Merge Authors
                    </button>
                </div>
            </div>

            <div className="grid">
                <div className="glass card">
                    <div className="card-header">
                        <Users size={18} color="var(--primary)" />
                        <h3>Active Identities</h3>
                    </div>
                    <div className="identity-list">
                        {authors.map(author => (
                            <AuthorCard
                                key={author.name}
                                author={author}
                                isHidden={hiddenAuthors.includes(author.name)}
                                onToggleHide={onToggleHide}
                                onRemoveAlias={onRemoveAlias}
                                avatarUrl={avatarMap[author.name]}
                                onAvatarUpload={onAvatarUpload}
                                onAvatarDelete={onAvatarDelete}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const BATTLE_METRICS = [
    { key: 'commits', label: 'Commits', icon: GitCommit, description: "The raw power of productivity. Who's logging the most work?" },
    { key: 'added', label: 'Lines Added', icon: PlusCircle, description: "The builders. Who's responsible for the codebase's growth?" },
    { key: 'deleted', label: 'Lines Deleted', icon: MinusCircle, description: "The cleaners. Who's brave enough to delete old code?" },
    { key: 'impactScore', label: 'Impact Score', icon: Zap, description: "The absolute measure of influence. Who's the real MVP?" },
    { key: 'activeDays', label: 'Active Days', icon: Calendar, description: "The marathon runners. Who shows up every single day?" },
    { key: 'merges', label: 'Merges', icon: GitMerge, description: "The bridge builders. Who's managing the integration flow?" },
    { key: 'fixes', label: 'Bug Fixes', icon: Terminal, description: "The bug hunters. Who's cleaning up the mess and saving the day?" },
    { key: 'streak', label: 'Best Streak', icon: Flame, description: "The unstoppable forces. Who hasn't missed a beat in days?" },
    { key: 'maxCommitsInADay', label: 'Daily Record', icon: ArrowUp, description: "The peak performers. Who's had the most explosive single day?" },
    { key: 'projectCount', label: 'Projects', icon: Layers, description: "The multi-taskers. Who's spreading their influence across the entire workspace?" },
    { key: 'nightCommits', label: 'Night Owl', icon: Moon, description: "The warriors of the night. Who's coding while the world sleeps?" },
    { key: 'earlyCommits', label: 'Early Bird', icon: Sunrise, description: "The sunrise developers. Who's crushing tasks before breakfast?" },
    { key: 'weekendCommits', label: 'Weekend Power', icon: Coffee, description: "The dedicated few. Who's pushing code while everyone else is resting?" },
    { key: 'wipCommits', label: 'WIP Warrior', icon: Wrench, description: "The iterative thinkers. Who's committing their progress at every step?" },
    { key: 'revertCommits', label: 'Revert King', icon: RotateCcw, description: "The course correctors. Who's not afraid to admit it and go back?" },
    { key: 'microCommits', label: 'Micro Manager', icon: Minimize2, description: "The precision coders. Who's committing every semicolon and dot?" },
    { key: 'netChange', label: 'Net Expansion', icon: Code, description: "The ultimate architects. Who's truly expanding the digital universe?" },
    { key: 'avgMsgLength', label: 'Msg Length', icon: MessageSquare, description: "The philosophers. Who's writing essays in their commit messages?" },
    { key: 'commitVelocity', label: 'Velocity', icon: TrendingUp, description: "The speed demons. Who's pushing the most commits per active day?" },
    { key: 'impactDensity', label: 'Impact Density', icon: Target, description: "The efficiency experts. Who's making every single commit count for more?" },
    { key: 'refactorRatio', label: 'Refactor %', icon: Recycle, description: "The purity seekers. Who's replacing as much as they're adding?" },
    { key: 'totalNames', label: 'Names Used', icon: Fingerprint, description: "The identity shifters. Who's known by many names in the logs?" }
];

const BattleArena = ({ authors, avatarMap }) => {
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

function App() {
    const [path, setPath] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');
    const [timeFilter, setTimeFilter] = useState('all');
    const [aliasMap, setAliasMap] = useState({});
    const [hiddenAuthors, setHiddenAuthors] = useState([]);
    const [expandedCard, setExpandedCard] = useState(null);
    const [isCached, setIsCached] = useState(false);
    const [view, setView] = useState('dashboard'); // 'dashboard' | 'identities' | 'battle'
    const [avatarMap, setAvatarMap] = useState({});
    const [podiumSeen, setPodiumSeen] = useState(false);
    const podiumRef = useRef(null);


    // Load aliases and hidden authors on mount
    useEffect(() => {
        fetch('http://localhost:3001/api/aliases')
            .then(res => res.json())
            .then(data => setAliasMap(data || {}))
            .catch(err => console.error('Failed to load aliases:', err));

        fetch('http://localhost:3001/api/hidden-authors')
            .then(res => res.json())
            .then(data => setHiddenAuthors(data || []))
            .catch(err => console.error('Failed to load hidden authors:', err));

        fetch('http://localhost:3001/api/avatars')
            .then(res => res.json())
            .then(data => setAvatarMap(data || {}))
            .catch(err => console.error('Failed to load avatars:', err));
    }, []);

    // Save aliases when they change
    useEffect(() => {
        // We only save if there's something to save OR if it's the first empty state after load
        fetch('http://localhost:3001/api/aliases', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(aliasMap)
        }).catch(err => console.error('Failed to save aliases:', err));
    }, [aliasMap]);

    // Save hidden authors when they change
    useEffect(() => {
        fetch('http://localhost:3001/api/hidden-authors', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(hiddenAuthors)
        }).catch(err => console.error('Failed to save hidden authors:', err));
    }, [hiddenAuthors]);

    const getCanonicalName = (name) => {
        let visited = new Set();
        let current = name;
        while (aliasMap[current] && !visited.has(current)) {
            visited.add(current);
            current = aliasMap[current];
        }
        return current;
    };

    const mergeAuthors = (alias, canonical) => {
        if (alias === canonical) return;
        // Check for recursive loops
        if (getCanonicalName(canonical) === alias) {
            alert("Cannot merge: this would create a circular reference.");
            return;
        }
        setAliasMap(prev => ({ ...prev, [alias]: canonical }));
    };

    const removeAlias = (alias) => {
        const newMap = { ...aliasMap };
        delete newMap[alias];
        setAliasMap(newMap);
    };

    const toggleHideAuthor = (name) => {
        setHiddenAuthors(prev =>
            prev.includes(name)
                ? prev.filter(n => n !== name)
                : [...prev, name]
        );
    };

    const analyze = (forceRefresh = false) => {
        if (!path) return;
        setLoading(true);
        setError('');
        setLogs([]);
        if (forceRefresh) {
            setStats([]);
            setIsCached(false);
        }

        const eventSource = new EventSource(`http://localhost:3001/api/analyze-stream?path=${encodeURIComponent(path)}${forceRefresh ? '&refresh=true' : ''}`);

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'log') {
                setLogs(prev => [...prev, data.message].slice(-10));
            } else if (data.type === 'done') {
                setStats(data.stats);
                setIsCached(!!data.cached);
                setLoading(false);
                eventSource.close();
            } else if (data.type === 'error') {
                setError(data.error);
                setLoading(false);
                eventSource.close();
            }
        };

        eventSource.onerror = () => {
            setError('Connection with server lost. Make sure backend is running.');
            setLoading(false);
            eventSource.close();
        };
    };

    const availableYears = useMemo(() => {
        const years = new Set();
        stats.forEach(s => {
            years.add(new Date(s.timestamp).getFullYear());
        });
        return Array.from(years).sort((a, b) => b - a);
    }, [stats]);

    const filteredStats = useMemo(() => {
        if (timeFilter === 'all') return stats;
        const now = new Date();
        const thisYear = now.getFullYear();
        return stats.filter(s => {
            const date = new Date(s.timestamp);
            const year = date.getFullYear();
            if (timeFilter === 'this_year') return year === thisYear;
            if (timeFilter === 'last_year') return year === thisYear - 1;
            return year === parseInt(timeFilter);
        });
    }, [stats, timeFilter]);

    const processedStats = useMemo(() => {
        if (!filteredStats.length) return null;

        const authors = {};
        const projects = {};
        const timelineMap = {};
        const hourStats = Array(24).fill(0);
        const dayStats = {};

        // Pre-populate timeline for specific year filters
        if (timeFilter !== 'all') {
            let targetYear;
            const now = new Date();
            if (timeFilter === 'this_year') targetYear = now.getFullYear();
            else if (timeFilter === 'last_year') targetYear = now.getFullYear() - 1;
            else targetYear = parseInt(timeFilter);

            if (!isNaN(targetYear)) {
                const yearStart = new Date(targetYear, 0, 1);
                const yearEnd = new Date(targetYear, 11, 1);
                eachMonthOfInterval({ start: yearStart, end: yearEnd }).forEach(monthDate => {
                    const monthKey = format(monthDate, 'MMM yyyy');
                    timelineMap[monthKey] = { month: monthKey, commits: 0, authors: {}, sortKey: monthDate.getTime() };
                });
            }
        }

        let longestMsg = { length: 0, text: '', author: '' };
        let shortestMsg = { length: Infinity, text: '', author: '' };

        const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const dayOfWeekRegistry = dayNames.map(name => ({ name, authors: {} }));

        filteredStats.forEach(s => {
            const date = new Date(s.timestamp);
            const dayKey = format(date, 'yyyy-MM-dd');
            const monthKey = format(date, 'MMM yyyy');
            const hour = getHours(date);
            const msg = (s.message || '').trim();
            const canonicalName = getCanonicalName(s.author);

            if (!authors[canonicalName]) {
                authors[canonicalName] = {
                    name: canonicalName,
                    commits: 0,
                    added: 0,
                    deleted: 0,
                    merges: 0,
                    fixes: 0,
                    nightCommits: 0,
                    earlyCommits: 0,
                    weekendCommits: 0,
                    totalMessageLength: 0,
                    wipCommits: 0,
                    revertCommits: 0,
                    microCommits: 0,
                    projects: new Set(),
                    commitDates: new Set(),
                    dailyCounts: {},
                    aliases: new Set([s.author])
                };
            }
            const a = authors[canonicalName];
            a.aliases.add(s.author);
            a.commits++;
            a.added += s.added;
            a.deleted += s.deleted;
            a.projects.add(s.project);
            if (s.isMerge) a.merges++;
            if (/fix|bug/i.test(msg)) a.fixes++;
            if (/wip|temp|test|\.\.\./i.test(msg)) a.wipCommits++;
            if (/revert/i.test(msg)) a.revertCommits++;
            if ((s.added + s.deleted) < 10) a.microCommits++;
            if (hour >= 23 || hour <= 5) a.nightCommits++;
            if (hour >= 5 && hour <= 9) a.earlyCommits++;
            if (getDay(date) === 0 || getDay(date) === 6) a.weekendCommits++;
            const dayIdx = (getDay(date) + 6) % 7;
            dayOfWeekRegistry[dayIdx].authors[canonicalName] = (dayOfWeekRegistry[dayIdx].authors[canonicalName] || 0) + 1;
            a.totalMessageLength += msg.length;
            a.commitDates.add(dayKey);
            a.dailyCounts[dayKey] = (a.dailyCounts[dayKey] || 0) + 1;

            hourStats[hour]++;
            dayStats[dayKey] = (dayStats[dayKey] || 0) + 1;
            if (!timelineMap[monthKey]) {
                timelineMap[monthKey] = { month: monthKey, commits: 0, authors: {}, sortKey: startOfMonth(date).getTime() };
            }
            timelineMap[monthKey].commits++;
            timelineMap[monthKey].authors[canonicalName] = (timelineMap[monthKey].authors[canonicalName] || 0) + 1;

            if (msg.length > longestMsg.length) longestMsg = { length: msg.length, text: msg, author: canonicalName };
            if (msg.length > 0 && msg.length < shortestMsg.length) shortestMsg = { length: msg.length, text: msg, author: canonicalName };

            if (!projects[s.project]) projects[s.project] = { name: s.project, commits: 0, added: 0 };
            projects[s.project].commits++;
            projects[s.project].added += s.added;
        });

        const allAuthors = Object.values(authors).map(a => {
            const sortedDates = Array.from(a.commitDates).sort();
            let maxStreak = 0;
            let currentStreak = 0;
            let lastDate = null;
            sortedDates.forEach(dStr => {
                const d = new Date(dStr);
                if (lastDate) {
                    const diff = Math.round((d - lastDate) / (1000 * 60 * 60 * 24));
                    if (diff === 1) currentStreak++;
                    else currentStreak = 1;
                } else {
                    currentStreak = 1;
                }
                maxStreak = Math.max(maxStreak, currentStreak);
                lastDate = d;
            });
            const impactScore = (a.commits * 10) +
                Math.round(a.added / 50) +
                Math.round(a.deleted / 100) +
                (maxStreak * 20) +
                (a.fixes * 15) +
                (a.projects.size * 10);

            const refactorRatio = Math.round((a.deleted / (a.added + a.deleted || 1)) * 100);
            const totalNames = a.aliases.size;

            return {
                ...a,
                netChange: a.added - a.deleted,
                streak: maxStreak,
                activeDays: a.commitDates.size,
                maxCommitsInADay: Math.max(0, ...Object.values(a.dailyCounts)),
                projectCount: a.projects.size,
                impactScore,
                avgMsgLength: a.commits > 0 ? Math.round(a.totalMessageLength / a.commits) : 0,
                commitVelocity: a.commitDates.size > 0 ? parseFloat((a.commits / a.commitDates.size).toFixed(1)) : 0,
                impactDensity: a.commits > 0 ? parseFloat((impactScore / a.commits).toFixed(1)) : 0,
                refactorRatio,
                totalNames,
                aliases: Array.from(a.aliases).filter(an => an !== a.name)
            };
        });

        const authorList = allAuthors.filter(a => !hiddenAuthors.includes(a.name));

        const timeline = Object.values(timelineMap)
            .sort((a, b) => a.sortKey - b.sortKey);

        const authorsYearlyComparison = timeline.map(month => {
            const row = { month: month.month };
            authorList.forEach(auth => {
                row[auth.name] = month.authors[auth.name] || 0;
            });
            return row;
        });

        const projectDistribution = Object.values(projects)
            .sort((a, b) => b.commits - a.commits)
            .slice(0, 6)
            .map(p => ({ name: p.name, value: p.commits }));

        const authorDistribution = authorList
            .sort((a, b) => b.commits - a.commits)
            .slice(0, 6)
            .map(a => ({ name: a.name, value: a.commits }));

        const topDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0];
        const topHour = hourStats.indexOf(Math.max(...hourStats));

        const topAddedCommits = [...filteredStats]
            .sort((a, b) => b.added - a.added)
            .slice(0, 10);

        const topDeletedCommits = [...filteredStats]
            .sort((a, b) => b.deleted - a.deleted)
            .slice(0, 10);

        const refactorKing = [...authorList]
            .filter(a => (a.added + a.deleted) > 100)
            .sort((a, b) => (b.deleted / (b.added + b.deleted || 1)) - (a.deleted / (a.added + a.deleted || 1)))[0];

        const multitaskerMaster = [...authorList]
            .sort((a, b) => b.projects.size - a.projects.size)[0];

        const serialFixer = [...authorList]
            .filter(a => a.commits > 10)
            .sort((a, b) => (b.fixes / b.commits) - (a.fixes / a.commits))[0];

        const heavyLifter = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => ((b.added + b.deleted) / b.commits) - ((a.added + a.deleted) / a.commits))[0];

        const weekendAddict = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.weekendCommits / b.commits) - (a.weekendCommits / a.commits))[0];

        const efficiencyExpert = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.impactScore / b.commits) - (a.impactScore / a.commits))[0];

        const marathonRunner = [...authorList]
            .sort((a, b) => b.activeDays - a.activeDays)[0];

        const sprintChampion = [...authorList]
            .sort((a, b) => b.maxCommitsInADay - a.maxCommitsInADay)[0];

        const wordSmith = [...authorList]
            .sort((a, b) => b.totalMessageLength - a.totalMessageLength)[0];

        const nightOwl = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.nightCommits / b.commits) - (a.nightCommits / a.commits))[0];

        const earlyBird = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.earlyCommits / b.commits) - (a.earlyCommits / a.commits))[0];

        const mergeWizard = [...authorList]
            .sort((a, b) => b.merges - a.merges)[0];

        const wipWarrior = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.wipCommits / b.commits) - (a.wipCommits / a.commits))[0];

        const hitAndRun = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => ((a.added + a.deleted) / a.commits) - ((b.added + b.deleted) / b.commits))[0];

        const loneWolf = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => a.projects.size - b.projects.size)[0];

        const revertKing = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.revertCommits / b.commits) - (a.revertCommits / a.commits))[0];

        const theSilentOne = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (a.totalMessageLength / a.commits) - (b.totalMessageLength / b.commits))[0];

        const theHoarder = [...authorList]
            .filter(a => (a.added + a.deleted) > 100)
            .sort((a, b) => (a.deleted / (a.added + a.deleted || 1)) - (b.deleted / (b.added + b.deleted || 1)))[0];

        const identityCrisis = [...authorList]
            .sort((a, b) => b.aliases.length - a.aliases.length)[0];

        const microManager = [...authorList]
            .filter(a => a.commits > 5)
            .sort((a, b) => (b.microCommits / b.commits) - (a.microCommits / a.commits))[0];

        const commitSpammer = [...authorList]
            .filter(a => a.activeDays > 0)
            .sort((a, b) => (b.commits / b.activeDays) - (a.commits / a.activeDays))[0];

        const finalDayOfWeekData = dayOfWeekRegistry.map(day => {
            const sortedAuthors = Object.entries(day.authors).sort((a, b) => b[1] - a[1]);
            const winner = sortedAuthors[0];
            return {
                day: day.name,
                commits: winner ? winner[1] : 0,
                author: winner ? winner[0] : 'N/A'
            };
        });

        const authorsWeeklyComparison = dayOfWeekRegistry.map(day => {
            const row = { day: day.name };
            authorList.forEach(auth => {
                row[auth.name] = day.authors[auth.name] || 0;
            });
            return row;
        });

        return {
            authors: authorList,
            allAuthors,
            projects: Object.values(projects).sort((a, b) => b.commits - a.commits).slice(0, 5),
            timeline,
            projectDistribution,
            authorDistribution,
            dayOfWeekData: finalDayOfWeekData,
            authorsWeeklyComparison,
            authorsYearlyComparison,
            totalCommits: filteredStats.length,
            totalAdded: authorList.reduce((acc, a) => acc + a.added, 0),
            totalDeleted: authorList.reduce((acc, a) => acc + a.deleted, 0),
            longestMsg,
            shortestMsg,
            topDay: { date: topDay?.[0], count: topDay?.[1] },
            topHour,
            topAddedCommits,
            topDeletedCommits,
            refactorKing,
            multitaskerMaster,
            serialFixer,
            heavyLifter,
            weekendAddict,
            efficiencyExpert,
            marathonRunner,
            sprintChampion,
            wordSmith,
            nightOwl,
            earlyBird,
            mergeWizard,
            wipWarrior,
            hitAndRun,
            loneWolf,
            revertKing,
            theSilentOne,
            theHoarder,
            identityCrisis,
            microManager,
            commitSpammer
        };
    }, [filteredStats, aliasMap, hiddenAuthors]);

    // Confetti trigger for Grand Finale
    useEffect(() => {
        if (!podiumRef.current || !processedStats) return;

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                const duration = 3 * 1000;
                const animationEnd = Date.now() + duration;
                const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

                const randomInRange = (min, max) => Math.random() * (max - min) + min;

                const interval = setInterval(function () {
                    const timeLeft = animationEnd - Date.now();

                    if (timeLeft <= 0) {
                        return clearInterval(interval);
                    }

                    const particleCount = 50 * (timeLeft / duration);
                    // since particles fall down, start a bit higher than random
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
                    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
                }, 250);

                setPodiumSeen(true);
                observer.disconnect();
            }
        }, { threshold: 0.2 }); // Trigger a bit earlier

        observer.observe(podiumRef.current);
        return () => observer.disconnect();
    }, [processedStats]);

    return (
        <div className="container">
            <header className="hero animate-fade-in">
                <h1 className="title">Git Analytics Hub</h1>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <div className="nav-bar glass">
                        <button
                            className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
                            onClick={() => setView('dashboard')}
                        >
                            <Activity size={18} /> Dashboard
                        </button>
                        <button
                            className={`nav-btn ${view === 'identities' ? 'active' : ''}`}
                            onClick={() => setView('identities')}
                        >
                            <Users size={18} /> Identities
                        </button>
                        <button
                            className={`nav-btn ${view === 'battle' ? 'active' : ''}`}
                            onClick={() => setView('battle')}
                        >
                            <Swords size={18} /> Face-Off
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                                type="text"
                                placeholder="C:\Users\Mickael\Projects"
                                value={path}
                                onChange={(e) => setPath(e.target.value)}
                                disabled={loading}
                                style={{ width: '400px', paddingRight: '75px' }}
                            />
                            {isCached && stats.length > 0 && !loading && (
                                <div className="badge animate-fade-in" style={{
                                    position: 'absolute',
                                    right: '8px',
                                    background: 'rgba(56, 189, 248, 0.2)',
                                    color: '#38bdf8',
                                    pointerEvents: 'none',
                                    fontSize: '0.7rem'
                                }}>
                                    Cached
                                </div>
                            )}
                        </div>
                        <button onClick={() => analyze(false)} disabled={loading}>
                            {loading ? 'Analyzing...' : stats.length > 0 ? 'Change Path' : 'Scan Workspace'}
                        </button>
                        {stats.length > 0 && (
                            <button
                                onClick={() => analyze(true)}
                                disabled={loading}
                                className="secondary-btn"
                                title="Force a fresh analysis of the git logs"
                            >
                                <Activity size={16} /> Refresh
                            </button>
                        )}
                        {stats.length > 0 && (
                            <select
                                value={timeFilter}
                                onChange={(e) => setTimeFilter(e.target.value)}
                                className="glass-select"
                            >
                                <option value="all">All time</option>
                                <option value="this_year">This Year</option>
                                <option value="last_year">Last Year</option>
                                {availableYears.map(year => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        )}
                    </div>

                    {loading && (
                        <div className="glass log-window">
                            <div className="log-header">
                                <Terminal size={14} />
                                <span>Live Analysis Logs</span>
                            </div>
                            <div className="log-content">
                                {logs.map((log, i) => (
                                    <div key={i} className="log-line">{log}</div>
                                ))}
                                <div className="log-line pulsing">_</div>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {processedStats && view === 'dashboard' && (
                <div className="animate-fade-in">
                    <div className="stats-grid-hero">
                        <div className="glass card stat-hero">
                            <GitCommit color="#3b82f6" size={24} />
                            <div className="stat-hero-val">{processedStats.totalCommits}</div>
                            <div className="stat-hero-label">Commits</div>
                        </div>
                        <div className="glass card stat-hero">
                            <PlusCircle color="#10b981" size={24} />
                            <div className="stat-hero-val">{processedStats.totalAdded.toLocaleString()}</div>
                            <div className="stat-hero-label">Lines Created</div>
                        </div>
                        <div className="glass card stat-hero">
                            <Trash2 color="#ef4444" size={24} />
                            <div className="stat-hero-val">{processedStats.totalDeleted.toLocaleString()}</div>
                            <div className="stat-hero-label">Lines Deleted</div>
                        </div>
                        <div className="glass card stat-hero">
                            <Users color="#a855f7" size={24} />
                            <div className="stat-hero-val">{processedStats.authors.length}</div>
                            <div className="stat-hero-label">Contributors</div>
                        </div>
                    </div>

                    <h2 style={{ marginBottom: '1.5rem', marginTop: '3rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Trophy color="#fbbf24" /> All Legends
                    </h2>

                    <div className="stats-grid">
                        <LeaderboardCard
                            title="The Committer"
                            icon={Trophy}
                            color="#fbbf24"
                            tooltip="Most frequent pusher. Quality? Maybe. Quantity? Definitely."
                            data={[...processedStats.authors].sort((a, b) => b.commits - a.commits)}
                            renderValue={a => a.commits}
                            unit="logs"
                            onExpand={() => setExpandedCard({ title: "The Committer", data: [...processedStats.authors].sort((a, b) => b.commits - a.commits), renderValue: a => a.commits, icon: Trophy, unit: "logs" })}
                        />
                        <LeaderboardCard
                            title="The Builder"
                            icon={Zap}
                            color="#10b981"
                            tooltip="Most lines of code added. Lives in the editor."
                            data={[...processedStats.authors].sort((a, b) => b.added - a.added)}
                            renderValue={a => `+${a.added.toLocaleString()}`}
                            onExpand={() => setExpandedCard({ title: "The Builder", data: [...processedStats.authors].sort((a, b) => b.added - a.added), renderValue: a => `+${a.added.toLocaleString()}`, icon: Zap })}
                        />
                        <LeaderboardCard
                            title="The Destroyer"
                            icon={Trash2}
                            color="#ef4444"
                            tooltip="Most lines deleted. The refactoring master."
                            data={[...processedStats.authors].sort((a, b) => b.deleted - a.deleted)}
                            renderValue={a => `-${a.deleted.toLocaleString()}`}
                            onExpand={() => setExpandedCard({ title: "The Destroyer", data: [...processedStats.authors].sort((a, b) => b.deleted - a.deleted), renderValue: a => `-${a.deleted.toLocaleString()}`, icon: Trash2 })}
                        />
                        <LeaderboardCard
                            title="The Producer"
                            icon={Flame}
                            color="#f87171"
                            tooltip="Net value (Added - Deleted). The code factory."
                            data={[...processedStats.authors].sort((a, b) => b.netChange - a.netChange)}
                            renderValue={a => (a.netChange >= 0 ? '+' : '') + a.netChange.toLocaleString()}
                            onExpand={() => setExpandedCard({ title: "The Producer", data: [...processedStats.authors].sort((a, b) => b.netChange - a.netChange), renderValue: a => (a.netChange >= 0 ? '+' : '') + a.netChange.toLocaleString(), icon: Flame })}
                        />
                        <LeaderboardCard
                            title="The Consistent"
                            icon={Activity}
                            color="#3b82f6"
                            tooltip="Longest commit streak. Iron will and zero social life."
                            data={[...processedStats.authors].sort((a, b) => b.streak - a.streak)}
                            renderValue={a => a.streak}
                            unit="days"
                            onExpand={() => setExpandedCard({ title: "The Consistent", data: [...processedStats.authors].sort((a, b) => b.streak - a.streak), renderValue: a => a.streak, icon: Activity, unit: "days" })}
                        />
                        <LeaderboardCard
                            title="The Night Owl"
                            icon={Moon}
                            color="#818cf8"
                            tooltip="Commits between 11PM and 5AM. Does this person sleep?"
                            data={[...processedStats.authors].sort((a, b) => b.nightCommits - a.nightCommits)}
                            renderValue={a => a.nightCommits}
                            unit="logs"
                            onExpand={() => setExpandedCard({ title: "The Night Owl", data: [...processedStats.authors].sort((a, b) => b.nightCommits - a.nightCommits), renderValue: a => a.nightCommits, icon: Moon, unit: "logs" })}
                        />
                        <LeaderboardCard
                            title="The Early Bird"
                            icon={Sun}
                            color="#fbbf24"
                            tooltip="Commits between 5AM and 9AM. First in (mentally)."
                            data={[...processedStats.authors].sort((a, b) => b.earlyCommits - a.earlyCommits)}
                            renderValue={a => a.earlyCommits}
                            unit="logs"
                            onExpand={() => setExpandedCard({ title: "The Early Bird", data: [...processedStats.authors].sort((a, b) => b.earlyCommits - a.earlyCommits), renderValue: a => a.earlyCommits, icon: Sun, unit: "logs" })}
                        />
                        <LeaderboardCard
                            title="Weekend Warrior"
                            icon={Calendar}
                            color="#f472b6"
                            tooltip="Commits on weekends. Dedicated or desperate?"
                            data={[...processedStats.authors].sort((a, b) => b.weekendCommits - a.weekendCommits)}
                            renderValue={a => a.weekendCommits}
                            unit="logs"
                            onExpand={() => setExpandedCard({ title: "Weekend Warrior", data: [...processedStats.authors].sort((a, b) => b.weekendCommits - a.weekendCommits), renderValue: a => a.weekendCommits, icon: Calendar, unit: "logs" })}
                        />
                        <LeaderboardCard
                            title="The Merger"
                            icon={GitMerge}
                            color="#a78bfa"
                            tooltip="Most merge commits. The gatekeeper."
                            data={[...processedStats.authors].sort((a, b) => b.merges - a.merges)}
                            renderValue={a => a.merges}
                            unit="merges"
                            onExpand={() => setExpandedCard({ title: "The Merger", data: [...processedStats.authors].sort((a, b) => b.merges - a.merges), renderValue: a => a.merges, icon: GitMerge, unit: "merges" })}
                        />
                        <LeaderboardCard
                            title="The Bug Hunter"
                            icon={Search}
                            color="#2dd4bf"
                            tooltip="Commits with 'fix' or 'bug'. The cleaning crew."
                            data={[...processedStats.authors].sort((a, b) => b.fixes - a.fixes)}
                            renderValue={a => a.fixes}
                            unit="fixes"
                            onExpand={() => setExpandedCard({ title: "The Bug Hunter", data: [...processedStats.authors].sort((a, b) => b.fixes - a.fixes), renderValue: a => a.fixes, icon: Search, unit: "fixes" })}
                        />
                        <LeaderboardCard
                            title="The Multi-Tasker"
                            icon={Layers}
                            color="#fb923c"
                            tooltip="Worked on the most projects. Everywhere at once."
                            data={[...processedStats.authors].sort((a, b) => b.projectCount - a.projectCount)}
                            renderValue={a => a.projectCount}
                            unit="proj."
                            onExpand={() => setExpandedCard({ title: "The Multi-Tasker", data: [...processedStats.authors].sort((a, b) => b.projectCount - a.projectCount), renderValue: a => a.projectCount, icon: Layers, unit: "proj." })}
                        />
                        <LeaderboardCard
                            title="The Tourist"
                            icon={Coffee}
                            color="#94a3b8"
                            tooltip="Fewest commits. Just here for the coffee?"
                            data={[...processedStats.authors].sort((a, b) => a.commits - b.commits)}
                            renderValue={a => a.commits}
                            unit="logs"
                            onExpand={() => setExpandedCard({ title: "The Tourist", data: [...processedStats.authors].sort((a, b) => a.commits - b.commits), renderValue: a => a.commits, icon: Coffee, unit: "logs" })}
                        />
                        <LeaderboardCard
                            title="The Minimalist"
                            icon={Zap}
                            color="#cbd5e1"
                            tooltip="Fewest lines added. Clean and quiet."
                            data={[...processedStats.authors].sort((a, b) => a.added - b.added)}
                            renderValue={a => `+${a.added}`}
                            onExpand={() => setExpandedCard({ title: "The Minimalist", data: [...processedStats.authors].sort((a, b) => a.added - b.added), renderValue: a => `+${a.added}`, icon: Zap })}
                        />
                        <LeaderboardCard
                            title="The Hoarder"
                            icon={Trash2}
                            color="#cbd5e1"
                            tooltip="Fewest lines deleted. Never lets go of code."
                            data={[...processedStats.authors].sort((a, b) => a.deleted - b.deleted)}
                            renderValue={a => `-${a.deleted}`}
                            onExpand={() => setExpandedCard({ title: "The Hoarder", data: [...processedStats.authors].sort((a, b) => a.deleted - b.deleted), renderValue: a => `-${a.deleted}`, icon: Trash2 })}
                        />
                        <LeaderboardCard
                            title="The Philosopher"
                            icon={MessageSquare}
                            color="#e879f9"
                            tooltip="Longest average commit messages. Deep thoughts."
                            data={[...processedStats.authors].sort((a, b) => b.avgMsgLength - a.avgMsgLength)}
                            renderValue={a => a.avgMsgLength}
                            unit="chars"
                            onExpand={() => setExpandedCard({ title: "The Philosopher", data: [...processedStats.authors].sort((a, b) => b.avgMsgLength - a.avgMsgLength), renderValue: a => a.avgMsgLength, icon: MessageSquare, unit: "chars" })}
                        />
                        <LeaderboardCard
                            title="The Concise"
                            icon={Search}
                            color="#94a3b8"
                            tooltip="Shortest average commit messages. No time to chat."
                            data={[...processedStats.authors].sort((a, b) => a.avgMsgLength - b.avgMsgLength)}
                            renderValue={a => a.avgMsgLength}
                            unit="chars"
                            onExpand={() => setExpandedCard({ title: "The Concise", data: [...processedStats.authors].sort((a, b) => a.avgMsgLength - b.avgMsgLength), renderValue: a => a.avgMsgLength, icon: Search, unit: "chars" })}
                        />
                    </div>

                    <h2 style={{ marginBottom: '1.5rem', marginTop: '4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Zap color="#10b981" /> Massive Commits
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <LeaderboardCard
                            title="The Giant Additions"
                            icon={PlusCircle}
                            color="#10b981"
                            tooltip="Massive code drops. One commit to rule them all."
                            data={processedStats.topAddedCommits.map(c => ({ ...c, name: c.message }))}
                            renderValue={c => `+${c.added.toLocaleString()}`}
                            unit="lines"
                            onExpand={() => setExpandedCard({
                                title: "Giant Additions",
                                data: processedStats.topAddedCommits.map(c => ({ ...c, name: c.message })),
                                renderValue: c => `+${c.added.toLocaleString()}`,
                                icon: PlusCircle,
                                color: "#10b981",
                                unit: "lines"
                            })}
                        />
                        <LeaderboardCard
                            title="The Epic Deletions"
                            icon={MinusCircle}
                            color="#ef4444"
                            tooltip="Massive code purges. Refactoring at its peak."
                            data={processedStats.topDeletedCommits.map(c => ({ ...c, name: c.message }))}
                            renderValue={c => `-${c.deleted.toLocaleString()}`}
                            unit="lines"
                            onExpand={() => setExpandedCard({
                                title: "Epic Deletions",
                                data: processedStats.topDeletedCommits.map(c => ({ ...c, name: c.message })),
                                renderValue: c => `-${c.deleted.toLocaleString()}`,
                                icon: MinusCircle,
                                color: "#ef4444",
                                unit: "lines"
                            })}
                        />
                    </div>

                    <h2 style={{ marginBottom: '1.5rem', marginTop: '3rem' }}>🎭 Fun Facts & Deep Dives</h2>
                    <div className="stats-grid">
                        <div className="glass card">
                            <div className="card-header">
                                <MessageSquare size={18} color="#f472b6" />
                                <h3>Messages</h3>
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Longest (by {processedStats.longestMsg.author})</div>
                            <div className="fun-fact-val" style={{ margin: '0.5rem 0' }}>
                                "{processedStats.longestMsg.text.substring(0, 80)}..."
                            </div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Shortest (by {processedStats.shortestMsg.author})</div>
                            <div className="fun-fact-val" style={{ margin: '0.5rem 0' }}>
                                "{processedStats.shortestMsg.text}"
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Clock size={18} color="#34d399" />
                                <h3>Records</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Best Day</div>
                                <div className="fun-fact-val-large">{processedStats.topDay.date || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{processedStats.topDay.count} commits</div>
                            </div>
                            <div>
                                <div className="fun-fact-label">Prime Time</div>
                                <div className="fun-fact-val-large">{processedStats.topHour}:00 - {processedStats.topHour + 1}:00</div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trophy size={18} color="#fbbf24" />
                                <h3>Hall of Fame</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Refactor King</div>
                                <div className="fun-fact-val-large">{processedStats.refactorKing?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.refactorKing ? Math.round((processedStats.refactorKing.deleted / (processedStats.refactorKing.added + processedStats.refactorKing.deleted)) * 100) : 0}% deletions
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Multitasker Master</div>
                                <div className="fun-fact-val-large">{processedStats.multitaskerMaster?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{processedStats.multitaskerMaster?.projectCount || 0} projects</div>
                            </div>
                            <div>
                                <div className="fun-fact-label">Serial Fixer</div>
                                <div className="fun-fact-val-large">{processedStats.serialFixer?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.serialFixer ? Math.round((processedStats.serialFixer.fixes / processedStats.serialFixer.commits) * 100) : 0}% of commits are fixes
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trophy size={18} color="#8b5cf6" />
                                <h3>The Elite Squad</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">The Heavy Lifter</div>
                                <div className="fun-fact-val-large">{processedStats.heavyLifter?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    ~{processedStats.heavyLifter ? Math.round((processedStats.heavyLifter.added + processedStats.heavyLifter.deleted) / processedStats.heavyLifter.commits) : 0} lines / commit
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Weekend Addict</div>
                                <div className="fun-fact-val-large">{processedStats.weekendAddict?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.weekendAddict ? Math.round((processedStats.weekendAddict.weekendCommits / processedStats.weekendAddict.commits) * 100) : 0}% of activity
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">Efficiency Expert</div>
                                <div className="fun-fact-val-large">{processedStats.efficiencyExpert?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.efficiencyExpert ? (processedStats.efficiencyExpert.impactScore / processedStats.efficiencyExpert.commits).toFixed(1) : 0} pts / commit
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trophy size={18} color="#f43f5e" />
                                <h3>The Legacy Builders</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">The Marathon Runner</div>
                                <div className="fun-fact-val-large">{processedStats.marathonRunner?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Active for {processedStats.marathonRunner?.activeDays || 0} unique days
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Sprint Champion</div>
                                <div className="fun-fact-val-large">{processedStats.sprintChampion?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Record of {processedStats.sprintChampion?.maxCommitsInADay || 0} commits in one day
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">The Word Smith</div>
                                <div className="fun-fact-val-large">{processedStats.wordSmith?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Typed {(processedStats.wordSmith?.totalMessageLength || 0).toLocaleString()} characters in messages
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trophy size={18} color="#2dd4bf" />
                                <h3>The Specialized</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">The Night Owl</div>
                                <div className="fun-fact-val-large">{processedStats.nightOwl?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.nightOwl ? Math.round((processedStats.nightOwl.nightCommits / processedStats.nightOwl.commits) * 100) : 0}% of work after 11 PM
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Early Bird</div>
                                <div className="fun-fact-val-large">{processedStats.earlyBird?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.earlyBird ? Math.round((processedStats.earlyBird.earlyCommits / processedStats.earlyBird.commits) * 100) : 0}% of morning commits
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">Merge Wizard</div>
                                <div className="fun-fact-val-large">{processedStats.mergeWizard?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Orchestrated {processedStats.mergeWizard?.merges || 0} merge commits
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <AlertTriangle size={18} color="#f59e0b" />
                                <h3>The Hall of Shame</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">WIP Warrior</div>
                                <div className="fun-fact-val-large">{processedStats.wipWarrior?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.wipWarrior ? Math.round((processedStats.wipWarrior.wipCommits / processedStats.wipWarrior.commits) * 100) : 0}% of commits are WIP/Temp
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Hit & Run</div>
                                <div className="fun-fact-val-large">{processedStats.hitAndRun?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Smallest average impact (~{processedStats.hitAndRun ? Math.round((processedStats.hitAndRun.added + processedStats.hitAndRun.deleted) / processedStats.hitAndRun.commits) : 0} lines / commit)
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">The Lone Wolf</div>
                                <div className="fun-fact-val-large">{processedStats.loneWolf?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Stuck in {processedStats.loneWolf?.projectCount || 0} project only
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trash2 size={18} color="#9ca3af" />
                                <h3>Shadow Records</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Revert King</div>
                                <div className="fun-fact-val-large">{processedStats.revertKing?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.revertKing ? Math.round((processedStats.revertKing.revertCommits / processedStats.revertKing.commits) * 100) : 0}% of commits are undos
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">The Silent One</div>
                                <div className="fun-fact-val-large">{processedStats.theSilentOne?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Average of {processedStats.theSilentOne?.avgMsgLength || 0} characters / message
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">The Hoarder</div>
                                <div className="fun-fact-val-large">{processedStats.theHoarder?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.theHoarder ? Math.round((processedStats.theHoarder.deleted / (processedStats.theHoarder.added + processedStats.theHoarder.deleted)) * 100) : 0}% cleanup ratio (lowest)
                                </div>
                            </div>
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <AlertTriangle size={18} color="#f87171" />
                                <h3>The Chaos Theory</h3>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Identity Crisis</div>
                                <div className="fun-fact-val-large">{processedStats.identityCrisis?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Using {processedStats.identityCrisis?.aliases.length || 0} different git signatures
                                </div>
                            </div>
                            <div style={{ marginBottom: '1rem' }}>
                                <div className="fun-fact-label">Micro-Manager</div>
                                <div className="fun-fact-val-large">{processedStats.microManager?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.microManager ? Math.round((processedStats.microManager.microCommits / processedStats.microManager.commits) * 100) : 0}% of commits &lt; 10 lines
                                </div>
                            </div>
                            <div>
                                <div className="fun-fact-label">Commit Spammer</div>
                                <div className="fun-fact-val-large">{processedStats.commitSpammer?.name || 'N/A'}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {processedStats.commitSpammer ? (processedStats.commitSpammer.commits / (processedStats.commitSpammer.activeDays || 1)).toFixed(1) : 0} commits per active day
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="stats-row" style={{ marginTop: '2rem' }}>
                        <div className="card glass chart-section flex-2">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Activity size={20} color="var(--primary)" />
                                <h2>Activity Trend</h2>
                            </div>
                            <div className="card-subtitle">Monthly commit frequency over the selected period. Helps identify your most productive months.</div>
                            <div className="chart-container" style={{ height: '350px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={processedStats.timeline}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis
                                            dataKey="month"
                                            stroke="rgba(255,255,255,0.5)"
                                            fontSize={12}
                                        />
                                        <YAxis stroke="rgba(255,255,255,0.5)" fontSize={12} />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: 'var(--primary)', fontWeight: 600 }}
                                            formatter={(value) => [`${value} commits`, 'Activity']}
                                        />
                                        <Line type="monotone" dataKey="commits" stroke="var(--primary)" strokeWidth={3} dot={{ r: 4, fill: 'var(--primary)' }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="glass card flex-1">
                            <div className="card-header"><Flame color="#f87171" size={20} /><h2>Hottest Projects</h2></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                {processedStats.projects.map(p => (
                                    <div key={p.name} className="leaderboard-item">
                                        <div className="author-info">
                                            <div className="author-name">{p.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.added.toLocaleString()} lines</div>
                                        </div>
                                        <div className="stat-value">{p.commits} commits</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="stats-row" style={{ marginTop: '2rem' }}>
                        <div className="card glass chart-section flex-1">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Calendar size={20} color="var(--primary)" />
                                <h2>Daily Champions</h2>
                            </div>
                            <div className="card-subtitle">Recognition of the top contributor for each day of the week based on commit volume.</div>
                            <div className="chart-container" style={{ height: '320px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={processedStats.dayOfWeekData} margin={{ top: 25, right: 30, left: 10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                        <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                                        <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: 'var(--primary)', fontWeight: 600 }}
                                            formatter={(value, name, props) => [`${value} commits by ${props.payload.author}`, 'Champion']}
                                        />
                                        <Bar dataKey="commits" radius={[4, 4, 0, 0]}>
                                            {processedStats.dayOfWeekData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={index >= 5 ? 'var(--secondary)' : 'var(--primary)'} />
                                            ))}
                                            <LabelList dataKey="author" position="top" fill="rgba(255,255,255,0.8)" fontSize={11} offset={12} />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="card glass chart-section flex-1">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Activity size={20} color="var(--primary)" />
                                <h2>Weekly Pulse by Author</h2>
                            </div>
                            <div className="card-subtitle">Activity trends of all visible contributors across the days of the week.</div>
                            <div className="chart-container" style={{ height: '320px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={processedStats.authorsWeeklyComparison}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="day" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                                        <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: 'var(--primary)', fontWeight: 600 }}
                                        />
                                        <Legend />
                                        {processedStats.authors.map((auth, idx) => (
                                            <Line
                                                key={auth.name}
                                                type="monotone"
                                                dataKey={auth.name}
                                                stroke={[
                                                    '#58a6ff', '#bc8cff', '#3fb950', '#d29922', '#f85149',
                                                    '#79c0ff', '#ff7b72', '#ffa657', '#7ee787', '#a371f7'
                                                ][idx % 10]}
                                                strokeWidth={3}
                                                dot={{ r: 4 }}
                                                activeDot={{ r: 6 }}
                                            />
                                        ))}
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="stats-row" style={{ marginTop: '2rem' }}>
                        <div className="card glass chart-section flex-2">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Activity size={20} color="var(--primary)" />
                                <h2>Yearly Activity Comparison by Author</h2>
                            </div>
                            <div className="card-subtitle">Monthly commit trends for all visible contributors. Ideal for tracking long-term evolution and seasonal productivity.</div>
                            <div className="chart-container" style={{ height: '400px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={processedStats.authorsYearlyComparison} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="month" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} />
                                        <YAxis stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} />
                                        <Tooltip
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            labelStyle={{ color: 'var(--primary)', fontWeight: 600 }}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                        {processedStats.authors.map((auth, idx) => (
                                            <Line
                                                key={auth.name}
                                                type="monotone"
                                                dataKey={auth.name}
                                                stroke={[
                                                    '#58a6ff', '#bc8cff', '#3fb950', '#d29922', '#f85149',
                                                    '#79c0ff', '#ff7b72', '#ffa657', '#7ee787', '#a371f7'
                                                ][idx % 10]}
                                                strokeWidth={3}
                                                dot={{ r: 3 }}
                                                activeDot={{ r: 5 }}
                                            />
                                        ))}
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    <div className="stats-row" style={{ marginTop: '2rem' }}>
                        <div className="card glass chart-section flex-1">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Layers size={20} color="var(--primary)" />
                                <h2>Project Distribution</h2>
                            </div>
                            <div className="card-subtitle">Breakdown of commits across your different projects. Shows where your focus is.</div>
                            <div className="chart-container" style={{ height: '280px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={processedStats.projectDistribution}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {processedStats.projectDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={[
                                                    '#3fb950', '#238636', '#1f6feb', '#58a6ff', '#8b949e', '#d29922'
                                                ][index % 6]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            formatter={(value, name) => [`${value} commits`, name]}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="card glass chart-section flex-1">
                            <div className="card-header" style={{ marginBottom: '0.5rem' }}>
                                <Users size={20} color="var(--primary)" />
                                <h2>Commit Share</h2>
                            </div>
                            <div className="card-subtitle">Percentage of total commits contributed by each author. Who is pulling the most weight?</div>
                            <div className="chart-container" style={{ height: '280px' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={processedStats.authorDistribution}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {processedStats.authorDistribution.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={[
                                                    '#1f6feb', '#58a6ff', '#8b949e', '#d29922', '#f85149', '#79c0ff'
                                                ][index % 6]} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            contentStyle={{
                                                background: '#161b22',
                                                border: '1px solid #30363d',
                                                borderRadius: '8px',
                                                color: '#fff'
                                            }}
                                            itemStyle={{ color: '#fff' }}
                                            formatter={(value, name) => [`${value} commits`, name]}
                                        />
                                        <Legend iconType="circle" wrapperStyle={{ paddingTop: '10px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                    <div style={{ marginTop: '5rem', paddingBottom: '3rem' }}>
                        <h2 className="title" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🏆 The Grand Finale</h2>
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '3rem' }}>
                            Behold the masters of the codebase. The Ultimate MVP Podium.
                        </p>

                        {processedStats.authors.length >= 3 && (
                            <div className={`podium-container ${podiumSeen ? 'is-visible' : ''}`} ref={podiumRef}>
                                {(() => {
                                    const sorted = [...processedStats.authors].sort((a, b) => b.impactScore - a.impactScore);
                                    const p1 = sorted[0];
                                    const p2 = sorted[1];
                                    const p3 = sorted[2];

                                    return (
                                        <>
                                            {/* 3rd Place - Left */}
                                            <div className="podium-spot rank-3">
                                                <div className="podium-label">3rd Place</div>
                                                <div className="podium-avatar-wrapper">
                                                    <img
                                                        src={avatarMap[p3.name] || '/default-avatar.png'}
                                                        alt={p3.name}
                                                        className="podium-avatar"
                                                    />
                                                </div>
                                                <div className="podium-medal" style={{ color: '#cd7f32' }}>🥉</div>
                                                <div className="podium-name">{p3?.name}</div>
                                                <div className="podium-score">
                                                    {Math.round(p3?.impactScore || 0).toLocaleString()} pts
                                                </div>
                                            </div>

                                            {/* 1st Place - Middle */}
                                            <div className="podium-spot rank-1">
                                                <svg className="podium-border-svg">
                                                    <rect x="0" y="0" width="100%" height="100%" rx="1.5rem" pathLength="100" />
                                                </svg>
                                                <div className="podium-label">Ultimate MVP</div>
                                                <div className="podium-avatar-wrapper" style={{ width: '80px', height: '80px' }}>
                                                    <img
                                                        src={avatarMap[p1.name] || '/default-avatar.png'}
                                                        alt={p1.name}
                                                        className="podium-avatar"
                                                    />
                                                </div>
                                                <div className="podium-medal" style={{ color: '#ffd700' }}>🥇</div>
                                                <div className="podium-name">{p1?.name}</div>
                                                <div className="podium-score">
                                                    {Math.round(p1?.impactScore || 0).toLocaleString()} pts
                                                </div>
                                            </div>

                                            {/* 2nd Place - Right */}
                                            <div className="podium-spot rank-2">
                                                <div className="podium-label">2nd Place</div>
                                                <div className="podium-avatar-wrapper">
                                                    <img
                                                        src={avatarMap[p2.name] || '/default-avatar.png'}
                                                        alt={p2.name}
                                                        className="podium-avatar"
                                                    />
                                                </div>
                                                <div className="podium-medal" style={{ color: '#c0c0c0' }}>🥈</div>
                                                <div className="podium-name">{p2?.name}</div>
                                                <div className="podium-score">
                                                    {Math.round(p2?.impactScore || 0).toLocaleString()} pts
                                                </div>
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        )}

                        <div className="stats-grid" style={{ marginTop: '4rem' }}>
                            <LeaderboardCard
                                title="MVP Hall of Fame"
                                icon={Trophy}
                                color="#10b981"
                                tooltip="The full impact ranking. Legends never die."
                                data={[...processedStats.authors].sort((a, b) => b.impactScore - a.impactScore)}
                                renderValue={a => Math.round(a.impactScore).toLocaleString()}
                                unit="pts"
                                onExpand={() => setExpandedCard({ title: "MVP Hall of Fame", data: [...processedStats.authors].sort((a, b) => b.impactScore - a.impactScore), renderValue: a => Math.round(a.impactScore).toLocaleString(), icon: Trophy, unit: "pts", color: "#10b981" })}
                            />
                            <LeaderboardCard
                                title="The Stealthy Lurkers"
                                icon={Coffee}
                                color="#94a3b8"
                                tooltip="Operating in the shadows. Low impact, high chill."
                                data={[...processedStats.authors].sort((a, b) => a.impactScore - b.impactScore)}
                                renderValue={a => Math.round(a.impactScore).toLocaleString()}
                                unit="pts"
                                onExpand={() => setExpandedCard({ title: "The Stealthy Lurkers", data: [...processedStats.authors].sort((a, b) => a.impactScore - b.impactScore), renderValue: a => Math.round(a.impactScore).toLocaleString(), icon: Coffee, unit: "pts", color: "#94a3b8" })}
                            />
                        </div>
                    </div>
                </div>
            )}

            {processedStats && view === 'identities' && (
                <IdentityView
                    authors={processedStats.allAuthors}
                    aliasMap={aliasMap}
                    hiddenAuthors={hiddenAuthors}
                    onMerge={mergeAuthors}
                    onRemoveAlias={removeAlias}
                    onToggleHide={toggleHideAuthor}
                    avatarMap={avatarMap}
                    onAvatarUpload={(name, url) => setAvatarMap(prev => ({ ...prev, [name]: url }))}
                    onAvatarDelete={(name) => setAvatarMap(prev => {
                        const next = { ...prev };
                        delete next[name];
                        return next;
                    })}
                />
            )}

            {processedStats && view === 'battle' && (
                <BattleArena authors={processedStats.authors} avatarMap={avatarMap} />
            )}

            {expandedCard && (
                <LeaderboardModal
                    isOpen={!!expandedCard}
                    onClose={() => setExpandedCard(null)}
                    title={expandedCard.title}
                    data={expandedCard.data}
                    renderValue={expandedCard.renderValue}
                    icon={expandedCard.icon}
                    unit={expandedCard.unit}
                    color={expandedCard.color}
                />
            )}
        </div>
    );
}

export default App;
