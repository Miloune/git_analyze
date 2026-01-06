import React, { useState, useMemo, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
    Users,
    Terminal,
    Activity,
    Swords,
} from 'lucide-react';

import { LeaderboardModal } from './components/Common';
import { IdentityView } from './components/Identity';
import { BattleArena } from './components/BattleArena';
import { Dashboard } from './components/Dashboard';
import { getCanonicalName } from './utils/gitUtils';
import { processStats } from './utils/statsProcessor';

const App = () => {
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

    const mergeAuthors = (alias, canonical) => {
        if (alias === canonical) return;
        // Check for recursive loops
        if (getCanonicalName(canonical, aliasMap) === alias) {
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

    const processedStats = useMemo(() =>
        processStats(filteredStats, aliasMap, hiddenAuthors, timeFilter),
        [filteredStats, aliasMap, hiddenAuthors, timeFilter]);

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
    }, [processedStats, view]);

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
                <Dashboard
                    processedStats={processedStats}
                    setExpandedCard={setExpandedCard}
                    podiumRef={podiumRef}
                    avatarMap={avatarMap}
                    podiumSeen={podiumSeen}
                />
            )}

            {view === 'identities' && (
                <IdentityView
                    authors={processedStats?.allAuthors || []}
                    aliasMap={aliasMap}
                    hiddenAuthors={hiddenAuthors}
                    avatarMap={avatarMap}
                    onMerge={mergeAuthors}
                    onRemoveAlias={removeAlias}
                    onToggleHide={toggleHideAuthor}
                    onAvatarUpload={(name, url) => setAvatarMap(prev => ({ ...prev, [name]: url }))}
                    onAvatarDelete={(name) => setAvatarMap(prev => {
                        const next = { ...prev };
                        delete next[name];
                        return next;
                    })}
                />
            )}

            {view === 'battle' && (
                <BattleArena
                    authors={processedStats?.authors || []}
                    avatarMap={avatarMap}
                />
            )}

            <LeaderboardModal
                isOpen={!!expandedCard}
                onClose={() => setExpandedCard(null)}
                title={expandedCard?.title}
                data={expandedCard?.data || []}
                renderValue={expandedCard?.renderValue}
                icon={expandedCard?.icon}
                color={expandedCard?.color}
                unit={expandedCard?.unit}
            />
        </div>
    );
}

export default App;
