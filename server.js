import express from 'express';
import cors from 'cors';
import { simpleGit } from 'simple-git';
import fg from 'fast-glob';
import path from 'path';
import fs from 'fs';

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const ALIASES_FILE = path.join(process.cwd(), 'aliases.json');

// Helper to read aliases
const readAliases = () => {
    if (fs.existsSync(ALIASES_FILE)) {
        try {
            const data = fs.readFileSync(ALIASES_FILE, 'utf8');
            return JSON.parse(data);
        } catch (e) {
            console.error('Error reading aliases file:', e);
            return {};
        }
    }
    return {};
};

// Helper to save aliases
const saveAliases = (aliases) => {
    try {
        fs.writeFileSync(ALIASES_FILE, JSON.stringify(aliases, null, 2), 'utf8');
    } catch (e) {
        console.error('Error saving aliases file:', e);
    }
};

app.get('/api/aliases', (req, res) => {
    res.json(readAliases());
});

app.post('/api/aliases', (req, res) => {
    const aliases = req.body;
    saveAliases(aliases);
    res.json({ success: true });
});

app.get('/api/analyze-stream', async (req, res) => {
    const workspacePath = req.query.path;

    if (!workspacePath || !fs.existsSync(workspacePath)) {
        return res.status(400).json({ error: 'Invalid workspace path' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendLog = (message, status = 'info') => {
        res.write(`data: ${JSON.stringify({ type: 'log', message, status })}\n\n`);
    };

    try {
        sendLog(`🚀 Scanning workspace: ${workspacePath}...`);

        const gitDirs = await fg(['**/.git'], {
            cwd: workspacePath,
            onlyDirectories: true,
            deep: 5,
            ignore: ['**/node_modules/**', '**/bower_components/**', '**/dist/**', '**/.next/**', '**/build/**'],
        });

        const projectPaths = gitDirs.map(dir => path.join(workspacePath, path.dirname(dir)));
        sendLog(`📂 Found ${projectPaths.length} Git repositories.`);

        const allStats = [];

        for (let i = 0; i < projectPaths.length; i++) {
            const projectPath = projectPaths[i];
            const projectName = path.basename(projectPath);

            sendLog(`🔍 [${i + 1}/${projectPaths.length}] Analyzing ${projectName}...`);

            const git = simpleGit(projectPath);
            const isRepo = await git.checkIsRepo();

            if (isRepo) {
                const log = await git.raw([
                    'log',
                    '--all',
                    '--numstat',
                    '--pretty=format:COMMIT|%aN|%aE|%at|%s|%P'
                ]);

                const commits = parseGitLog(log, projectName);
                allStats.push(...commits);
            }
        }

        sendLog(`✅ Analysis complete! Processing ${allStats.length} commits...`, 'success');
        res.write(`data: ${JSON.stringify({ type: 'done', stats: allStats })}\n\n`);
        res.end();
    } catch (error) {
        console.error(error);
        res.write(`data: ${JSON.stringify({ type: 'error', error: error.message })}\n\n`);
        res.end();
    }
});

function parseGitLog(log, projectName) {
    const lines = log.split('\n');
    const commits = [];
    let currentCommit = null;

    for (const line of lines) {
        if (line.startsWith('COMMIT|')) {
            const parts = line.split('|');
            const parents = (parts[5] || '').split(' ').filter(p => p.length > 0);

            currentCommit = {
                project: projectName,
                author: parts[1],
                email: parts[2],
                timestamp: parseInt(parts[3]) * 1000,
                message: parts[4],
                isMerge: parents.length > 1,
                added: 0,
                deleted: 0,
                files: []
            };
            commits.push(currentCommit);
        } else if (line.trim() && currentCommit) {
            const parts = line.split('\t');
            if (parts.length === 3) {
                const added = parseInt(parts[0]) || 0;
                const deleted = parseInt(parts[1]) || 0;
                const file = parts[2];
                currentCommit.added += added;
                currentCommit.deleted += deleted;
                if (file) currentCommit.files.push(file);
            }
        }
    }

    return commits;
}

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
