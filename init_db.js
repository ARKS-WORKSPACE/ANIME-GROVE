require('dotenv').config();
const mysql = require('mysql2/promise');

// ── Episodes (local mp4 files served via /episodes route) ──────────────────
const EPISODES = [
  { name: 'Episode 1', url: '/episodes/Berserk - S01E01 - 4x3.mp4' },
  { name: 'Episode 2', url: '/episodes/Berserk - S01E02 - 4x3.mp4' },
  { name: 'Episode 3', url: '/episodes/Fushigi Yuugi - 4x3 - S01E02.mp4' },
  { name: 'Episode 4', url: '/episodes/Fushigi Yuugi - 4x3 - S01E03.mp4' },
  { name: 'Episode 5', url: '/episodes/Fushigi Yuugi - 4x3 - S01E11.mp4' },
  { name: 'Episode 6', url: '/episodes/Megas XLR - S01E01 - 4x3.mp4' },
  { name: 'Episode 7', url: '/episodes/Megas XLR - S01E02 - 4x3.mp4' },
  { name: 'Episode 8', url: '/episodes/Megas XLR - S01E03 - 4x3.mp4' },
  { name: 'Episode 9', url: '/episodes/Nadia - The Secret of Blue Water S01E01 - The Girl at the Eiffel Tower.mp4' },
  { name: 'Episode 10', url: '/episodes/Slayers - S01E01 - 4x3.mp4' },
  { name: 'Episode 11', url: '/episodes/Slayers - S01E02 - 4x3.mp4' }
];

