# OptraVerse — Local Setup Guide

This document walks through setting up the full OptraVerse stack on a fresh machine. The project consists of two repositories:

| Repo | Technology | Port |
|---|---|---|
| `OptraVerse1` | Spring Boot 3.2.5 / Java 17 | 8083 |
| `optra-verse-front` | React 19 / Vite / TypeScript | 5173 |

There is also a Python AI microservice (port 3001) used for CV analysis and scraping — see section 4.

---

## 1. Prerequisites

Install the following before starting.

### Java 17
The backend requires **Java 17** (not 11, not 21 — specifically 17 for Spring Boot 3.2.5).

- **Windows / macOS / Linux:** Download from [Adoptium](https://adoptium.net/temurin/releases/?version=17) (Eclipse Temurin 17 LTS)
- Verify: `java -version` → should show `openjdk 17.x.x`

### Node.js 20+
Vite 7 requires Node.js **20.19 or later** (22 or 24 also work).

- **All platforms:** Use [nvm](https://github.com/nvm-sh/nvm) (macOS/Linux) or [nvm-windows](https://github.com/coreybutler/nvm-windows)
  ```bash
  nvm install 20
  nvm use 20
  ```
- Or download directly from [nodejs.org](https://nodejs.org/) (LTS)
- Verify: `node -v` → `v20.x.x` or higher

### MySQL 8
The backend uses MySQL 8 on the default port 3306.

- **macOS:** `brew install mysql` then `brew services start mysql`
- **Windows:** Download the MySQL 8 installer from [mysql.com](https://dev.mysql.com/downloads/installer/)
- **Ubuntu/Debian:** `sudo apt install mysql-server`
- Verify: `mysql --version`

### Git
- `git --version` (should be present on all platforms)

---

## 2. Backend Setup (OptraVerse1)

### 2.1 Clone the repository

```bash
git clone https://github.com/aya883/OptraVerse1.git
cd OptraVerse1
git checkout feature/extended-user-profile-auth
```

### 2.2 Create the MySQL database

Connect to MySQL as root (or any user with CREATE DATABASE privileges):

```bash
mysql -u root -p
```

Then run:

```sql
CREATE DATABASE enicar_cv CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

### 2.3 Configure the database connection

Open `src/main/resources/application.properties` and update the credentials to match your MySQL setup:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/enicar_cv
spring.datasource.username=root
spring.datasource.password=root123
```

If your MySQL root password is different, change `root123` to your actual password. If you want to use a non-root user, create one first:

```sql
CREATE USER 'optraverse'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON enicar_cv.* TO 'optraverse'@'localhost';
FLUSH PRIVILEGES;
```

> **Note:** `spring.jpa.hibernate.ddl-auto=update` means Hibernate will automatically create and update the database tables on first launch. You do **not** need to run any SQL migration scripts manually.

### 2.4 (Optional) Configure the Python AI service URL

The backend delegates CV analysis, job matching, scraping, and digital footprint scanning to a Python microservice. If you have it running, set its URL in `application.properties`:

```properties
python.ai.url=http://localhost:3001
```

If you do not have the Python service, the backend will still start but those specific API endpoints (`/api/cv/analyze`, `/api/matching/match`, `/api/scraping/scrape`, `/api/footprint/scan`) will return errors when called.

### 2.5 Build and run

Make sure `mvnw` is executable:

```bash
# macOS / Linux
chmod +x mvnw
./mvnw spring-boot:run

# Windows
mvnw.cmd spring-boot:run
```

The first run downloads all Maven dependencies (~200 MB). Subsequent runs are fast.

**Expected output:**
```
Tomcat started on port 8083 (http) with context path ''
Started OptraverseApplication in X.XXX seconds
```

The backend is ready when you see that line. Leave this terminal open.

### 2.6 Verify

```bash
curl http://localhost:8083/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"wrong"}'
```

You should get a 401 response (not a connection error), which confirms the server is up.

---

## 3. Frontend Setup (optra-verse-front)

### 3.1 Clone the repository

Open a **new terminal** (keep the backend running in the other one):

```bash
git clone https://github.com/aya883/optra-verse-front.git
cd optra-verse-front
git checkout feature/spring-boot-integration-carthaginian-ui
```

### 3.2 Install dependencies

```bash
npm install
```

### 3.3 Environment configuration

The frontend talks to the backend at `http://localhost:8083`. This is already the default in the code — no extra configuration is needed unless you want to override it.

If you need to change the backend URL (e.g. running on a different port or remote server), create a `.env.local` file:

```bash
# .env.local — only create this if you need to override the default
VITE_API_BASE_URL=http://your-backend-host:8083/api
```

> **Do not** set `VITE_MOCK_API=true` in production use — that enables demo mode with fake data.

### 3.4 Start the development server

```bash
npm run dev
```

**Expected output:**
```
VITE v7.x.x  ready in Xms
➜  Local:   http://localhost:5173/
```

Open `http://localhost:5173` in your browser.

### 3.5 Verify end-to-end

1. Go to `http://localhost:5173`
2. Click **Get Started** / navigate to the login page
3. Click **Register** and fill in the registration form
4. Submit — you should be redirected to the dashboard with your user data loaded

If registration works, the full auth flow (backend JWT, multipart upload, database persistence) is working correctly.

---

## 4. Python AI Service (Optional)

The Python microservice handles:
- CV text extraction and optimization (`POST /extract`, `POST /optimize`)
- Skill gap analysis (`POST /skill-gaps`)
- Job scraping from LinkedIn, Bayt, Indeed
- Digital footprint scanning (GitHub, StackOverflow)

Without this service, the **EnhanceCV**, **JobMatcher**, and **Footprint** features on the dashboard will not work (they will show loading indefinitely or return errors). The auth, profile, and navigation features work fine without it.

Setup instructions for the Python service are maintained separately in its own repository.

---

## 5. Architecture Overview

```
Browser (localhost:5173)
    │
    │  JWT Bearer token in Authorization header
    ▼
Spring Boot API (localhost:8083)
    ├─ POST /api/auth/register    (multipart/form-data)
    ├─ POST /api/auth/login       (JSON)
    ├─ GET  /api/auth/me          (protected)
    ├─ PUT  /api/auth/profile     (protected, multipart)
    │
    ├─ POST /api/cv/analyze       → proxied to Python (3001)
    ├─ POST /api/matching/match   → proxied to Python (3001)
    ├─ POST /api/scraping/scrape  → proxied to Python (3001)
    ├─ POST /api/footprint/scan   → proxied to Python (3001)
    │
    └─ GET  /uploads/**           (static file serving)
         │
         └─ MySQL (localhost:3306/enicar_cv)
```

Uploaded files (resumes, profile pictures, company logos) are stored in an `uploads/` directory inside the backend project folder and served at `http://localhost:8083/uploads/...`.

---

## 6. Common Issues and Fixes

### "Access denied" or "Unknown database enicar_cv"
The database does not exist. Run step 2.2 to create it.

### "Communications link failure" (MySQL connection error)
MySQL is not running. Start it:
- macOS: `brew services start mysql`
- Windows: Start the MySQL service from Services or MySQL Workbench
- Linux: `sudo systemctl start mysql`

### Port 8083 already in use
Another process is using the port. Find and kill it:
```bash
# macOS / Linux
lsof -ti:8083 | xargs kill
# Windows (PowerShell)
Get-Process -Id (Get-NetTCPConnection -LocalPort 8083).OwningProcess | Stop-Process
```

### "You are using Node.js 18..." error from Vite
Vite 7 requires Node 20+. Switch using nvm:
```bash
nvm install 20
nvm use 20
npm run dev
```

### Frontend shows blank page or 401 errors
- Confirm the backend is running on port 8083
- Open browser devtools → Network tab → check which requests are failing
- Make sure you registered and logged in — the JWT token must be present in localStorage (`optra_token`)

### File uploads return 413 (Payload Too Large)
The backend is configured for up to 20 MB files. If you need larger, edit `src/main/resources/application.properties`:
```properties
spring.servlet.multipart.max-file-size=50MB
spring.servlet.multipart.max-request-size=100MB
```

---

## 7. Branch Reference

| Repository | Branch | Description |
|---|---|---|
| `OptraVerse1` | `main` | Original version |
| `OptraVerse1` | `feature/extended-user-profile-auth` | Extended profile fields, multipart auth, CORS |
| `optra-verse-front` | `main` | Original version |
| `optra-verse-front` | `feature/spring-boot-integration-carthaginian-ui` | Spring Boot integration + Carthaginian UI |

Both feature branches must be checked out together — the frontend's API calls are designed for the extended backend endpoints.
