# Backend Integration Architecture & Deployment Guide
**DOS MULTI SERVICES PVT. LTD. (`www.dosnpl.com`)**

## 1. Security & Architecture Principles
- **No Frontend Fake Auth:** Browser `LocalStorage` is strictly used for non-sensitive UI preview state (practice mock test history and static CMS demo previews). Never store passwords, secret API keys, or authorization flags in `LocalStorage`.
- **HTTPS Everywhere:** Production deployments must enforce HTTPS (SSL/TLS via cPanel AutoSSL / Let's Encrypt).
- **Server-Side RBAC:** All `/api/v1/admin/*` and `/api/v1/student/*` routes require server-verified `HttpOnly`, `Secure`, `SameSite=Lax` session cookies or short-lived JWTs with role claims (`admin` or `student`).
- **Input Sanitization:** Validate and parameterize all SQL queries on the backend (prepared statements / ORM) to prevent SQL injection and XSS.

## 2. REST API Endpoints (`assets/js/api.js`)
Set `DOSApi.config.baseUrl = 'https://api.dosnpl.com/v1'` and `DOSApi.config.useRemoteApi = true` when connecting your backend (Node.js/Express, Laravel, Django, or FastAPI).

| Resource | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| Auth | `POST` | `/auth/login` | Public | Verify bcrypt/argon2 password hash & issue session cookie |
| Auth | `POST` | `/auth/logout` | Authenticated | Clear session / revoke refresh token |
| Auth | `GET` | `/auth/me` | Authenticated | Return current student or admin profile |
| Courses | `GET` | `/courses` | Public | List Accounting, Computer, Korean & German courses |
| Courses | `POST/PUT/DELETE` | `/courses/:id` | Admin | Create, edit duration/schedule/status, or delete course |
| Mock Tests | `GET` | `/mock-tests` | Public | List published mock test sets & metadata |
| Mock Tests | `POST/PATCH` | `/mock-tests/:id` | Admin | Create test, set timer/pass %, publish/unpublish |
| Questions | `GET/POST/PUT/DELETE` | `/mock-tests/questions` | Admin (write) | Manage MCQ bank, images, listening audio URLs |
| Submissions | `POST` | `/mock-tests/submissions` | Public / Student | Score exam server-side & persist result |
| Results | `GET` | `/mock-tests/results` | Student (own) / Admin | View historical exam scores |
| Admissions | `POST` | `/admissions/registrations` | Public | Save student admission & course inquiry |
| Admissions | `GET/PATCH` | `/admissions/registrations` | Admin | Review & update inquiry status |
| Contacts | `POST` | `/contact/inquiries` | Public | Save general contact messages |
| Notices / Blog / Gallery | `GET` / `POST` / `DELETE` | `/notices`, `/blog/posts`, `/gallery/items` | Public read / Admin write | Manage announcements, articles & media |
| Media Upload | `POST` | `/admin/media/upload` | Admin | Multipart upload for logo, question images & MP3 audio |

## 3. Recommended Relational Database Schema (MySQL / PostgreSQL)
- `users (id, full_name, email, mobile, password_hash, role, created_at)`
- `courses (id, slug, category, title, duration, schedule, admission_status, syllabus_json, updated_at)`
- `mock_tests (id, category_id, title, duration_minutes, passing_percentage, marks_per_question, is_published)`
- `questions (id, mock_test_id, subject, prompt, options_json, correct_index, explanation, image_url, audio_url)`
- `exam_attempts (id, mock_test_id, user_id, student_name, score, max_score, percentage, passed, answers_json, submitted_at)`
- `registrations (id, full_name, mobile, email, course_name, education_level, preferred_time, message, status, created_at)`
- `notices (id, title, category, timing, status, description, publish_date)`
- `blog_posts (id, slug, title, category, excerpt, body_json, author, published_at)`
- `gallery_items (id, title, category, image_url, caption, created_at)`

## 4. cPanel Hosting Deployment Instructions
1. Log into your **cPanel** account for `dosnpl.com` and open **File Manager**.
2. Navigate to `public_html/` (or your addon domain root).
3. Upload all project files (`index.html`, `*.html`, `student/`, `admin/`, `assets/`, `data/`, `sitemap.xml`, `robots.txt`).
4. Ensure file permissions are `0644` for files and `0755` for directories.
5. Enable **AutoSSL / Let's Encrypt** in cPanel SSL/TLS Status so `https://www.dosnpl.com` works securely.
6. If deploying a Node.js REST API on cPanel, use **Setup Node.js App** in cPanel, create a MySQL database via **MySQL Databases**, and update `DOSApi.config` in `assets/js/api.js`.
