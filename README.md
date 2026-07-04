# 🎬 ANIME-GROVE - Anime Streaming Platform

A feature-rich anime streaming web application built with **Express.js**, **MySQL**, and modern web technologies. Browse, search, and watch your favorite anime series with a sleek, dark-themed interface .

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [Installation & Setup](#installation--setup)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Usage](#usage)
- [Dependencies](#dependencies)
- [Future Enhancements](#future-enhancements)

---

## 🎯 Overview

**ANIME-GROVE** is a full-stack anime streaming platform that allows users to:
- Browse a comprehensive anime database
- Search for specific anime titles
- Filter anime by type (TV Series, Movie, OVA)
- Watch anime episodes with an embedded video player
- View detailed information including ratings, episode counts, and descriptions
- Stream episodes directly from local storage

The application features a beautiful dark-themed UI reminiscent of popular anime streaming platforms, with responsive design and smooth user interactions.

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js 4.22
- **Database**: MySQL 2
- **Middleware**:
  - CORS (for cross-origin requests)
  - dotenv (for environment configuration)

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Custom styling with CSS variables, responsive grid, and flexbox
- **Vanilla JavaScript** - Dynamic UI interactions and API communication


### Testing & Version Control
- **Package Manager**: npm

---

## 📁 Project Structure

```
ANIME-GROVE/
├── package.json                 # Project metadata & dependencies
├── server.js                    # Express server configuration & API routes
├── init_db.js                   # Database initialization & sample data
├── index.html                   # Frontend HTML with embedded CSS & JS
├── README.md                    # Project documentation
├── EPISODES_OF_ANIMES/          # Video files storage (mp4 format)
│   ├── Berserk - S01E01 - 4x3.mp4
│   ├── Fushigi Yuugi - 4x3 - S01E02.mp4
│   ├── Megas XLR - S01E01 - 4x3.mp4
│   ├── Nadia - The Secret of Blue Water S01E01...mp4
│   ├── Slayers - S01E01 - 4x3.mp4
│   └── [other episode files]
└── public/                      # Static assets
    ├── BANNER/                  # Anime banner images
    │   └── [banner images]
    └── POSTER/                  # Anime poster images
        └── [poster images]
```

---

## ✨ Features

### 1. **Browse Anime Catalog**
   - View all available anime with posters and banners
   - Display comprehensive metadata (title, type, rating, episodes, status)
   - Organized grid layout with hover effects

### 2. **Advanced Search & Filtering**
   - Search anime by title
   - Filter by type (TV Series, Movie, OVA, Special)
   - Real-time search results

### 3. **Detailed Anime Pages**
   - Full anime information display
   - Episode list with direct links to videos
   - Creator/Author information
   - Air dates and status (Completed/On-going)
   - IMDB-style rating system

### 4. **Video Player**
   - HTML5 video player with controls
   - Full-screen support
   - Playback controls (play, pause, volume, seek)
   - Responsive video container

### 5. **Responsive Design**
   - Mobile-friendly layout
   - Adaptive grid system
   - Touch-friendly interface
   - Works on desktop, tablet, and mobile devices

### 6. **Dark Theme UI**
   - Dark color palette
   - Smooth animations and transitions
   - Custom scrollbar styling
   - Efficient CSS variable system for theming

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js** (v14 or higher)
- **npm** (comes with Node.js)
- **MySQL Server** (v5.7 or higher)

### Step 1: Clone/Download Project
```bash
# Navigate to your project directory
cd ANIME-GROVE
```

### Step 2: Install Dependencies
```bash
npm install
```

This will install all required packages:
- express
- cors
- mysql2
- dotenv


### Step 3: Configure Environment Variables
Create a `.env` file in the project root:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=ANIME_GROVE_DB
PORT=3000
```

### Step 4: Initialize Database
Run the database initialization script:

```bash
node init_db.js
```

This will:
- Create the MySQL database
- Set up required tables (ANIME, LATEST, etc.)
- Populate sample anime data

### Step 5: Start the Server
```bash
npm start
# or
node server.js
```

The application will be available at: **http://localhost:3000**

---

## ⚙️ Configuration

### Environment Variables (.env)
| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | MySQL database host | localhost |
| `DB_USER` | MySQL username | root |
| `DB_PASSWORD` | MySQL password | (required) |
| `DB_NAME` | Database name | ANIME_GROVE_DB |
| `PORT` | Server port | 3000 |

### Database Configuration
The application uses a connection pool with the following settings:
- **Connection Limit**: 10 concurrent connections
- **Queue Limit**: Unlimited
- **Wait for Connections**: Enabled

---

## 📡 API Endpoints

### Get Anime List
**Endpoint**: `GET /api/anime`

**Query Parameters**:
- `type` (optional): Filter by type (e.g., 'TV SERIES', 'MOVIE', 'OVA')
- `search` (optional): Search by anime title

**Example**:
```
GET /api/anime?type=TV%20SERIES
GET /api/anime?search=Naruto
GET /api/anime?type=MOVIE&search=Naruto
```

**Response**:
```json
[
  {
    "title": "NARUTO ORIGINAL",
    "type": "TV SERIES",
    "rating": 9.27,
    "description": "A young ninja with a demon fox sealed inside him...",
    "poster_url": "https://...",
    "banner_url": "https://..."
  }
]
```

### Serve Episodes
**Endpoint**: `GET /episodes/:filename`

Serves video files from the `EPISODES_OF_ANIMES` directory.

**Example**:
```
GET /episodes/Berserk%20-%20S01E01%20-%204x3.mp4
```

### Serve Static Files
- Homepage: `GET /`
- Public assets: `GET /public/*`

---

## 🗄️ Database Schema

### ANIME Table
```sql
CREATE TABLE ANIME (
  TITLE VARCHAR(255) PRIMARY KEY,
  ID INT,
  CREATOR VARCHAR(255),
  TYPE VARCHAR(50),
  RATING FLOAT,
  EPS INT,
  AIRED DATE,
  ENDED DATE,
  STATUS VARCHAR(50),
  POSTER_URL TEXT,
  BANNER_URL TEXT
);
```

### LATEST Table
```sql
CREATE TABLE LATEST (
  ANIME VARCHAR(255),
  INFO TEXT,
  FOREIGN KEY (ANIME) REFERENCES ANIME(TITLE)
);
```

---

## 💻 Usage

### For Users
1. Open **http://localhost:3000** in your browser
2. **Browse** the anime catalog or use the search bar
3. Click on an anime to view details
4. Select an episode to watch
5. Use the embedded video player controls

### For Developers

#### Adding New Anime
Edit `init_db.js` - Add entries to the `ALL_ANIME` array:

```javascript
{
  title: 'YOUR ANIME',
  id: 6,
  creator: 'Creator Name',
  type: 'TV SERIES',
  rating: 8.5,
  eps: 24,
  aired: '2023-01-01',
  ended: '2023-06-01',
  status: 'COMPLETED',
  poster: 'https://...',
  banner: 'https://...',
  desc: 'Description here'
}
```

#### Adding New Episodes
Place video files in `EPISODES_OF_ANIMES/` directory and add references in `init_db.js`:

```javascript
{ name: 'Your Episode', url: '/episodes/Your_File.mp4' }
```

#### Styling Customization
Modify CSS variables in `index.html` `<style>` section:

```css
:root {
  --bg-main: #14171a;        /* Main background */
  --primary: #3b82f6;        /* Primary color */
  --text-main: #e2e8f0;      /* Main text color */
  --secondary: #f5c518;      /* Secondary accent */
}
```

---

## 📦 Dependencies

```json
{
  "cors": "^2.8.6",           // Enable cross-origin requests
  "dotenv": "^17.3.1",        // Environment configuration
  "express": "^4.22.1",       // Web framework
  "mysql2": "^3.20.0",        // MySQL driver
  "pdf-parse": "^2.4.5",      // PDF parsing
  "pdf2json": "^4.0.2"        // PDF conversion
}
```

Install with: `npm install`

---

## 🔮 Future Enhancements

### Phase 1: Core Features
- [ ] User authentication & registration
- [ ] User watchlist/favorites system
- [ ] Episode progress tracking (resume watching)
- [ ] User ratings and reviews
- [ ] Viewership statistics

### Phase 2: Advanced Features
- [ ] Multiple language support
- [ ] Anime recommendations engine
- [ ] Advanced search filters (by genre, year, studio)
- [ ] Streaming quality options
- [ ] Download episodes for offline viewing

### Phase 3: Social & Community
- [ ] User comments and discussions
- [ ] Social sharing features
- [ ] Community forums
- [ ] User-generated content

### Phase 4: Performance & Deployment
- [ ] Redis caching for frequently accessed data
- [ ] CDN integration for video streaming
- [ ] Docker containerization
- [ ] Cloud deployment (AWS/Azure/GCP)
- [ ] Database optimization and indexing

### Phase 5: Admin Dashboard
- [ ] Admin panel for content management
- [ ] Bulk upload functionality
- [ ] User moderation tools
- [ ] Analytics and reporting
- [ ] Content recommendation management

---

## 🐛 Troubleshooting

### Database Connection Error
- Ensure MySQL server is running
- Verify `.env` credentials
- Check MySQL port (default: 3306)

### Port Already in Use
- Change `PORT` in `.env` file
- Or kill the process: `netstat -ano | findstr :3000` (Windows)

### Missing Episodes
- Ensure video files are in `EPISODES_OF_ANIMES/` directory
- Check file names match exactly in `init_db.js`
- Verify proper file permissions

### CORS Errors
- Check if CORS middleware is enabled
- Verify request origin is allowed

---

## 📝 License

This project is created for educational purposes as part of coursework.

---

## 👨‍💻 Author

**ANIME-GROVE Development Team - ARKS-WORKSPACE (AAYUSH SHAH) **


---

## 📞 Support

For issues, questions, or suggestions, please review the code or contact the development team.

---

**Last Updated**: April 2, 2026  
**Version**: 1.0.0
