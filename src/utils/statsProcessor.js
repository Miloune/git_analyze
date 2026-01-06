import { format, getHours, getDay, startOfMonth, eachMonthOfInterval } from 'date-fns';
import { getCanonicalName } from './gitUtils';

export const processStats = (filteredStats, aliasMap, hiddenAuthors, timeFilter) => {
    if (!filteredStats || !filteredStats.length) return null;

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
        const canonicalName = getCanonicalName(s.author, aliasMap);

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
};
