# GuntingSini

A full-stack barbershop booking, live walk-in queue, and business management web application tailored for barbershops in Malaysia.

> **Status:** Work in Progress — MVP v1 (Foundation complete, building Slice 1)

## Problem Statement

Many neighbourhood and boutique barbershops in Malaysia still rely on phone calls, WhatsApp messages, and paper logbooks. This leads to:

- Long wait times for walk-in customers when the shop is full or appointments overlap.
- Missed revenue from unconfirmed bookings and no-shows.
- Manual tracking of per-barber haircuts, daily sales, and commission payouts.

## Key Features

### MVP v1 (Current Scope)
- **Hybrid Visit Flow:** Scheduled time-slot bookings (dynamic slot calculation, no fixed slot table) alongside a live walk-in queue (QR self check-in or barber manual entry).
- **Automated Reminders (Zero-Cost Setup):** Email reminders with confirm/cancel links and `.ics` calendar export, plus a one-click WhatsApp (`wa.me`) reminder link for customers without email.
- **Role-Based Staff Dashboards:**
  - **Shop Owner:** Manage barbers, commission rates, services, attendance, commission payouts, and daily/weekly/monthly revenue analytics.
  - **Barber:** Manage assigned bookings and walk-in queue, record counter payments (`CASH` / `DUITNOW_QR`), log attendance, and view own cuts and commissions.
  - **Customer (Public, No Login):** Browse services, book slots, join walk-in queue, and check booking status using phone number as primary identifier.
- **Financial Accuracy:** `NUMERIC(10, 2)` pricing, `TIMESTAMPTZ` timestamps, and price/commission snapshots on completed transactions so historical reports never drift.
- **Multi-Tenant Ready Database:** Single-shop pilot first, designed with `shop_id` foreign keys from Day 1 to simplify future SaaS expansion.

### Planned for v2 (Post-Pilot)
- Digital stamp card / loyalty rewards
- Malaysian online payment gateway integration (Stripe / Billplz / ToyyibPay)
- Official WhatsApp Cloud API integration for automated reminders and OTP
- Redis-backed slot holding & live queue caching
- Multi-tenant shop onboarding UI & subscription billing

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Angular 22, TypeScript 6, Tailwind CSS v4 |
| **Backend** | Java 21 LTS, Spring Boot 4.2.1 (Maven, Web MVC, Data JPA, Validation) |
| **Database** | PostgreSQL 16 (Docker Compose locally) |
| **Migrations** | Flyway (versioned SQL schemas) |
| **Testing** | Spring Boot Test, Vitest |
| **Containerization & Cloud** | Docker & Docker Compose, planned AWS Free Tier (EC2 + S3 + optional RDS) |

## Repository Structure

```text
GuntingSini/
├── backend/              # Spring Boot 4 API (Maven)
│   └── src/main/
│       ├── java/com/guntingsini/
│       └── resources/
│           ├── application.yaml
│           └── db/migration/
│               └── V1__init_core_schema.sql
├── frontend/             # Angular 22 + Tailwind CSS v4 app
├── docker-compose.yml    # Local PostgreSQL 16 service
├── .env.example          # Environment variable template
├── .gitignore
└── LICENSE
```

## Prerequisites

- **Java 21 LTS**
- **Node.js 20+** and **npm**
- **Docker Desktop**
- **Git**

## Local Development Setup

### 1. Clone & Configure Environment

```bash
git clone https://github.com/hziqzmin/GuntingSini.git
cd GuntingSini
cp .env.example .env
```

Edit `.env` and set your own local `POSTGRES_PASSWORD`.
> **Tip:** If port `5432` is already in use on your machine, change `POSTGRES_PORT=5433` in `.env`.

### 2. Start PostgreSQL with Docker Compose

```bash
docker compose up -d
docker compose ps
```

Wait until `guntingsini-db` reports `healthy`.

### 3. Run the Backend (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run
```

On startup, Spring Boot reads `../.env`, connects to PostgreSQL, and Flyway automatically applies database migrations from `backend/src/main/resources/db/migration/`.

Verify the created tables:

```bash
docker compose exec postgres psql -U guntingsini_user -d guntingsini -c "\dt"
```

### 4. Run the Frontend (Angular)

In a new terminal:

```bash
cd frontend
npm install
npm start
```

Open `http://localhost:4200` in your browser.

## Database Migration Roadmap

- `V1__init_core_schema.sql` *(implemented)* — `shops`, `users`, `barbers`, `services` (UUID primary keys, `TIMESTAMPTZ`, `NUMERIC(10, 2)`)
- `V2__booking_and_queue.sql` *(planned)* — `customers`, `bookings`, `booking_services`, `queue_tickets`, `queue_ticket_services`
- `V3__transactions_and_attendance.sql` *(planned)* — `barber_attendance`, `transactions`, `transaction_items`, `commission_payouts`

## Development Progress

- [x] Problem analysis, MVP scoping, and system architecture
- [x] Monorepo setup, Git workflow, and `.env` / `.gitignore` security hygiene
- [x] Docker Compose + PostgreSQL 16 (healthchecked persistent volume)
- [x] Spring Boot 4.2.1 + Flyway `V1` schema migration
- [x] Angular 22 + Tailwind CSS v4 project setup
- [ ] Slice 1: Public shop & services API + Angular page
- [ ] Slice 2: Staff authentication (JWT + RBAC) and owner/service CRUD
- [ ] Slice 3: Dynamic booking engine, walk-in queue, and automated email reminders
- [ ] Slice 4: Counter checkout, commission snapshots, attendance, and owner analytics
- [ ] Deployment: Dockerfiles, Nginx HTTPS, GitHub Actions CI/CD, and AWS Free Tier launch

## License

See [LICENSE](LICENSE) for details.
