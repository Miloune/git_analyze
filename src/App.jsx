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
    Zap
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
import { format, startOfMonth, endOfMonth, eachMonthOfInterval, isWithinInterval } from 'date-fns';

function App() {
    const [path, setPath] = useState('');
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState([]);
    const [error, setError] = useState('');

    const analyze = async () => {
        if (!path) return;
        setLoading(true);
        setError('');
        try {
            const response = await fetch('/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workspacePath: path })
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setStats(data.stats);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const processedStats = useMemo(() => {
        if (!stats.length) return null;

        const authors = {};
        stats.forEach(s => {
            if (!authors[s.author]) {
                authors[s.author] = { name: s.author, commits: 0, added: 0, deleted: 0, projects: new Set() };
            }
            authors[s.author].commits++;
            authors[s.author].added += s.added;
            authors[s.author].deleted += s.deleted;
            authors[s.author].projects.add(s.project);
        });

        const timeline = {};
        stats.forEach(s => {
            const month = format(new Date(s.timestamp), 'MMM yyyy');
            if (!timeline[month]) timeline[month] = { month, commits: 0 };
            timeline[month].commits++;
        });

        return {
            authors: Object.values(authors).sort((a, b) => b.commits - a.commits),
            timeline: Object.values(timeline).reverse(),
            totalCommits: stats.length,
            totalAdded: Object.values(authors).reduce((acc, a) => acc + a.added, 0),
            totalDeleted: Object.values(authors).reduce((acc, a) => acc + a.deleted, 0),
        };
    }, [stats]);

    const topLimit = 5;

    return (
        <div className="container">
            <header className="hero animate-fade-in">
                <h1 className="title">Git Analytics Hub</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', marginBottom: '2rem' }}>
                    Analyze your workspace and discover your team's funny milestones.
                </p>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', alignItems: 'center' }}>
                    <input
                        type="text"
                        placeholder="C:\Users\Mickael\Projects"
                        value={path}
                        onChange={(e) => setPath(e.target.value)}
                    />
                    <button onClick={analyze} disabled={loading}>
                        {loading ? 'Analyzing...' : 'Scan Workspace'}
                    </button>
                </div>
                {error && <p style={{ color: '#ef4444', marginTop: '1rem' }}>{error}</p>}
            </header>

            {processedStats && (
                <div className="animate-fade-in">
                    <div className="stats-grid">
                        <div className="glass card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ background: 'rgba(59, 130, 246, 0.2)', padding: '1rem', borderRadius: '1rem' }}>
                                <GitCommit color="#3b82f6" size={32} />
                            </div>
                            <div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Commits</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{processedStats.totalCommits}</div>
                            </div>
                        </div>
                        <div className="glass card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '1rem', borderRadius: '1rem' }}>
                                <PlusCircle color="#10b981" size={32} />
                            </div>
                            <div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Lines Created</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{processedStats.totalAdded.toLocaleString()}</div>
                            </div>
                        </div>
                        <div className="glass card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                            <div style={{ background: 'rgba(239, 68, 68, 0.2)', padding: '1rem', borderRadius: '1rem' }}>
                                <MinusCircle color="#ef4444" size={32} />
                            </div>
                            <div>
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Lines Deleted</div>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{processedStats.totalDeleted.toLocaleString()}</div>
                            </div>
                        </div>
                    </div>

                    <div className="stats-grid">
                        {/* The Committer */}
                        <div className="glass card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                <Trophy color="#fbbf24" size={24} />
                                <h2 style={{ margin: 0 }}>The Committer</h2>
                            </div>
                            {processedStats.authors.slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-info">
                                        <div className="author-name">{author.name}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{author.projects.size} projects</div>
                                    </div>
                                    <div className="stat-value">{author.commits} commits</div>
                                </div>
                            ))}
                        </div>

                        {/* The Builder */}
                        <div className="glass card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                <Zap color="#10b981" size={24} />
                                <h2 style={{ margin: 0 }}>The Builder</h2>
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.added - a.added).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-info">
                                        <div className="author-name">{author.name}</div>
                                    </div>
                                    <div className="stat-value" style={{ color: '#10b981' }}>+{author.added.toLocaleString()}</div>
                                </div>
                            ))}
                        </div>

                        {/* The Destroyer */}
                        <div className="glass card">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                                <Trash2 color="#ef4444" size={24} />
                                <h2 style={{ margin: 0 }}>The Destroyer</h2>
                            </div>
                            {[...processedStats.authors].sort((a, b) => b.deleted - a.deleted).slice(0, topLimit).map((author, i) => (
                                <div key={author.name} className="leaderboard-item">
                                    <span className={`rank rank-${i + 1}`}>{i + 1}</span>
                                    <div className="author-info">
                                        <div className="author-name">{author.name}</div>
                                    </div>
                                    <div className="stat-value" style={{ color: '#ef4444' }}>-{author.deleted.toLocaleString()}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass card" style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <Activity color="#a855f7" size={24} />
                            <h2 style={{ margin: 0 }}>Activity Over Time</h2>
                        </div>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={processedStats.timeline}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                    <XAxis dataKey="month" stroke="var(--text-muted)" />
                                    <YAxis stroke="var(--text-muted)" />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                                        itemStyle={{ color: '#60a5fa' }}
                                    />
                                    <Line type="monotone" dataKey="commits" stroke="var(--primary)" strokeWidth={3} dot={{ fill: 'var(--primary)', r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