// ── All anime data ──────────────────────────────────────────────────────────
// Poster/Banner: local /public/ path if file exists, otherwise reliable remote URL
const ALL_ANIME = [
  // ── Naruto Universe (remote URLs – no local files uploaded)
  {
    title: 'NARUTO ORIGINAL', id: 1, creator: 'Masashi Kishimoto', type: 'TV SERIES', rating: 9.27, eps: 220, aired: '2002-10-03', ended: '2007-02-08', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmQ5NGFiNWEtMmMyMC00MDdiLTg4YjktOGY5Yzc2MDUxMTE1XkEyXkFqcGdeQXVyNTA4NzY1MzY@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://static1.cbrimages.com/wordpress/wp-content/uploads/2023/10/naruto-original-series-team-7.jpg',
    desc: 'A young ninja with a demon fox sealed inside him dreams of becoming the greatest ninja in his village.'
  },
  {
    title: 'NARUTO SHIPPUDEN', id: 2, creator: 'Masashi Kishimoto', type: 'TV SERIES', rating: 9.81, eps: 500, aired: '2007-02-15', ended: '2017-03-23', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZGFiMWFhNDAtMzUyZS00NmQ2LTg2ZjEtNDcxNDhlMTcwNTA1XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://m.media-amazon.com/images/S/pv-target-images/343209581ea3bfe7099718428ade3eecda1ce74345d06fb4288002df3af4c5b1.jpg',
    desc: 'Naruto returns after two years of training to face the growing threat of the criminal organization Akatsuki.'
  },
  {
    title: 'BORUTO:NARUTO THE MOVIE', id: 3, creator: 'UKYO KODACHI', type: 'MOVIE', rating: 9.03, eps: 4, aired: '2015-08-07', ended: '2015-08-07', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmQ1NzQ0MTYtODhmMy00Mjk0LTg5NGEtMWQ4NGQwMTlhOTliXkEyXkFqcGc@._V1_.jpg',
    banner: 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1200x675/catalog/crunchyroll/0511fcf14b7e80fc85d68d1b11ca3d38.jpe',
    desc: 'Boruto enters the Chunin Exams to impress his father Naruto, but a new threat emerges.'
  },
  {
    title: 'BORUTO:NARUTO NEXT GENERATIONS', id: 4, creator: 'UKYO KODACHI', type: 'TV SERIES', rating: 8.53, eps: 83, aired: '2017-04-05', ended: '2018-11-26', status: 'ON-GOING',
    poster: 'https://m.media-amazon.com/images/M/MV5BYzA2ZWI2MTUtMGMzZi00NDNiLThlNGEtZGViMmQwN2U2NTUyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://m.media-amazon.com/images/S/pv-target-images/b4eeeff4f2a7dbaf6c32c2595bf63640274291c9533f81e3aa8f3ccdeda195d2.jpg',
    desc: 'The son of Naruto carries on his father\'s legacy while forging his own path as a ninja.'
  },
  {
    title: 'The Day Naruto Became Hokage', id: 5, creator: 'Masashi Kishimoto', type: 'OVA', rating: 8.53, eps: 1, aired: '2016-05-04', ended: '2016-05-04', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmZmNmZhZTMtYTg0NS00Y2IxLThhNTgtMGQxNzAwOGMzZTVkXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://wallpapers.com/images/featured/the-day-naruto-became-hokage-bzh1d5x6nd35y7j0.jpg',
    desc: 'A short OVA showing the chaotic day Naruto finally becomes Hokage.'
  },
  {
    title: 'KIMI NO NA WA', id: 7, creator: 'MAKATO SHINKAI', type: 'MOVIE', rating: 10, eps: 1, aired: '2016-08-26', ended: '2016-08-26', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BNGYyNmI3M2YtNzYzZS00OTViLTkxYjAtZDIyZmE1Y2U1ZmQ2XkEyXkFqcGdeQXVyMTA4NjE0NjEy._V1_.jpg',
    banner: 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1200x675/catalog/crunchyroll/61f4fa9b09af07c5cbdeaba00ad4fd41.jpe',
    desc: 'Two strangers find themselves linked in a bizarre way across time and space.'
  },

  // ── Animes with LOCAL poster + banner files ─────────────────────────────
  {
    title: 'BOKU NO HERO ACADEMIA', id: 6, creator: 'Kohei Horikoshi', type: 'TV SERIES', rating: 9.53, eps: 75, aired: '2016-04-03', ended: '2020-01-01', status: 'ON-GOING',
    poster: '/public/POSTER/MY_HERO_ACADEMIA.jpg', banner: '/public/BANNER/MY_HER_ACADEMIA_BANNER.jpg',
    desc: 'A boy born without superpowers enrolls in a hero academy to become the greatest hero.'
  },
  {
    title: 'Attack on Titan', id: 8, creator: 'Hajime Isayama', type: 'TV SERIES', rating: 9.8, eps: 75, aired: '2013-04-07', ended: '2023-11-05', status: 'COMPLETED',
    poster: '/public/POSTER/ATTACK_ON_TITAN.jpg', banner: '/public/BANNER/ATTACK_ON_TITAN_BANNER.jpg',
    desc: 'Mankind is forced to live behind enormous walls after near extinction by monstrous humanoid titans.'
  },
  {
    title: 'Demon Slayer', id: 9, creator: 'Koyoharu Gotouge', type: 'TV SERIES', rating: 9.5, eps: 44, aired: '2019-04-06', ended: '2021-12-05', status: 'ON-GOING',
    poster: '/public/POSTER/DEMON_SLAYER.jpg', banner: '/public/BANNER/DEMON_SLAYER_BANNER.jpg',
    desc: 'A boy joins the Demon Slayer Corps to find a cure for his demonized sister and avenge his family.'
  },
  {
    title: 'Jujutsu Kaisen', id: 10, creator: 'Gege Akutami', type: 'TV SERIES', rating: 9.6, eps: 47, aired: '2020-10-03', ended: '2023-12-21', status: 'ON-GOING',
    poster: '/public/POSTER/JUJUTSU_KAISEN.jpg', banner: '/public/BANNER/JUJUTSU_KAISEN_BANNER.jpg',
    desc: 'A boy swallows a cursed talisman and becomes cursed himself, enrolling in a shaman school.'
  },
  {
    title: 'Black Clover', id: 11, creator: 'Yuki Tabata', type: 'TV SERIES', rating: 8.7, eps: 170, aired: '2017-10-03', ended: '2021-03-30', status: 'COMPLETED',
    poster: '/public/POSTER/BLACK_CLOVER.jpg', banner: '/public/BANNER/BLACK_CLOVER_BANNER.jpg',
    desc: 'Asta and Yuno are orphans who dream of becoming the Wizard King in a world where magic is everything.'
  },
  {
    title: 'Berserk', id: 12, creator: 'Kentaro Miura', type: 'TV SERIES', rating: 9.1, eps: 25, aired: '1997-10-07', ended: '1998-03-31', status: 'COMPLETED',
    poster: '/public/POSTER/BERSERK.jpg', banner: '/public/BANNER/BERSERK_BANNER.jpg',
    desc: 'A mercenary warrior joins a group of fighters and battles pure evil in a dark medieval fantasy world.'
  },
  {
    title: 'Fushigi Yuugi', id: 13, creator: 'Yuu Watase', type: 'TV SERIES', rating: 8.2, eps: 52, aired: '1995-04-06', ended: '1996-03-28', status: 'COMPLETED',
    poster: '/public/POSTER/FUSHIGI_YUUGI.jpg', banner: '/public/BANNER/FUSHIGI_YUUGI_BANNER.jpg',
    desc: 'Two girls are transported into an ancient Chinese book and experience a world of magic and romance.'
  },
  {
    title: 'Megas XLR', id: 14, creator: 'George Krstic', type: 'TV SERIES', rating: 8.0, eps: 26, aired: '2004-05-01', ended: '2005-01-15', status: 'COMPLETED',
    poster: '/public/POSTER/MEGAS_XLR.jpg', banner: '/public/BANNER/MEGAS_XLR_BANNER.jpg',
    desc: 'A Jersey slacker discovers a giant robot from the future and battles alien invaders for fun.'
  },
  {
    title: 'Nadia: The Secret of Blue Water', id: 15, creator: 'Hideaki Anno', type: 'TV SERIES', rating: 8.4, eps: 39, aired: '1990-04-13', ended: '1991-04-12', status: 'COMPLETED',
    poster: '/public/POSTER/NADIA_THE_SECRET_OF_BLUE_WATER.jpg', banner: '/public/BANNER/NADIA_THE_SECRET_OF_BLUE_WATER_BANNER.jpg',
    desc: 'A boy and a mysterious girl with a magical blue gem embark on a grand adventure on the high seas.'
  },

  // ── Popular titles (remote URLs – reliable CDN sources)
  {
    title: 'Death Note', id: 16, creator: 'Tsugumi Ohba', type: 'TV SERIES', rating: 9.8, eps: 37, aired: '2006-10-03', ended: '2007-06-26', status: 'COMPLETED',
    poster: '/public/POSTER/DEATH_NOTE.jpg', banner: '/public/BANNER/DEATH_NOTE_BANNER.jpg',
    desc: 'An intelligent student finds a supernatural notebook capable of killing anyone whose name is written in it.'
  },
  {
    title: 'Hunter x Hunter', id: 17, creator: 'Yoshihiro Togashi', type: 'TV SERIES', rating: 9.4, eps: 148, aired: '2011-10-02', ended: '2014-09-24', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BNGM0YTk3MWEtN2JlZC00ZmZmLTgwYWEtOTJiZWFkZjJlZWIxXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1200x675/catalog/crunchyroll/cbb55a6382682bf71e91f68ebc6460cb.jpe',
    desc: 'Gon Freecss aspires to become a Hunter and find his missing father.'
  },
  {
    title: 'Steins;Gate', id: 18, creator: 'Chiyomaru Shikura', type: 'TV SERIES', rating: 9.3, eps: 24, aired: '2011-04-06', ended: '2011-09-14', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmU0MGUyNmQtYWNlZi00ZmZhLTk3YmEtMTRkZTA2ZTM5MzNjXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1200x675/catalog/crunchyroll/9d18b61cace3afc28db0a95fa4ed81a9.jpe',
    desc: 'Scientists accidentally discover time travel via a modified microwave oven.'
  },
  {
    title: 'One Piece', id: 19, creator: 'Eiichiro Oda', type: 'TV SERIES', rating: 9.9, eps: 1100, aired: '1999-10-20', ended: null, status: 'ON-GOING',
    poster: '/public/POSTER/ONE_PIECE.jpg', banner: '/public/BANNER/ONE_PIECE_BANNER.jpg',
    desc: 'Luffy and his crew sail the seas searching for the legendary One Piece treasure.'
  },
  {
    title: 'One Punch Man', id: 20, creator: 'ONE', type: 'TV SERIES', rating: 9.2, eps: 24, aired: '2015-10-05', ended: '2019-07-02', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmEzN2MwYjYtMDQ1OS00MjhhLWI0ZWMtZDlhNmNiZmUzZThmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://m.media-amazon.com/images/S/pv-target-images/2a738fb9142ecdb2396328325dc1d5750cc5cb3c82e6d63fc4ab4e1ee74fa871.jpg',
    desc: 'Saitama is a hero who can defeat any enemy with a single punch, but struggles with existential boredom.'
  },
  {
    title: 'Fullmetal Alchemist', id: 21, creator: 'Hiromu Arakawa', type: 'TV SERIES', rating: 9.8, eps: 64, aired: '2009-04-05', ended: '2010-07-04', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZmEzN2MwYjYtMDQ1OS00MjhhLWI0ZWMtZDlhNmNiZmUzZThmXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://www.crunchyroll.com/imgsrv/display/thumbnail/1200x675/catalog/crunchyroll/0662921aa3b81ff85737ddebcd6eb5c0.jpe',
    desc: 'Two brothers search for a Philosopher\'s Stone to restore their bodies lost in a failed alchemical ritual.'
  },
  {
    title: 'Bleach', id: 22, creator: 'Tite Kubo', type: 'TV SERIES', rating: 9.1, eps: 366, aired: '2004-10-05', ended: null, status: 'ON-GOING',
    poster: '/public/POSTER/BLEACH.jpg', banner: '/public/BANNER/BLEACH_BANNER.jpg',
    desc: 'Ichigo Kurosaki gains Soul Reaper powers and must protect humans from evil spirits called Hollows.'
  },
  {
    title: 'Tokyo Ghoul', id: 23, creator: 'Sui Ishida', type: 'TV SERIES', rating: 8.9, eps: 48, aired: '2014-07-04', ended: '2018-12-28', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BNjRmMTE3ZWUtZjU5Ni00OTBjLTlmMWUtNWEyMmVjYzViOWNlXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://m.media-amazon.com/images/S/pv-target-images/08bb568a05c312534fce1a9d187d9ba65ffacb7ff469176378e90e78262f3b97.jpg',
    desc: 'A college student becomes a half-ghoul after a chance encounter in a world where ghouls secretly live among humans.'
  },
  {
    title: 'Sword Art Online', id: 24, creator: 'Reki Kawahara', type: 'TV SERIES', rating: 8.5, eps: 96, aired: '2012-07-07', ended: '2020-09-19', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BYzA2ZWI2MTUtMGMzZi00NDNiLThlNGEtZGViMmQwN2U2NTUyXkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    desc: 'Players are trapped inside a deadly virtual reality MMORPG where dying in-game means dying in real life.'
  },
  {
    title: 'Dummy Anime', id: 25, creator: 'Unknown', type: 'TV SERIES', rating: 5.0, eps: 12, aired: '2024-01-01', ended: '2024-12-31', status: 'COMPLETED',
    poster: 'https://m.media-amazon.com/images/M/MV5BZWQxMjcwNjItZjI0ZC00ZTc4LWIwMzItM2Q0YTZhNzI3NjY5XkEyXkFqcGc@._V1_FMjpg_UX1000_.jpg',
    banner: 'https://m.media-amazon.com/images/S/pv-target-images/343209581ea3bfe7099718428ade3eecda1ce74345d06fb4288002df3af4c5b1.jpg',
    desc: 'This is a randomly placed dummy anime.'
  },
];

