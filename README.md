# DOS MULTI SERVICES PVT. LTD. — Official Web Platform

**Website:** `www.dosnpl.com`  
**Address:** Butwal-8, Milanchowk, Rupandehi, Lumbini Province, Nepal (Opposite Siddhartha Bank)  
**Phone:** 9857058707 / 9867507700 | **Office:** 071-531573 | **Email:** `info@dosnpl.com`

---

## Project Structure
```text
DOS/
├── index.html
├── about.html
├── accounting.html
├── computer.html
├── course-detail.html
├── korean.html
├── german.html
├── mock-test.html
├── digital-services.html
├── gallery.html
├── blog.html
├── blog-post.html
├── jobs.html
├── contact.html
├── sitemap.xml
├── robots.txt
├── start-local.ps1
├── student/
│   └── dashboard.html
├── admin/
│   └── dashboard.html
├── assets/
│   ├── css/
│   │   ├── style.css
│   │   ├── responsive.css
│   │   └── admin.css
│   ├── js/
│   │   ├── api.js
│   │   ├── main.js
│   │   ├── courses.js
│   │   ├── mock-test.js
│   │   ├── registration.js
│   │   ├── blog.js
│   │   ├── gallery.js
│   │   ├── jobs.js
│   │   ├── student.js
│   │   └── admin.js
│   ├── images/
│   └── audio/
├── data/
│   ├── courses.json
│   ├── questions.json
│   ├── notices.json
│   ├── blog.json
│   ├── gallery.json
│   ├── jobs.json
│   └── site-content.json
└── docs/
    └── BACKEND_ARCHITECTURE.md
```

## Run Locally (Windows PowerShell)
Because browsers restrict `fetch()` on `file://` URLs, serve the site over HTTP:
```powershell
powershell -ExecutionPolicy Bypass -File .\start-local.ps1 -Port 8080
```
Then open `http://localhost:8080/` in your browser. (You can also use VS Code **Live Server**.)

## Production Deployment & Backend Integration
See [docs/BACKEND_ARCHITECTURE.md](docs/BACKEND_ARCHITECTURE.md) for cPanel deployment steps, MySQL/PostgreSQL schema, and REST API endpoints.
