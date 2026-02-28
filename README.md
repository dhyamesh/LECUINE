# Equipment Manager

A full-stack web application to manage equipment and their maintenance lifecycle.

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite, shadcn/ui, Tailwind CSS, React Hook Form, Zod, Axios
- **Backend**: Spring Boot 3.2, Java 17, Spring Data JPA, Spring Validation
- **Database**: PostgreSQL 15

---

## Project Structure

```
/
├── backend/          # Spring Boot application
├── frontend/         # React application
├── db/               # Database schema
├── docker-compose.yml
├── README.md
└── COMPLIANCE.md
```

---

## Setup Instructions

### Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 20+
- npm 9+
- PostgreSQL 15 (or Docker)

---

## Option A: Run with Docker (Recommended)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Database: localhost:5432

---

## Option B: Run Manually

### 1. Database Setup

Create the database and apply the schema:

```bash
psql -U postgres -c "CREATE DATABASE equipment_db;"
psql -U postgres -d equipment_db -f db/schema.sql
```

### 2. Backend

```bash
cd backend
mvn install
mvn spring-boot:run
```

Backend runs on: http://localhost:8080

**Configuration** (`backend/src/main/resources/application.properties`):
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/equipment_db
spring.datasource.username=postgres
spring.datasource.password=postgres
```

Update credentials if needed.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

---

## REST API Endpoints

### Equipment
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/equipment` | List equipment (supports `status`, `search`, `page`, `size`, `sortBy`, `sortDir`) |
| POST | `/api/equipment` | Create equipment |
| PUT | `/api/equipment/{id}` | Update equipment |
| DELETE | `/api/equipment/{id}` | Delete equipment |
| GET | `/api/equipment-types` | List all equipment types |

### Maintenance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/maintenance` | Log maintenance event |
| GET | `/api/equipment/{id}/maintenance` | Get maintenance history |

---

## Additional Libraries Used

### Backend
- `spring-boot-starter-web` — REST API
- `spring-boot-starter-data-jpa` — ORM
- `spring-boot-starter-validation` — Request validation
- `postgresql` — JDBC driver
- `lombok` — Boilerplate reduction

### Frontend
- `@radix-ui/*` — Headless UI primitives (shadcn/ui)
- `tailwindcss` — Utility-first CSS
- `tailwindcss-animate` — Animations
- `class-variance-authority` + `clsx` + `tailwind-merge` — shadcn utilities
- `react-hook-form` — Form management
- `@hookform/resolvers` + `zod` — Validation
- `axios` — HTTP client
- `lucide-react` — Icons

---

## Business Rules Enforced

1. **Active status requires Last Cleaned Date within 30 days** — enforced in backend `EquipmentService`
2. **Logging a maintenance event automatically sets status to Active and updates Last Cleaned Date** — enforced in `MaintenanceService`

---

## Assumptions

- Equipment types are pre-seeded in the database from `schema.sql` and can be managed via SQL without code changes
- No authentication/authorization is required
- Pagination defaults to 10 items per page
- The frontend communicates directly with the backend at `http://localhost:8080`
