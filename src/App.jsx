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

function App() {
    const [path, setPath] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState([]);
    const [logs, setLogs] = useState([]);
    const [error, setError] = useState('');
    const [timeFilter, setTimeFilter] = useState('all');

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

            if (!authors[s.author]) {
                authors[s.author] = {
                    name: s.author,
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
                    commitDates: new Set()
                };
            }
            const a = authors[s.author];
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

            if (msg.length > longestMsg.length) longestMsg = { length: msg.length, text: msg, author: s.author };
            if (msg.length > 0 && msg.length < shortestMsg.length) shortestMsg = { length: msg.length, text: msg, author: s.author };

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
                avgMsgLength: Math.round(a.totalMessageLength / a.commits)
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
                        <div className="glass card">
                            <div className="card-header">
                                <Trophy size={18} color="#fbbf24" />
                                <h3>The Committer</h3>
                                <MetricTooltip text="Most frequent pusher. Quality? Maybe. Quantity? Definitely." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.commits - a.commits).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.commits}</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Zap size={18} color="#10b981" />
                                <h3>The Builder</h3>
                                <MetricTooltip text="Most lines of code added. Lives in the editor." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.added - a.added).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value" style={{ color: '#10b981' }}>+{author.added.toLocaleString()}</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trash2 size={18} color="#ef4444" />
                                <h3>The Destroyer</h3>
                                <MetricTooltip text="Most lines deleted. The refactoring master." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.deleted - a.deleted).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value" style={{ color: '#ef4444' }}>-{author.deleted.toLocaleString()}</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Flame size={18} color="#f87171" />
                                <h3>The Producer</h3>
                                <MetricTooltip text="Net value (Added - Deleted). The code factory." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.netChange - a.netChange).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value" style={{ color: author.netChange >= 0 ? '#10b981' : '#ef4444' }}>
                                        {author.netChange >= 0 ? '+' : ''}{author.netChange.toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Activity size={18} color="#3b82f6" />
                                <h3>The Consistent</h3>
                                <MetricTooltip text="Longest commit streak. Iron will and zero social life." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.streak - a.streak).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.streak} days</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Moon size={18} color="#818cf8" />
                                <h3>The Night Owl</h3>
                                <MetricTooltip text="Commits between 11PM and 5AM. Does this person sleep?" />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.nightCommits - a.nightCommits).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.nightCommits} logs</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Sun size={18} color="#fbbf24" />
                                <h3>The Early Bird</h3>
                                <MetricTooltip text="Commits between 5AM and 9AM. First in (mentally)." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.earlyCommits - a.earlyCommits).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.earlyCommits} logs</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Calendar size={18} color="#f472b6" />
                                <h3>Weekend Warrior</h3>
                                <MetricTooltip text="Commits on weekends. Dedicated or desperate?" />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.weekendCommits - a.weekendCommits).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.weekendCommits} logs</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <GitMerge size={18} color="#a78bfa" />
                                <h3>The Merger</h3>
                                <MetricTooltip text="Most merge commits. The gatekeeper." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.merges - a.merges).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.merges} merges</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Search size={18} color="#2dd4bf" />
                                <h3>The Bug Hunter</h3>
                                <MetricTooltip text="Commits with 'fix' or 'bug'. The cleaning crew." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.fixes - a.fixes).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.fixes} fixes</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Layers size={18} color="#fb923c" />
                                <h3>The Multi-Tasker</h3>
                                <MetricTooltip text="Worked on the most projects. Everywhere at once." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.projectCount - a.projectCount).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.projectCount} proj.</div>
                                </div>
                            ))}
                        </div>

                        {/* NEW METRICS: The Opposites */}
                        <div className="glass card">
                            <div className="card-header">
                                <Coffee size={18} color="#94a3b8" />
                                <h3>The Tourist</h3>
                                <MetricTooltip text="Fewest commits. Just here for the coffee?" />
                            </div>
                            {[...processedStats.authors].sort((a, b) => a.commits - b.commits).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.commits} logs</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Zap size={18} color="#cbd5e1" style={{ opacity: 0.5 }} />
                                <h3>The Minimalist</h3>
                                <MetricTooltip text="Fewest lines added. Clean and quiet." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => a.added - b.added).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">+{author.added}</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Trash2 size={18} color="#cbd5e1" style={{ opacity: 0.5 }} />
                                <h3>The Hoarder</h3>
                                <MetricTooltip text="Fewest lines deleted. Never lets go of code." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => a.deleted - b.deleted).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">0 deleted?</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <MessageSquare size={18} color="#e879f9" />
                                <h3>The Philosopher</h3>
                                <MetricTooltip text="Longest average commit messages. Deep thoughts." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.avgMsgLength - a.avgMsgLength).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.avgMsgLength} chars</div>
                                </div>
                            ))}
                        </div>

                        <div className="glass card">
                            <div className="card-header">
                                <Search size={18} color="#94a3b8" />
                                <h3>The Concise</h3>
                                <MetricTooltip text="Shortest average commit messages. No time to chat." />
                            </div>
                            {[...processedStats.authors].sort((a, b) => a.avgMsgLength - b.avgMsgLength).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-name">{author.name}</div>
                                    <div className="stat-value">{author.avgMsgLength} chars</div>
                                </div>
                            ))}
                        </div>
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
        </div>
    );
}

export default App;
