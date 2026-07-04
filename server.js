require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(cors());

// Serve static videos and HTML
app.use('/episodes', express.static(path.join(__dirname, 'EPISODES_OF_ANIMES')));
app.use(express.static(__dirname));

// Database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || 'ANIME_GROVE_DB',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Helper for joining the PDF schema efficiently
const BE_QUERY = `
    SELECT 
        A.TITLE as title, 
        A.TYPE as type, 
        A.RATING as rating,
        L.INFO as description, 
        A.POSTER_URL as poster_url, 
        A.BANNER_URL as banner_url
    FROM ANIME A 
    LEFT JOIN LATEST L ON A.TITLE = L.ANIME 
`;

// API Endpoints
app.use(express.json());

// ─── EXISTING ENDPOINTS ─────────────────────────────────────────────────────

app.get('/api/anime', async (req, res) => {
    try {
        const type_filter = req.query.type;
        const search_query = req.query.search;
        let query = BE_QUERY, params = [], conditions = [];
        if (type_filter) { conditions.push('A.TYPE = ?'); params.push(type_filter); }
        if (search_query) { conditions.push('A.TITLE LIKE ?'); params.push('%' + search_query + '%'); }
        if (conditions.length > 0) query += ' WHERE ' + conditions.join(' AND ');
        const [rows] = await pool.execute(query, params);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/episodes', async (req, res) => {
    try {
        const title = req.query.anime;
        if (!title) return res.status(400).json({ error: "Anime title required" });
        const [rows] = await pool.execute(
            'SELECT VIDEO_ID, SERVER_NAME, RATING, URL FROM VIDEO_LIST WHERE ANIME = ? ORDER BY VIDEO_ID ASC',
            [title]
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/add-watchlist', async (req, res) => {
    try {
        const { title } = req.body;
        if (!title) return res.status(400).json({ error: "Title required" });
        await pool.execute(
            `INSERT IGNORE INTO USER_LIST (ANIME, USER_NAME, STATUS, RATING) VALUES (?, 'codynn_user', 'WATCHING', 9.0)`,
            [title]
        );
        res.json({ success: true, message: "Added to your Watchlist!" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/popular', async (req, res) => {
    try {
        // Only return animes that have local poster+banner images (for the hero carousel)
        const [rows] = await pool.execute(
            BE_QUERY + " WHERE A.POSTER_URL LIKE '/public/%' ORDER BY A.RATING DESC"
        );
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/watchlist', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT U.STATUS as progress, A.TITLE as title, A.POSTER_URL as poster_url 
            FROM USER_LIST U JOIN ANIME A ON U.ANIME = A.TITLE 
            WHERE U.STATUS = 'WATCHING' LIMIT 5
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── NEW: USER AUTH ENDPOINTS ─────────────────────────────────────────────────

// Register a new user
app.post('/api/register', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Username and password required" });
        await pool.execute(
            'INSERT INTO USERS (USERNAME, PASSWORD) VALUES (?, ?)',
            [username, password]
        );
        res.json({ success: true, message: "Account created!", username });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            res.status(409).json({ error: "Username already taken" });
        } else {
            res.status(500).json({ error: err.message });
        }
    }
});

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) return res.status(400).json({ error: "Username and password required" });
        const [rows] = await pool.execute(
            'SELECT USER_ID, USERNAME FROM USERS WHERE USERNAME = ? AND PASSWORD = ?',
            [username, password]
        );
        if (rows.length === 0) return res.status(401).json({ error: "Invalid credentials" });
        res.json({ success: true, user: rows[0] });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── NEW: WATCH HISTORY ENDPOINTS ────────────────────────────────────────────

// Log an episode watch event
app.post('/api/watch-history', async (req, res) => {
    try {
        const { username, anime, episode_name, video_url } = req.body;
        if (!username || !anime || !episode_name) return res.status(400).json({ error: "Missing fields" });
        await pool.execute(
            'INSERT INTO WATCH_HISTORY (USERNAME, ANIME, EPISODE_NAME, VIDEO_URL) VALUES (?, ?, ?, ?)',
            [username, anime, episode_name, video_url || '']
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get watch history for a user
app.get('/api/watch-history', async (req, res) => {
    try {
        const { username } = req.query;
        if (!username) return res.status(400).json({ error: "Username required" });
        const [rows] = await pool.execute(`
            SELECT WH.HISTORY_ID, WH.ANIME, WH.EPISODE_NAME, WH.WATCHED_AT,
                   A.POSTER_URL as poster_url
            FROM WATCH_HISTORY WH
            LEFT JOIN ANIME A ON WH.ANIME = A.TITLE
            WHERE WH.USERNAME = ?
            ORDER BY WH.WATCHED_AT DESC
            LIMIT 20
        `, [username]);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// User rates an anime
app.post('/api/user/rate', async (req, res) => {
    try {
        const { username, anime, rating } = req.body;
        if (!username || !anime || rating === undefined) return res.status(400).json({ error: "Missing fields" });
        await pool.execute('INSERT INTO USER_RATINGS (USERNAME, ANIME, RATING) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE RATING = ?', [username, anime, rating, rating]);
        const [rows] = await pool.execute('SELECT AVG(RATING) as avg_rating FROM USER_RATINGS WHERE ANIME = ?', [anime]);
        if (rows[0].avg_rating) {
            await pool.execute('UPDATE ANIME SET RATING = ? WHERE TITLE = ?', [parseFloat(rows[0].avg_rating).toFixed(1), anime]);
        }
        res.json({ success: true, message: "Thanks for rating!" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── NEW: ADMIN & FEEDBACK ENDPOINTS ──────────────────────────────────────────

app.post('/api/feedback', async (req, res) => {
    try {
        const { username, message } = req.body;
        if (!username || !message) return res.status(400).json({ error: "Missing fields" });
        await pool.execute('INSERT INTO FEEDBACK (USERNAME, MESSAGE) VALUES (?, ?)', [username, message]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/feedback', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM FEEDBACK ORDER BY CREATED_AT DESC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/users', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT U.USERNAME, U.CREATED_AT, 
            (SELECT COUNT(*) FROM WATCH_HISTORY WH WHERE WH.USERNAME = U.USERNAME) as history_count
            FROM USERS U ORDER BY U.CREATED_AT DESC
        `);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/admin/user-details', async (req, res) => {
    try {
        const { username } = req.query;
        if (!username) return res.status(400).json({ error: "Username required" });
        const [users] = await pool.execute('SELECT USER_ID, USERNAME, CREATED_AT FROM USERS WHERE USERNAME = ?', [username]);
        if(users.length === 0) return res.status(404).json({error: "User not found"});
        const [history] = await pool.execute('SELECT ANIME, EPISODE_NAME, WATCHED_AT FROM WATCH_HISTORY WHERE USERNAME = ? ORDER BY WATCHED_AT DESC', [username]);
        const [feedback] = await pool.execute('SELECT MESSAGE, CREATED_AT FROM FEEDBACK WHERE USERNAME = ? ORDER BY CREATED_AT DESC', [username]);
        res.json({ user: users[0], history, feedback });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/anime', async (req, res) => {
    try {
        const { title, creator, type, rating, episodes, status, poster_url, banner_url, desc } = req.body;
        await pool.execute(
            'INSERT INTO ANIME (TITLE, CREATOR, TYPE, RATING, EPISODES, AIRED, ENDED, STATUS, POSTER_URL, BANNER_URL) VALUES (?, ?, ?, ?, ?, CURDATE(), NULL, ?, ?, ?)',
            [title, creator, type || 'TV SERIES', rating || 8.0, episodes || 12, status || 'ON-GOING', poster_url, banner_url]
        );
        // Automatically created row in LATEST by trigger, we just update it
        await pool.execute("UPDATE LATEST SET GROUP_NAME='AnimeGrove', INFO=? WHERE ANIME=?", [desc || '', title]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/admin/anime/rating', async (req, res) => {
    try {
        const { title, rating } = req.body;
        if (!title || rating === undefined) return res.status(400).json({ error: "Title and rating required" });
        const [result] = await pool.execute('UPDATE ANIME SET RATING = ? WHERE TITLE = ?', [rating, title]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "Anime not found" });
        res.json({ success: true, message: "Rating updated successfully" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/admin/episode', async (req, res) => {
    try {
        const { anime, server_name, url } = req.body;
        await pool.execute('INSERT INTO VIDEO_LIST (ANIME, SERVER_NAME, RATING, URL) VALUES (?, ?, 9.0, ?)', [anime, server_name, url]);
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get all music tracks
app.get('/api/music', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT MUSIC_ID, TITLE, AUDIO_URL, POSTER_URL, BANNER_URL FROM MUSIC_LIST ORDER BY MUSIC_ID ASC');
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get music library (albums with songs)
app.get('/api/music-library', async (req, res) => {
    try {
        // Get all anime for albums
        const [animeRows] = await pool.execute('SELECT TITLE, POSTER_URL, BANNER_URL FROM ANIME WHERE POSTER_URL LIKE "/public/%" ORDER BY TITLE ASC');
        // Get music tracks
        const [musicRows] = await pool.execute('SELECT MUSIC_ID, TITLE, AUDIO_URL FROM MUSIC_LIST ORDER BY MUSIC_ID ASC');
        
        const albums = animeRows.map(anime => ({

            title: anime.TITLE + ' Soundtrack',
            poster_url: anime.POSTER_URL,
            banner_url: anime.BANNER_URL,
            songs: musicRows.map(track => ({
                id: track.MUSIC_ID,
                name: track.TITLE,
                performer: anime.TITLE, // or 'Various Artists'
                rating: 9.0,
                length: 3.5,
                audio_url: track.AUDIO_URL
            }))
        }));
        
        res.json(albums);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Add a new music track
app.post('/api/admin/music', async (req, res) => {
    try {
        const { title, audio_url, poster_url, banner_url } = req.body;
        if (!title || !audio_url) return res.status(400).json({ error: "Title and audio URL required" });
        await pool.execute(
            'INSERT INTO MUSIC_LIST (TITLE, AUDIO_URL, POSTER_URL, BANNER_URL) VALUES (?, ?, ?, ?)',
            [title, audio_url, poster_url || '/public/POSTER/MUSIC.jpg', banner_url || '/public/BANNER/MUSIC_BANNER.jpg']
        );
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Delete a music track
app.delete('/api/admin/music', async (req, res) => {
    try {
        const { id } = req.body;
        if (!id) return res.status(400).json({ error: "Music ID required" });
        const [result] = await pool.execute('DELETE FROM MUSIC_LIST WHERE MUSIC_ID = ?', [id]);
        if (result.affectedRows === 0) return res.status(404).json({ error: "Music not found" });
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// Startup tasks
(async () => {
    try {
        await pool.query(`CREATE TABLE IF NOT EXISTS FEEDBACK (ID INT AUTO_INCREMENT PRIMARY KEY, USERNAME VARCHAR(50), MESSAGE TEXT, CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
        await pool.query(`CREATE TABLE IF NOT EXISTS USER_RATINGS (ID INT AUTO_INCREMENT PRIMARY KEY, USERNAME VARCHAR(50), ANIME VARCHAR(150), RATING FLOAT, UNIQUE KEY(USERNAME, ANIME))`);
        await pool.query(`INSERT IGNORE INTO USERS (USERNAME, PASSWORD) VALUES ('admin', 'admin123')`);
    } catch (e) { console.error('DB Startup Error:', e.message); }
})();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Anime Grove server running on http://127.0.0.1:${PORT}`);
});