async function setupDatabase() {
  try {
    console.log("Connecting...");
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD
    });

    console.log("Rebuilding database schema...");
    await connection.query('DROP DATABASE IF EXISTS ANIME_GROVE_DB');
    await connection.query('CREATE DATABASE ANIME_GROVE_DB');
    await connection.query('USE ANIME_GROVE_DB');

    // ── TABLE DEFINITIONS ────────────────────────────────────────────────

    // 1. ANIME: Strong Parent Entity forming the backbone of the database. Defines core metadata and ensures rules via constraints.
    await connection.query(`CREATE TABLE ANIME(
            TITLE VARCHAR(150), ANIME_ID INT AUTO_INCREMENT, CREATOR VARCHAR(50), TYPE VARCHAR(10),
            RATING FLOAT, EPISODES INT, AIRED DATE, ENDED DATE, STATUS VARCHAR(20),
            POSTER_URL VARCHAR(500), BANNER_URL VARCHAR(500),
            CONSTRAINT ANIME_PK PRIMARY KEY (TITLE), UNIQUE KEY (ANIME_ID),
            CONSTRAINT CHK_TYPE CHECK (TYPE IN ('MOVIE','OVA','TV SERIES')),
            CONSTRAINT CHK_STATUS CHECK (STATUS IN ('ON-GOING','COMPLETED')),
            CONSTRAINT CHK_RATING CHECK (RATING <= 10.00)
        )`);

    // 2. CREATOR: Dependent Entity tracking original authors and developers. Fully reliant on the Parent ANIME to exist.
    await connection.query(`CREATE TABLE CREATOR(
            CREATOR_ID INT, ANIME VARCHAR(150), NAME VARCHAR(50), GENDER VARCHAR(1), DOB DATE, INFO VARCHAR(100), RATING FLOAT,
            CONSTRAINT CREATOR_PK PRIMARY KEY (CREATOR_ID), CONSTRAINT CHK_RATING1 CHECK (RATING <= 10.00)
        )`);

    // 3. OPENING: Dependent Entity storing individual soundtrack songs associated tightly with a parent ANIME.
    await connection.query(`CREATE TABLE OPENING(
            SONG_ID INT, ANIME VARCHAR(150), NAME VARCHAR(30), PERFORMER VARCHAR(30), LENGTH FLOAT, RATING FLOAT, AUDIO_URL VARCHAR(500),
            CONSTRAINT SONG_PK PRIMARY KEY (SONG_ID),
            CONSTRAINT CHK_LENGTH CHECK (LENGTH <= 10.00), CONSTRAINT CHK_RATING3 CHECK (RATING <= 10.00)
        )`);

    // 4. GROUP_LIST: Dependent Entity holding animation studio metadata linked back to the parent ANIME.
    await connection.query(`CREATE TABLE GROUP_LIST(
            ANIME VARCHAR(150), GROUP_ID INT, NAME VARCHAR(30), P_NAME VARCHAR(30), LANGUAGES VARCHAR(30),
            RATING FLOAT, DATE_ESTABLISHED DATE, URL VARCHAR(50),
            CONSTRAINT GROUP_PK PRIMARY KEY (GROUP_ID), CONSTRAINT CHK_RATING4 CHECK (RATING <= 10.00)
        )`);

    // 5. CHARACTER_LIST: Dependent Entity bridging character cast profiles to their parent ANIME.
    await connection.query(`CREATE TABLE CHARACTER_LIST(
            CHARACTER_ID INT AUTO_INCREMENT, ANIME VARCHAR(150), NAME VARCHAR(50), GENDER VARCHAR(1), RATING FLOAT,
            CONSTRAINT CHARACTER_PK PRIMARY KEY (CHARACTER_ID)
        )`);

    // 6. LATEST: Derived Event Entity. Automatically populated exclusively by ECA SQL Triggers whenever a new Anime is loaded.
    await connection.query(`CREATE TABLE LATEST(
            ANIME_ID INT AUTO_INCREMENT, ANIME VARCHAR(150), GROUP_NAME VARCHAR(50), INFO TEXT,
            CONSTRAINT LATEST_PK PRIMARY KEY (ANIME_ID)
        )`);

    // 7. VIDEO_LIST: Dependent Entity holding the actual streaming URLs and Episodes. Binds securely back to the ANIME master key.
    await connection.query(`CREATE TABLE VIDEO_LIST(
            ANIME VARCHAR(150), VIDEO_ID INT AUTO_INCREMENT, SERVER_NAME VARCHAR(50), RATING FLOAT, URL VARCHAR(500),
            CONSTRAINT VIDEO_PK PRIMARY KEY (VIDEO_ID), CONSTRAINT CHK_RATING_VID CHECK (RATING <= 10.00)
        )`);

    // 8. USER_LIST: Legacy specialized tracking table generated automatically via video insert triggers.
    await connection.query(`CREATE TABLE USER_LIST(
            ANIME VARCHAR(150), USER_NAME VARCHAR(50), PASSWORD VARCHAR(50), STATUS VARCHAR(20), RATING FLOAT,
            CONSTRAINT USER_NAME PRIMARY KEY (USER_NAME),
            CONSTRAINT STATUS CHECK (STATUS IN ('WATCHING','WATCHED','WILL WATCH')),
            CONSTRAINT CHK_RATING_USER CHECK (RATING <= 10.00)
        )`);

    // 9. MUSIC_LIST: Dedicated entity for tracking standalone music tracks
    await connection.query(`CREATE TABLE MUSIC_LIST(
            MUSIC_ID INT AUTO_INCREMENT, TITLE VARCHAR(150), AUDIO_URL VARCHAR(500),
            POSTER_URL VARCHAR(500), BANNER_URL VARCHAR(500),
            CONSTRAINT MUSIC_PK PRIMARY KEY (MUSIC_ID)
        )`);

    // ── User Application Management Tables ────────────────────────────────
    // A. USERS: Strong Parent Entity. Safely records unique user login info completely isolated from Anime logic.
    await connection.query(`CREATE TABLE USERS(
            USER_ID INT AUTO_INCREMENT, USERNAME VARCHAR(50) NOT NULL, PASSWORD VARCHAR(100) NOT NULL,
            CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT USERS_PK PRIMARY KEY (USER_ID), UNIQUE KEY USERS_USERNAME_UQ (USERNAME)
        )`);

    // B. WATCH_HISTORY: Junction Bridge Entity. This uniquely tracks and connects (M:N) how "Many Users" engage with "Many Animes".
    await connection.query(`CREATE TABLE WATCH_HISTORY(
            HISTORY_ID INT AUTO_INCREMENT, USERNAME VARCHAR(50) NOT NULL, ANIME VARCHAR(150) NOT NULL,
            EPISODE_NAME VARCHAR(100) NOT NULL, VIDEO_URL VARCHAR(500),
            WATCHED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            CONSTRAINT WATCH_HISTORY_PK PRIMARY KEY (HISTORY_ID)
        )`);

    // ── FOREIGN KEYS & INTEGRITY GUARDS ──────────────────────────────────
    // All Dependent child entities must link to ANIME(TITLE) using ON DELETE CASCADE to guarantee automated system cleanup if an Admin wipes an Anime.
    await connection.query("ALTER TABLE CHARACTER_LIST ADD CONSTRAINT ANIME_FK  FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE CREATOR        ADD CONSTRAINT ANIME_FK1 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE GROUP_LIST     ADD CONSTRAINT ANIME_FK2 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE LATEST         ADD CONSTRAINT ANIME_FK3 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE OPENING        ADD CONSTRAINT ANIME_FK4 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE USER_LIST      ADD CONSTRAINT ANIME_FK5 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");
    await connection.query("ALTER TABLE VIDEO_LIST     ADD CONSTRAINT ANIME_FK6 FOREIGN KEY(ANIME) REFERENCES ANIME(TITLE) ON DELETE CASCADE");

    // ── ECA TRIGGERS (Event-Condition-Action) ───────────────────────────
    // Active database principles operating purely autonomously from Javascript.

    // addANIME: Intercepts an Admin Anime upload and actively inserts a log into "LATEST".
    await connection.query(`CREATE TRIGGER addANIME AFTER INSERT ON ANIME FOR EACH ROW BEGIN INSERT INTO LATEST SET ANIME = NEW.TITLE; END`);
    // addUSER: Generates automated shadow tracking lists for new videos.
    await connection.query(`CREATE TRIGGER addUSER AFTER INSERT ON VIDEO_LIST FOR EACH ROW BEGIN INSERT IGNORE INTO USER_LIST SET ANIME = NEW.ANIME, USER_NAME = NEW.SERVER_NAME; END`);
    // V_USER: Pre-deletion safety cleaner. Wipes explicit Creator metadata right before dropping User lists.
    await connection.query(`CREATE TRIGGER V_USER BEFORE DELETE ON USER_LIST FOR EACH ROW BEGIN DELETE FROM CREATOR WHERE ANIME = OLD.ANIME; END`);

    // ── VIEWS (Data Abstraction Virtual Tables) ──────────────────────────
    // Pre-compiles logic mathematically to vastly accelerate server querying.
    await connection.query(`CREATE VIEW v AS SELECT ANIME_ID, TITLE, CREATOR, RATING FROM ANIME`);
    await connection.query(`CREATE VIEW W AS SELECT CHARACTER_ID, NAME, GENDER, ANIME, RATING FROM CHARACTER_LIST`);
    await connection.query(`CREATE VIEW X AS SELECT GROUP_ID, NAME, P_NAME, ANIME, RATING, URL FROM GROUP_LIST`);

    // ── RBAC SYSTEM (Role-Based Access Security) ─────────────────────────
    // Ensures Principle of Least Privilege by manually creating and revoking structural privileges dynamically.
    try {
      await connection.query(`CREATE ROLE Changer`);
      await connection.query(`GRANT CREATE, DROP ON ANIME_GROVE_DB.* TO Changer`);
      await connection.query(`REVOKE CREATE ON ANIME_GROVE_DB.* FROM Changer`);
    } catch (e) { console.log("Roles skipped:", e.message); }

    // ── SEED ANIME TABLE ─────────────────────────────────────────────────
    console.log(`Seeding ${ALL_ANIME.length} anime...`);
    for (const a of ALL_ANIME) {
      const ended = a.ended ? `'${a.ended}'` : 'NULL';
      await connection.query(
        `INSERT INTO ANIME (TITLE, ANIME_ID, CREATOR, TYPE, RATING, EPISODES, AIRED, ENDED, STATUS, POSTER_URL, BANNER_URL)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ${ended}, ?, ?, ?)`,
        [a.title, a.id, a.creator, a.type, a.rating, a.eps, a.aired, a.status, a.poster, a.banner]
      );
      // Update description via LATEST (trigger auto-created a row)
      await connection.query(
        `UPDATE LATEST SET GROUP_NAME='AnimeGrove', INFO=? WHERE ANIME=?`,
        [a.desc, a.title]
      );
    }

    // ── SEED SUPPORTING TABLES ───────────────────────────────────────────
    // CHARACTER_LIST — covers all 20 anime
    const chars = [
      // Naruto franchise
      [1,  'NARUTO ORIGINAL',               'NARUTO',         'M', 9.43],
      [2,  'NARUTO ORIGINAL',               'SASUKE',         'M', 8.37],
      [3,  'NARUTO ORIGINAL',               'SAKURA',         'F', 8.67],
      [4,  'NARUTO ORIGINAL',               'KAKASHI',        'M', 8.63],
      [5,  'NARUTO ORIGINAL',               'HINATA',         'F', 8.33],
      [6,  'NARUTO SHIPPUDEN',              'NARUTO',         'M', 9.80],
      [7,  'NARUTO SHIPPUDEN',              'SASUKE',         'M', 9.20],
      [8,  'NARUTO SHIPPUDEN',              'TOBI',           'M', 8.90],
      [9,  'BORUTO:NARUTO THE MOVIE',       'BORUTO',         'M', 8.10],
      [10, 'BORUTO:NARUTO NEXT GENERATIONS','BORUTO',         'M', 8.30],
      [11, 'BORUTO:NARUTO NEXT GENERATIONS','SARADA',         'F', 8.50],
      [12, 'The Day Naruto Became Hokage',  'NARUTO',         'M', 9.00],
      // Kimi no Na Wa
      [13, 'KIMI NO NA WA',                 'TAKI',           'M', 9.50],
      [14, 'KIMI NO NA WA',                 'MITSUHA',        'F', 9.70],
      // Boku no Hero
      [15, 'BOKU NO HERO ACADEMIA',         'IZUKU MIDORIYA', 'M', 9.40],
      [16, 'BOKU NO HERO ACADEMIA',         'KATSUKI BAKUGO', 'M', 9.10],
      [17, 'BOKU NO HERO ACADEMIA',         'ALL MIGHT',      'M', 9.30],
      // Attack on Titan
      [18, 'Attack on Titan',               'EREN YEAGER',    'M', 9.60],
      [19, 'Attack on Titan',               'MIKASA ACKERMAN','F', 9.50],
      [20, 'Attack on Titan',               'LEVI ACKERMAN',  'M', 9.80],
      // Demon Slayer
      [21, 'Demon Slayer',                  'TANJIRO',        'M', 9.40],
      [22, 'Demon Slayer',                  'NEZUKO',         'F', 9.50],
      [23, 'Demon Slayer',                  'ZENITSU',        'M', 8.70],
      // Jujutsu Kaisen
      [24, 'Jujutsu Kaisen',                'YUJI ITADORI',   'M', 9.30],
      [25, 'Jujutsu Kaisen',                'GOJO SATORU',    'M', 9.80],
      [26, 'Jujutsu Kaisen',                'MEGUMI FUSHIGURO','M', 9.10],
      // Black Clover
      [27, 'Black Clover',                  'ASTA',           'M', 8.80],
      [28, 'Black Clover',                  'YUNO',           'M', 8.90],
      // Berserk
      [29, 'Berserk',                       'GUTS',           'M', 9.60],
      [30, 'Berserk',                       'GRIFFITH',       'M', 9.40],
      // Fushigi Yuugi
      [31, 'Fushigi Yuugi',                 'MIAKA',          'F', 8.20],
      [32, 'Fushigi Yuugi',                 'TAMAHOME',       'M', 8.50],
      // Megas XLR
      [33, 'Megas XLR',                     'COOP',           'M', 7.80],
      [34, 'Megas XLR',                     'JAMIE',          'M', 7.50],
      // Nadia
      [35, 'Nadia: The Secret of Blue Water','NADIA',          'F', 8.40],
      [36, 'Nadia: The Secret of Blue Water','JEAN',           'M', 8.10],
      // Death Note
      [37, 'Death Note',                    'LIGHT YAGAMI',   'M', 9.70],
      [38, 'Death Note',                    'L',               'M', 9.80],
      [39, 'Death Note',                    'RYUK',            'M', 9.20],
      // Hunter x Hunter
      [40, 'Hunter x Hunter',               'GON FREECSS',    'M', 9.30],
      [41, 'Hunter x Hunter',               'KILLUA ZOLDYCK', 'M', 9.50],
      // Steins;Gate
      [42, 'Steins;Gate',                   'RINTARO OKABE',  'M', 9.50],
      [43, 'Steins;Gate',                   'KURISU MAKISE',  'F', 9.40],
      // One Piece
      [44, 'One Piece',                     'MONKEY D. LUFFY', 'M', 9.80],
      [45, 'One Piece',                     'RORONOA ZORO',    'M', 9.60],
      [46, 'One Piece',                     'NAMI',            'F', 9.00],
      // One Punch Man
      [47, 'One Punch Man',                 'SAITAMA',         'M', 9.50],
      [48, 'One Punch Man',                 'GENOS',           'M', 9.00],
      // Fullmetal Alchemist
      [49, 'Fullmetal Alchemist',           'EDWARD ELRIC',    'M', 9.60],
      [50, 'Fullmetal Alchemist',           'ALPHONSE ELRIC',  'M', 9.40],
      // Bleach
      [51, 'Bleach',                        'ICHIGO KUROSAKI', 'M', 9.20],
      [52, 'Bleach',                        'RUKIA KUCHIKI',   'F', 9.10],
      // Tokyo Ghoul
      [53, 'Tokyo Ghoul',                   'KEN KANEKI',      'M', 9.10],
      [54, 'Tokyo Ghoul',                   'TOUKA KIRISHIMA', 'F', 8.90],
      // Sword Art Online
      [55, 'Sword Art Online',              'KIRITO',          'M', 8.80],
      [56, 'Sword Art Online',              'ASUNA',           'F', 8.90],
    ];
    for (const c of chars) await connection.query("INSERT IGNORE INTO CHARACTER_LIST VALUES(?,?,?,?,?)", c);

    // CREATOR — covers all 20 anime
    const creators = [
      [1,  'NARUTO ORIGINAL',               'Masashi Kishimoto', 'M', '1974-11-08', 'Manga author', 7.56],
      [2,  'NARUTO SHIPPUDEN',              'Masashi Kishimoto', 'M', '1974-11-08', 'Manga author', 7.56],
      [3,  'BORUTO:NARUTO THE MOVIE',       'Masashi Kishimoto', 'M', '1974-11-08', 'Story supervisor', 8.00],
      [4,  'BORUTO:NARUTO NEXT GENERATIONS','UKYO KODACHI',      'M', '1979-04-01', 'Series writer', 7.56],
      [5,  'The Day Naruto Became Hokage',  'Masashi Kishimoto', 'M', '1974-11-08', 'Original creator', 8.20],
      [6,  'KIMI NO NA WA',                 'Makoto Shinkai',    'M', '1973-02-09', 'Director & writer', 10.0],
      [7,  'BOKU NO HERO ACADEMIA',         'Kohei Horikoshi',   'M', '1987-07-09', 'Manga author', 9.00],
      [8,  'Attack on Titan',               'Hajime Isayama',    'M', '1986-08-29', 'Manga author', 9.50],
      [9,  'Demon Slayer',                  'Koyoharu Gotouge',  'M', '1989-05-05', 'Manga author', 9.00],
      [10, 'Jujutsu Kaisen',                'Gege Akutami',      'M', '1992-02-26', 'Manga author', 9.20],
      [11, 'Black Clover',                  'Yuki Tabata',       'M', '1989-01-01', 'Manga author', 8.50],
      [12, 'Berserk',                       'Kentaro Miura',     'M', '1966-07-11', 'Manga author', 9.90],
      [13, 'Fushigi Yuugi',                 'Yuu Watase',        'F', '1970-03-05', 'Manga author', 8.20],
      [14, 'Megas XLR',                     'George Krstic',     'M', '1975-01-01', 'Creator & writer', 7.80],
      [15, 'Nadia: The Secret of Blue Water','Hideaki Anno',      'M', '1960-05-22', 'Director', 8.60],
      [16, 'Death Note',                    'Tsugumi Ohba',      'M', '1973-01-01', 'Manga writer', 9.60],
      [17, 'Hunter x Hunter',               'Yoshihiro Togashi', 'M', '1966-04-27', 'Manga author', 9.40],
      [18, 'Steins;Gate',                   'Chiyomaru Shikura', 'M', '1971-09-14', 'Visual novel creator', 9.30],
      [19, 'One Piece',                     'Eiichiro Oda',      'M', '1975-01-01', 'Manga author', 9.90],
      [20, 'One Punch Man',                 'ONE',               'M', '1986-10-29', 'Webcomic creator', 9.20],
      [21, 'Fullmetal Alchemist',           'Hiromu Arakawa',    'F', '1973-05-08', 'Manga author', 9.80],
      [22, 'Bleach',                        'Tite Kubo',         'M', '1977-06-26', 'Manga author', 9.00],
      [23, 'Tokyo Ghoul',                   'Sui Ishida',        'M', '1986-12-28', 'Manga author', 8.90],
      [24, 'Sword Art Online',              'Reki Kawahara',     'M', '1974-04-18', 'Light novel author', 8.50],
    ];
    for (const c of creators) await connection.query("INSERT IGNORE INTO CREATOR VALUES(?,?,?,?,?,?,?)", c);

    // OPENING — theme songs for all 20 anime
    const A1 = '/public/MUSIC/AUDIO_1.mpeg'; // dummy local audio (odd songs)
    const A2 = '/public/MUSIC/AUDIO_2.mpeg'; // dummy local audio (even songs)
    const openings = [
      // (SONG_ID, ANIME, NAME, PERFORMER, LENGTH, RATING, AUDIO_URL)
      [1,  'NARUTO ORIGINAL',               'GO!!!',               'Flow',                       3.48, 8.70, A1],
      [2,  'NARUTO ORIGINAL',               'No Boy No Cry',       'Stance Punks',               3.33, 7.56, A2],
      [3,  'NARUTO SHIPPUDEN',              'BLUE BIRD',           'Ikimono-Gakari',             3.36, 9.20, A1],
      [4,  'NARUTO SHIPPUDEN',              'DIVER',               'NONE',                       3.31, 8.40, A2],
      [5,  'NARUTO SHIPPUDEN',              'Silhouette',          'KANA-BOON',                  3.59, 9.50, A1],
      [6,  'BORUTO:NARUTO THE MOVIE',       'These Days',          'Nico Touches Wall',          3.45, 8.10, A2],
      [7,  'BORUTO:NARUTO NEXT GENERATIONS','Lonely Go!',          'Brian the Sun',              3.39, 7.83, A1],
      [8,  'The Day Naruto Became Hokage',  'TEGAMI',              'Angela',                     3.50, 8.00, A2],
      [9,  'KIMI NO NA WA',                 'Zenzenzense',         'RADWIMPS',                   4.38, 9.90, A1],
      [10, 'KIMI NO NA WA',                 'Nandemonaiya',        'RADWIMPS',                   3.52, 9.70, A2],
      [11, 'BOKU NO HERO ACADEMIA',         'The Day',             'Porno Graffitti',            3.46, 9.30, A1],
      [12, 'BOKU NO HERO ACADEMIA',         'Odd Future',          'UVERworld',                  3.33, 9.10, A2],
      [13, 'Attack on Titan',               'Guren no Yumiya',     'Linked Horizon',             3.45, 9.80, A1],
      [14, 'Attack on Titan',               'The Rumbling',        'SiM',                        3.58, 9.70, A2],
      [15, 'Demon Slayer',                  'Gurenge',             'LiSA',                       3.52, 9.60, A1],
      [16, 'Demon Slayer',                  'Akeboshi',            'LiSA',                       3.20, 9.30, A2],
      [17, 'Jujutsu Kaisen',                'Kaikai Kitan',        'Eve',                        3.04, 9.50, A1],
      [18, 'Jujutsu Kaisen',                'Ao no Sumika',        'Tatsuya Kitani',             3.37, 9.20, A2],
      [19, 'Black Clover',                  'Black Catcher',       'Vickeblanka',                3.29, 8.80, A1],
      [20, 'Black Clover',                  'haruka katachi',      'TOMORROW X TOGETHER',        3.31, 8.60, A2],
      [21, 'Berserk',                       'Tell Me Why',         'Penpals',                    3.20, 8.90, A1],
      [22, 'Fushigi Yuugi',                 'Itooshii Hito no Tame ni', 'Akemi Satou',          4.10, 8.20, A2],
      [23, 'Megas XLR',                     'Megas XLR Theme',     'Matthew Sweet',              2.55, 7.90, A1],
      [24, 'Nadia: The Secret of Blue Water','Blue Water',          'Maiko Hashimoto',            3.41, 8.50, A2],
      [25, 'Death Note',                    'The World',           'Nightmare',                  3.24, 9.40, A1],
      [26, 'Death Note',                    "What's Up People?!",  'Maximum the Hormone',        3.31, 9.30, A2],
      [27, 'Hunter x Hunter',               'departure!',          'Masatoshi Ono',              3.24, 9.20, A1],
      [28, 'Steins;Gate',                   'Hacking to the Gate', 'Kanako Ito',                 4.41, 9.60, A2],
      [29, 'One Piece',                     'We Are!',             'Hiroshi Kitadani',           3.38, 9.50, A1],
      [30, 'One Piece',                     'We Go!',              'Hiroshi Kitadani',           3.42, 9.30, A2],
      [31, 'One Punch Man',                 'The Hero!!',          'JAM Project',                4.01, 9.40, A1],
      [32, 'Fullmetal Alchemist',           'Again',               'Yui',                        3.59, 9.50, A2],
      [33, 'Fullmetal Alchemist',           'Period',              'CHEMISTRY',                  4.08, 9.20, A1],
      [34, 'Bleach',                        'ASTERISK',            'Orange Range',               3.42, 8.80, A2],
      [35, 'Bleach',                        'Velonica',            'Aqua Timez',                 3.56, 9.00, A1],
      [36, 'Tokyo Ghoul',                   'unravel',             'TK from Ling Tosite Sigure', 3.54, 9.80, A2],
      [37, 'Tokyo Ghoul',                   'Munou',               'Akira Yamaoka',              3.30, 8.70, A1],
      [38, 'Sword Art Online',              'crossing field',      'LiSA',                       3.53, 9.10, A2],
      [39, 'Sword Art Online',              'IGNITE',              'Eir Aoi',                    3.40, 8.90, A1],
    ];
    for (const o of openings) await connection.query("INSERT IGNORE INTO OPENING VALUES(?,?,?,?,?,?,?)", o);


    // GROUP_LIST — studios for all 20 anime
    const groups = [
      ['NARUTO ORIGINAL',               1,  'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 7.50, '1979-05-10', ''],
      ['NARUTO SHIPPUDEN',              2,  'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 7.50, '1979-05-10', ''],
      ['BORUTO:NARUTO THE MOVIE',       3,  'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 7.80, '1979-05-10', ''],
      ['BORUTO:NARUTO NEXT GENERATIONS',4,  'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 6.98, '1979-05-10', ''],
      ['The Day Naruto Became Hokage',  5,  'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 7.50, '1979-05-10', ''],
      ['KIMI NO NA WA',                 6,  'CoMix Wave Films', 'TOHO',          'JAPANESE,ENGLISH', 9.50, '2011-06-01', ''],
      ['BOKU NO HERO ACADEMIA',         7,  'BONES',            'Funimation',    'JAPANESE,ENGLISH', 8.80, '1998-10-01', ''],
      ['Attack on Titan',               8,  'MAPPA',            'Funimation',    'JAPANESE,ENGLISH', 9.50, '2011-06-10', ''],
      ['Demon Slayer',                  9,  'ufotable',         'Aniplex',       'JAPANESE,ENGLISH', 9.70, '1995-01-01', ''],
      ['Jujutsu Kaisen',                10, 'MAPPA',            'Crunchyroll',   'JAPANESE,ENGLISH', 9.60, '2011-06-10', ''],
      ['Black Clover',                  11, 'Studio Pierrot',   'Crunchyroll',   'JAPANESE,ENGLISH', 8.50, '1979-05-10', ''],
      ['Berserk',                       12, 'OLM Inc.',         'Media Blasters','JAPANESE,ENGLISH', 8.80, '1986-01-01', ''],
      ['Fushigi Yuugi',                 13, 'Studio Pierrot',   'Pioneer LDC',   'JAPANESE,ENGLISH', 7.80, '1979-05-10', ''],
      ['Megas XLR',                     14, 'Cartoon Network',  'Cartoon Network','ENGLISH',          7.50, '1992-01-01', ''],
      ['Nadia: The Secret of Blue Water',15, 'Gainax',           'ADV Films',     'JAPANESE,ENGLISH', 8.20, '1984-12-24', ''],
      ['Death Note',                    16, 'Madhouse',         'VIZ MEDIA',     'JAPANESE,ENGLISH', 9.50, '1972-01-01', ''],
      ['Hunter x Hunter',               17, 'Madhouse',         'VIZ MEDIA',     'JAPANESE,ENGLISH', 9.30, '1972-01-01', ''],
      ['Steins;Gate',                   18, 'White Fox',        'Funimation',    'JAPANESE,ENGLISH', 9.20, '2007-04-01', ''],
      ['One Piece',                     19, 'Toei Animation',   'Funimation',    'JAPANESE,ENGLISH', 9.00, '1948-01-23', ''],
      ['One Punch Man',                 20, 'Madhouse',         'VIZ MEDIA',     'JAPANESE,ENGLISH', 9.40, '1972-01-01', ''],
      ['Fullmetal Alchemist',           21, 'BONES',            'Funimation',    'JAPANESE,ENGLISH', 9.50, '1998-10-01', ''],
      ['Bleach',                        22, 'Studio Pierrot',   'VIZ MEDIA',     'JAPANESE,ENGLISH', 8.80, '1979-05-10', ''],
      ['Tokyo Ghoul',                   23, 'Studio Pierrot',   'Funimation',    'JAPANESE,ENGLISH', 8.60, '1979-05-10', ''],
      ['Sword Art Online',              24, 'A-1 Pictures',     'Aniplex',       'JAPANESE,ENGLISH', 8.70, '2005-05-10', ''],
    ];
    for (const g of groups) await connection.query("INSERT IGNORE INTO GROUP_LIST VALUES(?,?,?,?,?,?,?,?)", g);

    // USER_LIST seed
    await connection.query("INSERT IGNORE INTO USER_LIST VALUES('BORUTO:NARUTO NEXT GENERATIONS','MORDRED_002','GOGOTAH','WATCHING',7.54)");

    // USERS seed (demo account)
    await connection.query("INSERT IGNORE INTO USERS (USERNAME, PASSWORD) VALUES ('demo', 'demo123')");

    // ── SEED VIDEO_LIST (all episodes for every anime) ───────────────────
    console.log("Seeding episodes...");
    const [animes] = await connection.query('SELECT TITLE FROM ANIME');
    for (const anime of animes) {
      for (const ep of EPISODES) {
        await connection.query(
          'INSERT INTO VIDEO_LIST (ANIME, SERVER_NAME, RATING, URL) VALUES (?,?,?,?)',
          [anime.TITLE, ep.name, 9.0, ep.url]
        );
      }
    }

    console.log("Seeding music list...");
    await connection.query('INSERT INTO MUSIC_LIST (TITLE, AUDIO_URL, POSTER_URL, BANNER_URL) VALUES (?, ?, ?, ?)', 
      ['Audio 1', '/public/MUSIC/AUDIO_1.mp3', '/public/POSTER/MUSIC.jpg', '/public/BANNER/MUSIC_BANNER.jpg']);
    await connection.query('INSERT INTO MUSIC_LIST (TITLE, AUDIO_URL, POSTER_URL, BANNER_URL) VALUES (?, ?, ?, ?)', 
      ['Audio 2', '/public/MUSIC/AUDIO_2.mp3', '/public/POSTER/MUSIC.jpg', '/public/BANNER/MUSIC_BANNER_2.jpg']);

    console.log(`\n✅ Database ready! ${animes.length} anime × ${EPISODES.length} episodes each.`);
    console.log("   Demo login: demo / demo123");
    process.exit(0);

  } catch (err) {
    console.error("Error:", err.message);
    process.exit(1);
  }
}

setupDatabase();
