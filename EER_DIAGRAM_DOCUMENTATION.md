# 🎬 ANIME-GROVE - Complete EER Diagram & System Architecture

## 📊 Database Entities (12 Total)

### **Tier 1: Content Management** (Parent: ANIME)
| Entity | Role | Relationship | Cardinality |
|--------|------|-------------|-------------|
| **ANIME** | Strong Parent Entity | Core backbone | N/A (1 ANIME : N of others) |
| **CREATOR** | Dependent | Creator/Developer info | 1:N (1 Anime : N Creators) |
| **OPENING** | Dependent | Theme songs | 1:N (1 Anime : N Songs) |
| **GROUP_LIST** | Dependent | Production studios | 1:N (1 Anime : N Studios) |
| **CHARACTER_LIST** | Dependent | Cast members | 1:N (1 Anime : N Characters) |
| **VIDEO_LIST** | Dependent | Episodes/videos | 1:N (1 Anime : N Episodes) |

### **Tier 2: System Meta** (Parent: ANIME)
| Entity | Role | Purpose | Auto-Populate |
|--------|------|---------|---|
| **USER_LIST** | Dependent/Legacy | Shadow user tracking | ✓ Via Trigger `addUSER` |
| **LATEST** | Derived/Event Log | Recent anime changes | ✓ Via Trigger `addANIME` |

### **Tier 3: User Management** (Parent: USERS)
| Entity | Role | Relationship | Purpose |
|--------|------|-------------|---------|
| **USERS** | Strong Parent | User authentication | Login/registration |
| **WATCH_HISTORY** | Junction/Bridge | M:N between USERS↔ANIME | Tracks viewing history |
| **USER_RATINGS** | Junction/Bridge | M:N between USERS↔ANIME | Tracks user ratings |
| **FEEDBACK** | Dependent | Connected to USERS | Collects user feedback |

---

## 🔗 Relationship Map

```
ANIME (1) ────────────── (N) CREATOR
  ├─────────────────────────── OPENING
  ├─────────────────────────── GROUP_LIST
  ├─────────────────────────── CHARACTER_LIST
  ├─────────────────────────── VIDEO_LIST
  ├─────────────────────────── USER_LIST (Legacy)
  ├─────────────────────────── LATEST (Event Log)
  └─────────────────────────── USER_RATINGS ← USERS
  
USERS (1) ────────────── (N) WATCH_HISTORY ────← ANIME
        ├─────────────────────── USER_RATINGS ────↑
        └─────────────────────── FEEDBACK

Cardinality Summary:
- ANIME: Strong Parent (1:N to 8 dependent tables)
- USERS: Strong Parent (1:N to 3 dependent tables)
- M:N Relationships: WATCH_HISTORY, USER_RATINGS (bridge entities)
```

---

## 🎯 Entity Details

### 1️⃣ **ANIME** (Core Entity)
```sql
CREATE TABLE ANIME(
  TITLE VARCHAR(150) PRIMARY KEY,
  ANIME_ID INT AUTO_INCREMENT UNIQUE,
  CREATOR VARCHAR(50),
  TYPE VARCHAR(10) CHECK ('MOVIE','OVA','TV SERIES'),
  RATING FLOAT CHECK (RATING <= 10),
  EPISODES INT,
  AIRED DATE,
  ENDED DATE,
  STATUS VARCHAR(20) CHECK ('ON-GOING','COMPLETED'),
  POSTER_URL VARCHAR(500),
  BANNER_URL VARCHAR(500)
)
```
**Role:** Central entity housing all anime metadata  
**Constraints:** 3 CHECK constraints, 1 UNIQUE key  
**Cascade:** ON DELETE CASCADE to 7 child tables

---

### 2️⃣ **USERS** (Authentication Entity)
```sql
CREATE TABLE USERS(
  USER_ID INT AUTO_INCREMENT PRIMARY KEY,
  USERNAME VARCHAR(50) UNIQUE NOT NULL,
  PASSWORD VARCHAR(100) NOT NULL,
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```
**Role:** User account management  
**Features:** Auto-timestamp tracking, unique username  
**Parent to:** WATCH_HISTORY, USER_RATINGS, FEEDBACK

---

### 3️⃣ **WATCH_HISTORY** (Bridge Entity - M:N)
```sql
CREATE TABLE WATCH_HISTORY(
  HISTORY_ID INT AUTO_INCREMENT PRIMARY KEY,
  USERNAME VARCHAR(50) NOT NULL FK→USERS,
  ANIME VARCHAR(150) NOT NULL FK→ANIME,
  EPISODE_NAME VARCHAR(100) NOT NULL,
  VIDEO_URL VARCHAR(500),
  WATCHED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```
**Role:** Tracks which users watched which episodes  
**Type:** M:N Junction Table  
**Indexes:** USERNAME, ANIME for fast lookups

---

