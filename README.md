# JNS STUDY BANGLA

A Bengali- and English-friendly education platform for competitive examination aspirants. Discover current affairs, read exam-focused articles, browse and download study materials, and save useful content. Administrators manage editorial content and student accounts through a separate dashboard.

**Status:** Education/CMS implementation available; production release pending security and deployment validation. An AI-powered government recruitment intelligence engine is a planned extension, not a shipped feature.

[YouTube](https://www.youtube.com/@jnsbangla) · [Telegram](https://t.me/jnsstudybangla) · [Facebook](https://www.facebook.com/profile.php?id=61557630876554)

## Features

| Students and visitors | Administrators |
| --- | --- |
| Public article, current-affairs and study-material libraries | Role-protected management dashboard |
| Search, category navigation and paginated content | Article creation, formatting, preview, scheduling and publishing |
| Bengali and English content; responsive light/dark UI | Category and PDF attachment management |
| User registration, login, profile and saved articles | Student search, pagination, account activation and editing |
| Email verification, password recovery and account security flows (local preview available) | Administrative help and settings |

Email delivery and private object storage require external configuration before production. Local preview provides verification links only for development.

## Architecture

The application uses a modular monolith backend, a Next.js frontend and PostgreSQL. Authentication and authorization remain enforced by the backend rather than relying on frontend route visibility.

```mermaid
flowchart LR
    V[Visitor / Student] --> UI
    A[Administrator] --> UI
    UI[Next.js / React frontend] -->|REST API, cookies, CSRF header| SEC
    subgraph Backend[Java 21 / Spring Boot]
        SEC[Spring Security] --> API[REST controllers]
        API --> AUTH[Authentication and account services]
        API --> CMS[Content and student services]
        API --> SAVED[Saved articles]
        CMS --> STORAGE[Attachment service]
        AUTH --> JPA[Spring Data JPA]
        CMS --> JPA
        SAVED --> JPA
        STORAGE --> JPA
    end
    JPA --> DB[(PostgreSQL)]
    STORAGE --> R2[(S3-compatible PDF storage)]
    AUTH -. Local preview / future production delivery .-> MAIL[Email]
```

### Session lifecycle

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Spring Security / Auth API
    participant D as PostgreSQL
    B->>S: GET /api/v1/auth/csrf
    S-->>B: HttpOnly CSRF cookie and response token
    B->>S: POST /api/v1/auth/login + CSRF header
    S->>D: Validate credentials and account state
    S-->>B: Set access and refresh cookies and clear the old CSRF cookie
    B->>S: GET /api/v1/auth/csrf
    S-->>B: New CSRF token
    B->>S: GET /api/v1/users/me
    S->>D: Resolve current account and authorities
    S-->>B: Profile
    B->>S: POST /api/v1/auth/refresh + CSRF header
    S->>D: Atomically revoke old refresh token and create new one
    S-->>B: Rotated cookies
    B->>S: POST /api/v1/auth/logout + CSRF header
    S->>D: Revoke refresh token
    S-->>B: Clear session and CSRF cookies
```

The publication lifecycle prevents public detail and attachment APIs from serving drafts, archived, future-scheduled or soft-deleted posts.

## Technology stack

| Layer | Technology |
| --- | --- |
| Backend | Java 21, Spring Boot 4.1.1, Spring Security, Spring Data JPA, REST, Bean Validation |
| Authentication | JJWT 0.13.0, JWT access cookies, hashed opaque refresh tokens, CSRF, RBAC |
| Frontend | Next.js 13.5.1, React 18, TypeScript, Tailwind CSS, Radix UI |
| Database | PostgreSQL 17 (local), versioned SQL migration scripts |
| Documents | S3-compatible Cloudflare R2 integration (AWS SDK for Java v2) |
| Local tooling | Docker Compose, pgAdmin, Maven Wrapper, npm, Git |

The frontend version above is the committed baseline, **not** a production-safe recommendation. Upgrade to a patched, supported Next.js release and repeat dependency and regression checks before deployment.

## Screenshots

Actual local-development previews supplied during development, cropped to remove browser chrome and signed-in account details. The homepage predates the final branding; the dark-mode help screen shows the updated name. Refresh these images from the current signed-out build before making the repository public.

| Homepage (earlier design) | Help & FAQs (dark mode) |
| --- | --- |
| ![Homepage preview](docs/screenshots/homepage-preview.webp) | ![Dark-mode help preview](docs/screenshots/help-dark-preview.webp) |

## Repository layout

```text
jns-study/
├── student-site-backend/       # Active Spring Boot API
├── student-site-frontend-bolt/ # Active Next.js application
├── database/                   # Baseline schema and SQL migrations
├── infrastructure/             # Local PostgreSQL and pgAdmin
├── scripts/                    # Local release validation
├── docs/                       # Project documentation and validation notes
└── reference/                  # Original frontend and design prototype only
```

Only the two active application directories should enter the deployment pipeline. The reference projects are archived source snapshots, not active services.

## Run locally

### Prerequisites

- Java 21, Node.js and npm compatible with the locked frontend dependencies
- Docker Desktop / Docker Compose v2
- Git; `curl`, `jq`, and `openssl` for integration scripts

```bash
git clone https://github.com/shubhankar-bt/jns-study.git
cd jns-study
```

### Configure local settings

The working configuration is intentionally excluded from Git. If migrating from an earlier checkout, privately copy the local backend properties and frontend environment file from that checkout, without overwriting newer settings. Do not commit actual credentials.

Create or update `student-site-backend/src/main/resources/application.properties` with your local database credentials and a unique signing key. A minimal local configuration is:

```properties
spring.application.name=student-site-backend
spring.datasource.url=jdbc:postgresql://localhost:5432/educational_site_dev
spring.datasource.username=educational_user
spring.datasource.password=REPLACE_WITH_LOCAL_DATABASE_PASSWORD
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.open-in-view=false
server.port=8080

security.jwt.secret-key=REPLACE_WITH_GENERATED_BASE64_SECRET
security.jwt.issuer=student-site
security.jwt.audience=student-site-api
security.jwt.access-token-expiration-ms=900000
security.jwt.refresh-token-expiration-ms=604800000
security.jwt.clock-skew-seconds=0
security.cookie.secure=false
app.cors.allowed-origins=http://localhost:3000
app.mail.local-preview=false
```

Generate a local signing key using `openssl rand -base64 32`. The cookie setting shown is for local HTTP only; production requires HTTPS and secure cookies. Email preview is only for isolated local development, never production. Configure private R2 credentials separately if testing PDF uploads.

In `student-site-frontend-bolt/.env.local`:

```dotenv
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

### 1. Start local database

**Before launching the current infrastructure configuration:** replace its development password literals using privately supplied values and restrict PostgreSQL and pgAdmin ports to loopback. Remove any saved database password from pgAdmin's server registration. Never use the committed development values in production. The ignored local database password must match the actual PostgreSQL user password.

```bash
docker compose -f infrastructure/docker-compose.yml up -d
docker compose -f infrastructure/docker-compose.yml ps
```

Access local PostgreSQL on port 5432 and pgAdmin at `http://localhost:5050`. Changing Compose environment values does not rotate credentials stored in already initialized volumes; update existing user passwords separately. Never remove an existing data volume to rotate credentials.

**For a fresh, empty database only**, apply the schema and migrations in filename order:

```bash
docker exec -i educational-site-postgres psql -X -v ON_ERROR_STOP=1 \
  -U educational_user -d educational_site_dev < database/schema.sql

for migration in database/migrations/*.sql; do
  docker exec -i educational-site-postgres psql -X -v ON_ERROR_STOP=1 \
    -U educational_user -d educational_site_dev < "$migration" || break
done
```

Never reinitialize an existing database. Back up before any migration. The backend uses schema validation; SQL migration files are currently run manually.

### 2. Start backend

```bash
cd student-site-backend
./mvnw spring-boot:run
```

API origin: `http://localhost:8080`. Example public endpoints: `/api/v1/posts`, `/api/v1/categories`, `/api/v1/attachments/materials`.

### 3. Start frontend (separate terminal, from project root)

```bash
cd student-site-frontend-bolt
npm ci
npm run dev
```

Browse `http://localhost:3000`. Register a test student using a disposable local email; only an authorized database operator should bootstrap an administrator. No shared administrator password is included in this repository.

## Testing and release

Run from the project root with the backend and database running where required:

```bash
bash scripts/validate-release.sh
(cd student-site-backend && ./scripts/rbac-test.sh)
(cd student-site-backend && ./scripts/csrf-lifecycle-test.sh)
(cd student-site-frontend-bolt && npm audit --audit-level=high)
```

The integration scripts are for **local development only** and require suitable test accounts. See [final batch validation](docs/FINAL_BATCH_VALIDATION.md) for the existing regression checklist. Production readiness requires successful backend and frontend builds, current dependency scanning, removal and rotation of previously committed credentials, real email delivery, private storage, HTTPS and browser cookie/CORS validation. Keep the repository private until these gates have been addressed.

## Planned recruitment intelligence extension

The next phase targets Bengali/English government recruitment notices: scheduled ingestion, OCR and structured LLM extraction, citation-backed retrieval, deduplication, corrigendum tracking, rules-based eligibility matching, deadline alerts and human review. Candidate technologies include Spring AI, Gemini, PDFBox/Tesseract and PostgreSQL/pgvector. These are design targets, not current production capabilities.

## Support and responsible use

For learning and content inquiries, contact **studymaterial760@gmail.com**. Follow the site's privacy policy and terms; respect copyright and official source documents when publishing exam material. Government recruitment information should always be checked against the issuing authority.
