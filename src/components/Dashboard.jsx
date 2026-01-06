import React from 'react';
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
    AlertTriangle,
    GitMerge,
    Search,
    MessageSquare,
    Clock,
    Code,
    TrendingUp,
    Target,
    Recycle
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
import { LeaderboardCard } from './Common';

export const Dashboard = ({ processedStats, setExpandedCard, podiumRef, podiumSeen, avatarMap }) => {
    if (!processedStats) return null;

    return (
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
    );
};