### 4️⃣ **USER_RATINGS** (Bridge Entity - M:N)
```sql
CREATE TABLE USER_RATINGS(
  ID INT AUTO_INCREMENT PRIMARY KEY,
  USERNAME VARCHAR(50) FK→USERS,
  ANIME VARCHAR(150) FK→ANIME,
  RATING FLOAT (0-10),
  UNIQUE(USERNAME, ANIME)
)
```
**Role:** Stores user ratings for anime  
**Type:** M:N Junction Table  
**Feature:** Composite unique key prevents duplicates  
**Note:** Triggers aggregate ratings to ANIME.RATING

---

### 5️⃣ **FEEDBACK** (User Content)
```sql
CREATE TABLE FEEDBACK(
  ID INT AUTO_INCREMENT PRIMARY KEY,
  USERNAME VARCHAR(50) FK→USERS,
  MESSAGE TEXT,
  CREATED_AT TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```
**Role:** Collects user suggestions/feedback  
**Created At:** Server startup  
**Index:** On USERNAME for quick user lookups

---

### 6️⃣ **CREATOR** (Content Metadata)
```sql
CREATE TABLE CREATOR(
  CREATOR_ID INT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  NAME VARCHAR(50),
  GENDER VARCHAR(1),
  DOB DATE,
  INFO VARCHAR(100),
  RATING FLOAT
)
```
**Dependency:** Cannot exist without parent ANIME  
**Cascade:** Deleted if parent anime is removed

---

### 7️⃣ **OPENING** (Content Metadata)
```sql
CREATE TABLE OPENING(
  SONG_ID INT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  NAME VARCHAR(30),
  PERFORMER VARCHAR(30),
  LENGTH FLOAT CHECK (LENGTH <= 2.00),
  RATING FLOAT
)
```
**Constraint:** Song length max 2 minutes  
**Usage:** Opening theme tracks

---

### 8️⃣ **GROUP_LIST** (Studio Info)
```sql
CREATE TABLE GROUP_LIST(
  GROUP_ID INT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  NAME VARCHAR(30),
  P_NAME VARCHAR(30),
  LANGUAGES VARCHAR(30),
  RATING FLOAT,
  DATE_ESTABLISHED DATE,
  URL VARCHAR(50)
)
```
**Role:** Production studio/company information  
**Fields:** Multi-language support tracking

---

### 9️⃣ **CHARACTER_LIST** (Cast Info)
```sql
CREATE TABLE CHARACTER_LIST(
  CHARACTER_ID INT AUTO_INCREMENT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  NAME VARCHAR(50),
  GENDER VARCHAR(1),
  RATING FLOAT
)
```
**Role:** Character profiles and popularity  
**Feature:** Individual character ratings

---

### 🔟 **VIDEO_LIST** (Episode Storage)
```sql
CREATE TABLE VIDEO_LIST(
  VIDEO_ID INT AUTO_INCREMENT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  SERVER_NAME VARCHAR(50),
  RATING FLOAT,
  URL VARCHAR(500)
)
```
**Role:** Episode hosting and URLs  
**Path:** `/episodes/` local files or remote URLs

---

### 1️⃣1️⃣ **USER_LIST** (Legacy Tracking)
```sql
CREATE TABLE USER_LIST(
  USER_NAME VARCHAR(50) PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  PASSWORD VARCHAR(50),
  STATUS VARCHAR(20) CHECK ('WATCHING','WATCHED','WILL WATCH'),
  RATING FLOAT
)
```
**Role:** Legacy user tracking (auto-populated by triggers)  
**Note:** Separate from modern USERS table

---

### 1️⃣2️⃣ **LATEST** (Event Log)
```sql
CREATE TABLE LATEST(
  ANIME_ID INT AUTO_INCREMENT PRIMARY KEY,
  ANIME VARCHAR(150) FK→ANIME CASCADE DELETE,
  GROUP_NAME VARCHAR(50),
  INFO TEXT
)
```
**Role:** Derived entity - tracks recent anime additions  
**Auto-Populate:** Via `addANIME` trigger

---

## 🔌 Database Triggers (ECA Architecture)

### Trigger 1: `addANIME` (Event: INSERT ANIME)
```sql
CREATE TRIGGER addANIME AFTER INSERT ON ANIME 
FOR EACH ROW 
BEGIN 
  INSERT INTO LATEST SET ANIME = NEW.TITLE; 
END
```
**Purpose:** Auto-log new anime to LATEST table  
**Event:** After new anime inserted

---

### Trigger 2: `addUSER` (Event: INSERT VIDEO_LIST)
```sql
CREATE TRIGGER addUSER AFTER INSERT ON VIDEO_LIST 
FOR EACH ROW 
BEGIN 
  INSERT IGNORE INTO USER_LIST 
  SET ANIME = NEW.ANIME, USER_NAME = NEW.SERVER_NAME; 
END
```
**Purpose:** Shadow tracking for videos  
**Event:** After new video/episode inserted

