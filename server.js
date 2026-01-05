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

app.post('/api/analyze', async (req, res) => {
    const { workspacePath } = req.body;

    if (!workspacePath || !fs.existsSync(workspacePath)) {
        return res.status(400).json({ error: 'Invalid workspace path' });
    }

    try {
        // Find all .git directories
        // We search for directories that contain a .git folder
        const gitDirs = await fg(['**/.git'], {
            cwd: workspacePath,
            onlyDirectories: true,
            deep: 5, // Limit depth for performance
            ignore: ['**/node_modules/**', '**/bower_components/**'],
        });

        const projectPaths = gitDirs.map(dir => path.join(workspacePath, path.dirname(dir)));

        const allStats = [];

        for (const projectPath of projectPaths) {
            const git = simpleGit(projectPath);
            const isRepo = await git.checkIsRepo();

            if (isRepo) {
                const projectName = path.basename(projectPath);
                // Get all authors and their stats
                // --numstat gives added/deleted lines
                // %aN is author name
                const log = await git.raw([
                    'log',
                    '--all',
                    '--numstat',
                    '--pretty=format:COMMIT|%aN|%aE|%at'
                ]);

                const commits = parseGitLog(log, projectName);
                allStats.push(...commits);
            }
        }

        res.json({ stats: allStats });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

function parseGitLog(log, projectName) {
    const lines = log.split('\n');
    const commits = [];
    let currentCommit = null;

    for (const line of lines) {
        if (line.startsWith('COMMIT|')) {
            const parts = line.split('|');
            currentCommit = {
                project: projectName,
                author: parts[1],
                email: parts[2],
                timestamp: parseInt(parts[3]) * 1000,
                added: 0,
                deleted: 0
            };
            commits.push(currentCommit);
        } else if (line.trim() && currentCommit) {
            const parts = line.split('\t');
            if (parts.length === 3) {
                const added = parseInt(parts[0]) || 0;
                const deleted = parseInt(parts[1]) || 0;
                currentCommit.added += added;
                currentCommit.deleted += deleted;
            }
        }
    }

    return commits;
}

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
