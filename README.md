# CyberSecure University ERP v2

University ERP with cybersecurity monitoring — built for academic demo / Review 3 presentation.

## What's New (v2)
- ✅ API Rate Limiting (20 req/min global)
- ✅ Brute Force Protection (block after 5 failed logins)
- ✅ SQL Injection Detection + logging
- ✅ Security Monitoring Dashboard (SIEM-style)
- ✅ Nmap Network Scan integration
- ✅ Security Alert Panel (realtime warnings)
- ✅ Security Headers API
- ✅ Enhanced Winston logging

---

## Prerequisites
- Node.js 18+  → https://nodejs.org
- MySQL 8+      → https://dev.mysql.com/downloads/
- Git           → https://git-scm.com
- Nmap (optional, for real scan) → https://nmap.org/download.html

---

## Setup (Step by Step)

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd cyber-erp
```

### 2. Install dependencies
```bash
npm install
```

### 3. Create MySQL database
Open MySQL terminal:
```bash
mysql -u root -p
```
Then run:
```sql
source db/schema.sql
source db/seed.sql
```

Or in one line:
```bash
mysql -u root -p < db/schema.sql
mysql -u root -p < db/seed.sql
```

**Windows PowerShell:**
```powershell
Get-Content db/schema.sql | mysql -u root -p
Get-Content db/seed.sql | mysql -u root -p
```

### 4. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and set your MySQL password:
```
DB_PASSWORD=yourpassword
```

### 5. Start the server
```bash
npm start
```

Open browser: http://localhost:4000

---

## Sample Logins (all passwords: `password`)
| Role    | Email               |
|---------|---------------------|
| Student | student1@demo.edu   |
| Faculty | faculty1@demo.edu   |
| Admin   | admin@demo.edu      |

---

## Security Monitor
Login as **admin** → click **📊 Security Monitor** in sidebar.

Shows:
- Login stats (success/fail counts)
- Security alerts (SQL injection, brute force, etc.)
- Currently blocked accounts
- Nmap network scan
- Security headers
- Full audit log table

---

## API Endpoints
| Method | Endpoint | Auth |
|--------|----------|------|
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Public |
| GET | /api/student/dashboard | Student JWT |
| POST | /api/faculty/attendance | Faculty JWT |
| GET | /api/admin/users | Admin JWT |
| GET | /api/admin/logs | Admin JWT |
| GET | /api/security/logs | Admin JWT |
| GET | /api/security/headers | Public |
| GET | /api/security/nmap-scan | Admin JWT |
| GET | /api/security/testing | Public |

---

## HTTPS (optional demo)
```bash
mkdir certs
openssl req -x509 -newkey rsa:2048 -nodes -keyout certs/key.pem -out certs/cert.pem -days 365
```
Set `USE_HTTPS=true` in `.env` and restart.

---

## Demo: Brute Force
Try logging in with wrong password 5 times → account gets blocked for 10 minutes → alert appears in Security Monitor.

## Demo: SQL Injection Detection
Try email: `' OR 1=1 --` → blocked + logged as critical alert.

## Demo: Rate Limiting
Make 21+ rapid API requests → 429 response + logged.