---

### Trigger 3: `V_USER` (Event: BEFORE DELETE USER_LIST)
```sql
CREATE TRIGGER V_USER BEFORE DELETE ON USER_LIST 
FOR EACH ROW 
BEGIN 
  DELETE FROM CREATOR WHERE ANIME = OLD.ANIME; 
END
```
**Purpose:** Pre-deletion cleanup of creator metadata  
**Event:** Before user_list entries deleted

---

## 📈 Virtual Views (Auto-Computed Queries)

### View 1: `v` (Anime Summary)
```sql
CREATE VIEW v AS 
SELECT ANIME_ID, TITLE, CREATOR, RATING 
FROM ANIME
```
**Purpose:** Quick anime reference with ratings

---

### View 2: `W` (Character Summary)
```sql
CREATE VIEW W AS 
SELECT CHARACTER_ID, NAME, GENDER, ANIME, RATING 
FROM CHARACTER_LIST
```
**Purpose:** Character lookup across anime

---

### View 3: `X` (Studio Summary)
```sql
CREATE VIEW X AS 
SELECT GROUP_ID, NAME, P_NAME, ANIME, RATING, URL 
FROM GROUP_LIST
```
**Purpose:** Studio/company information aggregation

---

## 🔐 Referential Integrity

### Foreign Key Cascade Rules
| Parent Table | Child Tables | Action |
|-------------|-------------|--------|
| ANIME | 7 dependent tables | ON DELETE CASCADE |
| USERS | 3 dependent tables | ON DELETE (implicit) |

**Effect:** Deleting an anime automatically removes:
- ✓ All creators
- ✓ All opening songs
- ✓ All production group info
- ✓ All character data
- ✓ All video/episodes
- ✓ All user tracking
- ✓ Event log entries

---

## 🎮 API Layer Integration

### Content Retrieval Endpoints
```
GET /api/anime                → ANIME + LATEST
GET /api/episodes            → VIDEO_LIST + ANIME
GET /api/popular             → ANIME (filtered by poster_url)
```

### User Engagement Endpoints
```
POST /api/watch-history      → WATCH_HISTORY insert
GET  /api/watch-history      → WATCH_HISTORY + ANIME join
POST /api/user/rate          → USER_RATINGS + ANIME update aggregate
POST /api/feedback           → FEEDBACK insert
```

### Admin Management Endpoints
```
POST   /api/admin/anime      → ANIME + LATEST insert
PUT    /api/admin/anime/rating → ANIME update
POST   /api/admin/episode    → VIDEO_LIST insert
GET    /api/admin/users      → USERS + WATCH_HISTORY count
GET    /api/admin/feedback   → FEEDBACK retrieval
```

---

## 📋 Data Constraints Summary

| Table | Constraint Type | Rule |
|-------|---|---|
| ANIME | CHECK | TYPE IN ('MOVIE','OVA','TV SERIES') |
| ANIME | CHECK | STATUS IN ('ON-GOING','COMPLETED') |
| ANIME | CHECK | RATING <= 10.00 |
| ANIME | CHECK | RATING <= 10.00 (multiple) |
| OPENING | CHECK | LENGTH <= 2.00 |
| USER_LIST | CHECK | STATUS IN ('WATCHING','WATCHED','WILL WATCH') |
| USER_RATINGS | UNIQUE | (USERNAME, ANIME) |
| USERS | UNIQUE | USERNAME |

---

## 🎯 Design Patterns Used

1. **Parent-Child Pattern**: ANIME as strong parent with 7 dependent entities
2. **Bridge/Junction Pattern**: WATCH_HISTORY, USER_RATINGS for M:N relationships
3. **Derived Entity Pattern**: LATEST as event log populated by triggers
4. **Legacy Pattern**: USER_LIST for backward compatibility with shadow tracking
5. **ECA Architecture**: Triggers for automated database operations
6. **Cascade Delete**: Ensuring referential integrity and data cleanup

---

## 📊 Summary Statistics

- **Total Entities**: 12
- **Total Relationships**: 14 (1:N and M:N)
- **Total Triggers**: 3
- **Total Views**: 3
- **Total Foreign Keys**: 7
- **Cardinality Patterns**: 
  - 8 One-to-Many (ANIME parent)
  - 2 Many-to-Many (via bridges)
  - 1 One-to-Many (USERS parent)

---

## ✅ System Completeness Checklist

- [x] Content Management (6 entities)
- [x] System Metadata (2 entities)
- [x] User Management (4 entities)
- [x] Referential Integrity (CASCADE deletes)
- [x] Data Validation (CHECK constraints)
- [x] Automation (3 triggers)
- [x] Query Optimization (3 views)
- [x] Role-Based Access (RBAC system)
- [x] API Integration (Full coverage)

---

Generated: April 2, 2026 | ANIME-GROVE v1.0
