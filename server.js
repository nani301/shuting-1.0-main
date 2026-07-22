const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Initialize JSON database if it doesn't exist
let db = { users: {}, saves: {} };
if (fs.existsSync(DB_FILE)) {
    try {
        db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    } catch (e) {
        console.error('Failed to parse db.json', e);
    }
} else {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function saveDb() {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Routes

// Login/Register
app.post('/api/login', (req, res) => {
    const { username } = req.body;
    if (!username) return res.status(400).json({ error: 'Username required' });

    if (db.users[username]) {
        res.json({ message: 'Login successful', username });
    } else {
        // Register new user automatically
        db.users[username] = { username };
        db.saves[username] = {
            username, score: 0, level: 0, rounds: 0, kills: 0, bullets: 0, powerups: 0, time: 0,
            coins: 0, totalCoins: 0, totalRuns: 0, highScore: 0,
            metaDamage: 0, metaFireRate: 0, metaMaxHealth: 0,
            metaVoidMastery: false, unlockedVoidMastery: false
        };
        saveDb();
        res.json({ message: 'Registration successful', username });
    }
});

// Load Save Data
app.get('/api/load/:username', (req, res) => {
    const { username } = req.params;
    const save = db.saves[username];
    if (save) {
        res.json(save);
    } else {
        res.status(404).json({ error: 'Save not found' });
    }
});

// Update Save Data
app.post('/api/save', (req, res) => {
    const data = req.body;
    if (!data || !data.username) return res.status(400).json({ error: 'Invalid save data' });

    if (!db.saves[data.username]) {
        return res.status(404).json({ error: 'Save not found for user' });
    }

    db.saves[data.username] = {
        ...db.saves[data.username],
        ...data
    };
    
    saveDb();
    res.json({ message: 'Save successful' });
});

// Leaderboard
app.get('/api/leaderboard', (req, res) => {
    // Sort saves by highScore descending and get top 10
    const topSaves = Object.values(db.saves)
        .sort((a, b) => (b.highScore || 0) - (a.highScore || 0))
        .slice(0, 10)
        .map(save => ({
            username: save.username,
            highScore: save.highScore,
            totalRuns: save.totalRuns
        }));
        
    res.json(topSaves);
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
