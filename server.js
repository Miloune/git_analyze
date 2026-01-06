import express from 'express';
import fileUpload from 'express-fileupload';
import cors from 'cors';
import { simpleGit } from 'simple-git';
import fg from 'fast-glob';
import path from 'path';
import fs from 'fs';

const PORT = 3001;
const ALIASES_FILE = path.join(process.cwd(), 'aliases.json');
const HIDDEN_FILE = path.join(process.cwd(), 'hidden.json');
const CACHE_FILE = path.join(process.cwd(), 'cache.json');
const AVATARS_FILE = path.join(process.cwd(), 'avatars.json');
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(fileUpload());
app.use('/uploads', express.static(UPLOADS_DIR));

// Helper to read JSON files safely
const readJson = (file) => {
    if (fs.existsSync(file)) {
        try {
            const data = fs.readFileSync(file, 'utf8');
            return JSON.parse(data);
        } catch (e) {
            console.error(`Error reading file ${file}:`, e);
            return null;
        }
    }
    return null;
};

// Helper to save JSON files
const saveJson = (file, data) => {
    try {
        fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
    } catch (e) {
        console.error(`Error saving file ${file}:`, e);
    }
};

app.get('/api/aliases', (req, res) => {
    res.json(readJson(ALIASES_FILE) || {});
});

app.post('/api/aliases', (req, res) => {
    saveJson(ALIASES_FILE, req.body);
    res.json({ success: true });
});

app.get('/api/hidden-authors', (req, res) => {
    res.json(readJson(HIDDEN_FILE) || []);
});

app.post('/api/hidden-authors', (req, res) => {
    saveJson(HIDDEN_FILE, req.body);
    res.json({ success: true });
});

app.get('/api/avatars', (req, res) => {
    res.json(readJson(AVATARS_FILE) || {});
});

app.post('/api/delete-avatar', (req, res) => {
    const { author } = req.body;
    if (!author) {
        return res.status(400).json({ error: 'Author name is required' });
    }

    const avatars = readJson(AVATARS_FILE) || {};
    delete avatars[author];
    saveJson(AVATARS_FILE, avatars);

    res.json({ success: true });
});

app.post('/api/upload-avatar', (req, res) => {
    if (!req.files || !req.files.avatar) {
        return res.status(400).json({ error: 'No avatar uploaded' });
    }

    const { author } = req.body;
    if (!author) {
        return res.status(400).json({ error: 'Author name is required' });
    }

    const avatar = req.files.avatar;
    const ext = path.extname(avatar.name);
    const safeName = author.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileName = `${safeName}_${Date.now()}${ext}`;
    const filePath = path.join(UPLOADS_DIR, fileName);

    avatar.mv(filePath, (err) => {
        if (err) return res.status(500).send(err);

        const avatars = readJson(AVATARS_FILE) || {};
        avatars[author] = `http://localhost:${PORT}/uploads/${fileName}`;
        saveJson(AVATARS_FILE, avatars);

        res.json({ success: true, url: avatars[author] });
    });
});

app.get('/api/analyze-stream', async (req, res) => {
    let rawPath = req.query.path;
    const forceRefresh = req.query.refresh === 'true';

    if (!rawPath) {
        return res.status(400).json({ error: 'Path is required' });
    }

    // Normalize path: absolute, consistent separators, no trailing slash
    const workspacePath = path.resolve(rawPath).replace(/[\\/]$/, '');
    // Cache key should be case-insensitive on Windows for better matching
    const cacheKey = workspacePath.toLowerCase();

    if (!fs.existsSync(workspacePath)) {
        return res.status(400).json({ error: 'Invalid workspace path' });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const sendLog = (message, status = 'info') => {
        res.write(`data: ${JSON.stringify({ type: 'log', message, status })}\n\n`);
    };

    try {
        const cache = readJson(CACHE_FILE) || {};

        if (!forceRefresh && cache[cacheKey]) {
            sendLog(`📦 Loading cached results for: ${workspacePath}...`, 'success');
            // Small delay to allow frontend to set up
            await new Promise(r => setTimeout(r, 500));
            res.write(`data: ${JSON.stringify({ type: 'done', stats: cache[cacheKey], cached: true })}\n\n`);
            res.end();
            return;
        }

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

        // Save to cache
        cache[cacheKey] = allStats;
        saveJson(CACHE_FILE, cache);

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
