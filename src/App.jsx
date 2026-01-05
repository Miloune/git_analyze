import React, { useState, useMemo } from 'react';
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
    GitMerge,
    Search,
    MessageSquare,
    Clock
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
    CartesianGrid
} from 'recharts';
import { format, getHours, getDay } from 'date-fns';

const MetricTooltip = ({ text }) => (
    <div className="tooltip-container">
        <HelpCircle size={14} className="help-icon" />
        <span className="tooltip-text">{text}</span>
    </div>
);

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

const LeaderboardModal = ({ isOpen, onClose, title, data, renderValue, icon: Icon, unit = '' }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <div className="leaderboard-modal-content">
            {data.map((item, index) => (
                <div key={index} className="leaderboard-item">
                    <span className="leaderboard-rank">{index + 1}.</span>
                    <span className="leaderboard-name">{item.name}</span>
                    <span className="leaderboard-value">
                        {Icon && <Icon size={16} style={{ marginRight: '5px' }} />}
                        {renderValue(item)} {unit}
                    </span>
                </div>
            ))}
        </div>
    </Modal>
);

const MergeDialog = ({ isOpen, onClose, author, allAuthors, onMerge, onRemoveAlias }) => {
    const [selectedCanonical, setSelectedCanonical] = useState(author?.name || '');

    if (!isOpen || !author) return null;

    const handleMerge = () => {
        if (selectedCanonical && selectedCanonical !== author.name) {
            onMerge(author.name, selectedCanonical);
        }
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Manage Aliases for ${author.name}`}>
            <div className="merge-dialog-content">
                <p>This author name ({author.name}) is currently treated as a distinct entity.</p>
                {author.aliases && author.aliases.length > 0 && (
                    <div className="aliases-section">
                        <h3>Known Aliases:</h3>
                        <ul>
                            {author.aliases.map(alias => (
                                <li key={alias}>
                                    {alias}
                                    <button onClick={() => onRemoveAlias(alias)} className="remove-alias-btn">
                                        <Trash2 size={14} /> Remove
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                <p>To merge this author into another existing author, select the canonical name:</p>
                <select
                    value={selectedCanonical}
                    onChange={(e) => setSelectedCanonical(e.target.value)}
                    className="glass-select"
                >
                    <option value="">Select a canonical name</option>
                    {allAuthors
                        .filter(a => a.name !== author.name)
                        .map(a => (
                            <option key={a.name} value={a.name}>
                                {a.name}
                            </option>
                        ))}
                </select>
                <div className="merge-dialog-actions">
                    <button onClick={handleMerge} disabled={!selectedCanonical || selectedCanonical === author.name}>
                        Merge into Selected
                    </button>
                    <button onClick={onClose} className="secondary-btn">Cancel</button>
                </div>
            </div>
        </Modal>
    );
};

const LeaderboardCard = ({ title, icon: Icon, data, renderValue, tooltip, color, unit = '', onExpand, onMerge, topLimit = 5 }) => {
    const topData = data.slice(0, topLimit);
    return (
        <div className="glass card clickable-card" onClick={onExpand}>
            <div className="card-header">
                <Icon size={18} color={color} />
                <h3>{title}</h3>
                <MetricTooltip text={tooltip} />
            </div>
            {topData.map((author, i) => (
                <div key={author.name} className="leaderboard-item">
                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                    <div className="author-name">{author.name}</div>
                    <div className="stat-value" style={{ color }}>
                        {renderValue(author)} {unit}
                        <button
                            className="inline-merge-btn"
                            onClick={(e) => { e.stopPropagation(); onMerge(author); }}
                            title="Manage identity"
                        >
                            <GitMerge size={12} />
                        </button>
                    </div>
                </div>
            ))}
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
    const [aliasMap, setAliasMap] = useState({}); // { alias: canonicalName }
    const [expandedCard, setExpandedCard] = useState(null); // { title: string, data: array, renderValue: fn }
    const [mergingAuthor, setMergingAuthor] = useState(null);

    const getCanonicalName = (name) => aliasMap[name] || name;

    const mergeAuthors = (alias, canonical) => {
        if (alias === canonical) return;
        setAliasMap(prev => ({ ...prev, [alias]: canonical }));
        setMergingAuthor(null);
    };

    const removeAlias = (alias) => {
        const newMap = { ...aliasMap };
        delete newMap[alias];
        setAliasMap(newMap);
    };

    const analyze = () => {
        if (!path) return;
        setLoading(true);
        setError('');
        setLogs([]);
        setStats([]);

        const eventSource = new EventSource(`http://localhost:3001/api/analyze-stream?path=${encodeURIComponent(path)}`);

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'log') {
                setLogs(prev => [...prev, data.message].slice(-8));
            } else if (data.type === 'done') {
                setStats(data.stats);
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
        const timeline = {};
        const fileStats = {};
        const hourStats = Array(24).fill(0);
        const dayStats = {};

        let longestMsg = { length: 0, text: '', author: '' };
        let shortestMsg = { length: Infinity, text: '', author: '' };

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
                    projects: new Set(),
                    commitDates: new Set(),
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
            if (hour >= 23 || hour <= 5) a.nightCommits++;
            if (hour >= 5 && hour <= 9) a.earlyCommits++;
            if (getDay(date) === 0 || getDay(date) === 6) a.weekendCommits++;
            a.totalMessageLength += msg.length;
            a.commitDates.add(dayKey);

            hourStats[hour]++;
            dayStats[dayKey] = (dayStats[dayKey] || 0) + 1;
            if (!timeline[monthKey]) timeline[monthKey] = { month: monthKey, commits: 0 };
            timeline[monthKey].commits++;

            if (msg.length > longestMsg.length) longestMsg = { length: msg.length, text: msg, author: canonicalName };
            if (msg.length > 0 && msg.length < shortestMsg.length) shortestMsg = { length: msg.length, text: msg, author: canonicalName };

            if (!projects[s.project]) projects[s.project] = { name: s.project, commits: 0, added: 0 };
            projects[s.project].commits++;
            projects[s.project].added += s.added;
        });

        const authorList = Object.values(authors).map(a => {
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
            return {
                ...a,
                netChange: a.added - a.deleted,
                streak: maxStreak,
                projectCount: a.projects.size,
                avgMsgLength: a.commits > 0 ? Math.round(a.totalMessageLength / a.commits) : 0,
                aliases: Array.from(a.aliases).filter(an => an !== a.name)
            };
        });

        const topDay = Object.entries(dayStats).sort((a, b) => b[1] - a[1])[0];
        const topHour = hourStats.indexOf(Math.max(...hourStats));

        return {
            authors: authorList,
            projects: Object.values(projects).sort((a, b) => b.commits - a.commits).slice(0, 5),
            timeline: Object.values(timeline).reverse(),
            totalCommits: filteredStats.length,
            totalAdded: authorList.reduce((acc, a) => acc + a.added, 0),
            totalDeleted: authorList.reduce((acc, a) => acc + a.deleted, 0),
            longestMsg,
            shortestMsg,
            topDay: { date: topDay?.[0], count: topDay?.[1] },
            topHour
        };
    }, [filteredStats]);

    const topLimit = 5;

    return (
        <div className="container">
            <header className="hero animate-fade-in">
                <h1 className="title">Git Analytics Hub</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '2rem' }}>
                    Real-time workspace analysis for your team's annual review.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                        <input
                            type="text"
                            placeholder="C:\Users\Mickael\Projects"
                            value={path}
                            onChange={(e) => setPath(e.target.value)}
                            disabled={loading}
                        />
                        <button onClick={analyze} disabled={loading}>
                            {loading ? 'Analyzing...' : 'Scan Workspace'}
                        </button>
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

            {processedStats && (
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
                            onExpand={() => setExpandedCard({ title: "The Committer", data: [...processedStats.authors].sort((a, b) => b.commits - a.commits), renderValue: a => a.commits, icon: Trophy })}
                            onMerge={setMergingAuthor}
                        />
                        <LeaderboardCard
                            title="The Builder"
                            icon={Zap}
                            color="#10b981"
                            tooltip="Most lines of code added. Lives in the editor."
                            data={[...processedStats.authors].sort((a, b) => b.added - a.added)}
                            renderValue={a => `+${a.added.toLocaleString()}`}
                            onExpand={() => setExpandedCard({ title: "The Builder", data: [...processedStats.authors].sort((a, b) => b.added - a.added), renderValue: a => `+${a.added.toLocaleString()}`, icon: Zap })}
                            onMerge={setMergingAuthor}
                        />
                        <LeaderboardCard
                            title="The Destroyer"
                            icon={Trash2}
                            color="#ef4444"
                            tooltip="Most lines deleted. The refactoring master."
                            data={[...processedStats.authors].sort((a, b) => b.deleted - a.deleted)}
                            renderValue={a => `-${a.deleted.toLocaleString()}`}
                            onExpand={() => setExpandedCard({ title: "The Destroyer", data: [...processedStats.authors].sort((a, b) => b.deleted - a.deleted), renderValue: a => `-${a.deleted.toLocaleString()}`, icon: Trash2 })}
                            onMerge={setMergingAuthor}
                        />
                        <LeaderboardCard
                            title="The Producer"
                            icon={Flame}
                            color="#f87171"
                            tooltip="Net value (Added - Deleted). The code factory."
                            data={[...processedStats.authors].sort((a, b) => b.netChange - a.netChange)}
                            renderValue={a => (a.netChange >= 0 ? '+' : '') + a.netChange.toLocaleString()}
                            onExpand={() => setExpandedCard({ title: "The Producer", data: [...processedStats.authors].sort((a, b) => b.netChange - a.netChange), renderValue: a => (a.netChange >= 0 ? '+' : '') + a.netChange.toLocaleString(), icon: Flame })}
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
                        />
                        <LeaderboardCard
                            title="The Minimalist"
                            icon={Zap}
                            color="#cbd5e1"
                            tooltip="Fewest lines added. Clean and quiet."
                            data={[...processedStats.authors].sort((a, b) => a.added - b.added)}
                            renderValue={a => `+${a.added}`}
                            onExpand={() => setExpandedCard({ title: "The Minimalist", data: [...processedStats.authors].sort((a, b) => a.added - b.added), renderValue: a => `+${a.added}`, icon: Zap })}
                            onMerge={setMergingAuthor}
                        />
                        <LeaderboardCard
                            title="The Hoarder"
                            icon={Trash2}
                            color="#cbd5e1"
                            tooltip="Fewest lines deleted. Never lets go of code."
                            data={[...processedStats.authors].sort((a, b) => a.deleted - b.deleted)}
                            renderValue={a => `-${a.deleted}`}
                            onExpand={() => setExpandedCard({ title: "The Hoarder", data: [...processedStats.authors].sort((a, b) => a.deleted - b.deleted), renderValue: a => `-${a.deleted}`, icon: Trash2 })}
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                            onMerge={setMergingAuthor}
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
                    </div>

                    <div className="stats-row" style={{ marginTop: '2rem' }}>
                        <div className="glass card flex-2">
                            <div className="card-header"><Activity color="#a855f7" size={20} /><h2>Activity Trend</h2></div>
                            <div className="chart-container">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={processedStats.timeline}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="month" stroke="var(--text-muted)" />
                                        <YAxis stroke="var(--text-muted)" />
                                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }} />
                                        <Line type="monotone" dataKey="commits" stroke="var(--primary)" strokeWidth={3} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="glass card flex-1">
                            <div className="card-header"><Flame color="#f87171" size={20} /><h2>Hottest Projects</h2></div>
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
                />
            )}

            {mergingAuthor && (
                <MergeDialog
                    isOpen={!!mergingAuthor}
                    onClose={() => setMergingAuthor(null)}
                    author={mergingAuthor}
                    allAuthors={processedStats.authors}
                    onMerge={mergeAuthors}
                    onRemoveAlias={removeAlias}
                />
            )}
        </div>
    );
}

export default App;
