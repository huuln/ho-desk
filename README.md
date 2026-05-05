# HO Desk - Hotel Operations Dashboard

HO Desk is a comprehensive admin web application for managing hotel operations. It follows a Backend-for-Frontend (BFF) architecture pattern with Laravel 11 as the BFF layer and React + TypeScript as the frontend.

## Architecture Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React SPA     │────▶│  Laravel BFF    │────▶│   eBot API v1   │
│   (Frontend)    │     │   (Backend)     │     │   (External)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │
        │                       ▼
        │               ┌─────────────────┐
        │               │   PostgreSQL    │
        │               │   (Users/RBAC)  │
        │               └─────────────────┘
        │
        ▼
   Sanctum SPA Auth
```

## Tech Stack

### Backend (BFF)
- **Framework**: Laravel 11
- **Auth**: Laravel Sanctum (SPA mode)
- **Database**: PostgreSQL
- **HTTP Client**: Guzzle
- **Features**: RBAC, Audit Logging, API Adapter Pattern

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **UI Library**: Ant Design 5
- **State Management**: TanStack Query (React Query)
- **Routing**: React Router v6
- **HTTP Client**: Axios

## Project Structure

```
HO Desk/
├── backend/                 # Laravel 11 BFF
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/ # API Controllers
│   │   │   └── Middleware/  # Auth & Permission middleware
│   │   ├── Models/          # Eloquent models (User, Role, Permission, etc.)
│   │   └── Services/        # eBot API adapter services
│   ├── database/
│   │   ├── migrations/      # DB schema
│   │   └── seeders/         # Initial data (roles, permissions, users)
│   ├── routes/
│   │   └── api.php          # API routes
│   └── config/
│       └── ebot.php         # eBot API configuration
├── web/                     # React SPA Frontend
│   ├── src/
│   │   ├── api/             # API client modules
│   │   ├── components/      # Reusable UI components
│   │   ├── contexts/        # React contexts (Auth, Hotel)
│   │   ├── pages/           # Page components
│   │   └── types/           # TypeScript type definitions
│   └── vite.config.ts
├── docker-compose.yml       # Docker orchestration
└── README.md
```

## Features

### User Management & RBAC
- Role-based access control with granular permissions
- 4 default roles: Super Admin, HO Operator, Hotel Admin, Read-only
- 30+ permissions across all modules

### Hotel Management
- Multi-hotel support with hotel context switching
- Full CRUD operations for hotels

### Booking Management
- List, view, create bookings
- Check-in / Check-out / Cancel operations
- Booking status tracking

### Customer Management
- Customer profiles with ID verification
- Linked booking history

### Room Management
- Room inventory management
- Room status tracking (available, occupied, maintenance, etc.)

### Room Types
- Room type definitions per hotel
- Capacity, pricing, amenities configuration

### Services
- Additional hotel services catalog
- Categorized services (Spa, Restaurant, Transport, etc.)

### FAQs
- FAQ management per hotel
- Categorized Q&A

### Audit Logs
- Complete audit trail for all write operations
- Before/after state capture
- Filterable by user, action, entity

### System Settings
- Application configuration
- Integration connections management

## Getting Started

### Prerequisites
- Docker & Docker Compose
- Node.js 18+ (for local development)
- PHP 8.2+ (for local development)
- Composer (for local development)

### Quick Start with Docker

1. Clone the repository and navigate to the HO Desk folder:
```bash
cd "HO Desk"
```

2. Copy environment files:
```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

3. Configure your environment variables in `.env` and `backend/.env`:
```env
# .env
EBOT_API_URL=https://your-ebot-api.com
EBOT_API_KEY=your-api-key

# backend/.env
DB_CONNECTION=pgsql
DB_HOST=postgres
DB_PORT=5432
DB_DATABASE=hodesk
DB_USERNAME=hodesk
DB_PASSWORD=your-secure-password
```

4. Start the services:
```bash
docker-compose up -d
```

5. Run database migrations and seeders:
```bash
docker-compose exec backend php artisan migrate --seed
```

6. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api

### Local Development

#### Backend Setup
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

#### Frontend Setup
```bash
cd web
npm install
npm run dev
```

## Default Users

| Email | Password | Role |
|-------|----------|------|
| superadmin@hodesk.local | Admin@12345 | Super Admin |
| operator@hodesk.local | Admin@12345 | HO Operator |
| hoteladmin@hodesk.local | Admin@12345 | Hotel Admin |
| readonly@hodesk.local | Admin@12345 | Read Only |

## API Documentation

### Authentication

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "superadmin@hodesk.local",
  "password": "Admin@12345"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer {token}
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

### Admin Endpoints

All admin endpoints require authentication and appropriate permissions.

| Endpoint | Method | Permission | Description |
|----------|--------|------------|-------------|
| `/api/admin/dashboard/summary` | GET | dashboard.view | Dashboard KPIs |
| `/api/admin/hotels` | GET | hotels.read | List hotels |
| `/api/admin/hotels/{id}` | GET | hotels.read | Get hotel details |
| `/api/admin/hotels` | POST | hotels.create | Create hotel |
| `/api/admin/hotels/{id}` | PUT | hotels.update | Update hotel |
| `/api/admin/hotels/{id}` | DELETE | hotels.delete | Delete hotel |
| `/api/admin/bookings` | GET | bookings.read | List bookings |
| `/api/admin/bookings/{id}` | GET | bookings.read | Get booking details |
| `/api/admin/bookings` | POST | bookings.create | Create booking |
| `/api/admin/bookings/{id}` | PUT | bookings.update | Update booking |
| `/api/admin/bookings/{id}/check-in` | POST | bookings.check_in | Check-in guest |
| `/api/admin/bookings/{id}/check-out` | POST | bookings.check_out | Check-out guest |
| `/api/admin/bookings/{id}/cancel` | POST | bookings.cancel | Cancel booking |
| `/api/admin/customers` | GET | customers.read | List customers |
| `/api/admin/customers/{id}` | GET | customers.read | Get customer details |
| `/api/admin/customers` | POST | customers.create | Create customer |
| `/api/admin/customers/{id}` | PUT | customers.update | Update customer |
| `/api/admin/rooms` | GET | rooms.read | List rooms |
| `/api/admin/rooms/{id}` | GET | rooms.read | Get room details |
| `/api/admin/rooms` | POST | rooms.create | Create room |
| `/api/admin/rooms/{id}` | PUT | rooms.update | Update room |
| `/api/admin/rooms/{id}/status` | PUT | rooms.update_status | Update room status |
| `/api/admin/room-types` | GET | room_types.read | List room types |
| `/api/admin/room-types/{id}` | GET | room_types.read | Get room type details |
| `/api/admin/room-types` | POST | room_types.create | Create room type |
| `/api/admin/room-types/{id}` | PUT | room_types.update | Update room type |
| `/api/admin/services` | GET | services.read | List services |
| `/api/admin/services/{id}` | GET | services.read | Get service details |
| `/api/admin/services` | POST | services.create | Create service |
| `/api/admin/services/{id}` | PUT | services.update | Update service |
| `/api/admin/faqs` | GET | faqs.read | List FAQs |
| `/api/admin/faqs/{id}` | GET | faqs.read | Get FAQ details |
| `/api/admin/faqs` | POST | faqs.create | Create FAQ |
| `/api/admin/faqs/{id}` | PUT | faqs.update | Update FAQ |
| `/api/admin/audit-logs` | GET | audit.read | List audit logs |
| `/api/admin/audit-logs/{id}` | GET | audit.read | Get audit log details |
| `/api/admin/system/settings` | GET | system.manage | List settings |
| `/api/admin/system/settings` | PUT | system.manage | Update settings |

## Permission Matrix

| Permission | Super Admin | HO Operator | Hotel Admin | Read Only |
|------------|:-----------:|:-----------:|:-----------:|:---------:|
| dashboard.view | ✓ | ✓ | ✓ | ✓ |
| hotels.* | ✓ | ✓ | - | read |
| bookings.* | ✓ | ✓ | ✓ | read |
| customers.* | ✓ | ✓ | ✓ | read |
| rooms.* | ✓ | ✓ | ✓ | read |
| room_types.* | ✓ | ✓ | read | read |
| services.* | ✓ | ✓ | read | read |
| faqs.* | ✓ | ✓ | read | read |
| audit.read | ✓ | ✓ | - | - |
| system.manage | ✓ | - | - | - |

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_NAME` | Application name | HO Desk |
| `APP_ENV` | Environment (local/production) | local |
| `APP_KEY` | Application encryption key | - |
| `APP_DEBUG` | Debug mode | true |
| `DB_CONNECTION` | Database driver | pgsql |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_DATABASE` | Database name | hodesk |
| `DB_USERNAME` | Database username | - |
| `DB_PASSWORD` | Database password | - |
| `EBOT_API_URL` | eBot API base URL | - |
| `EBOT_API_KEY` | eBot API key | - |
| `EBOT_API_TIMEOUT` | API timeout (seconds) | 30 |
| `SANCTUM_STATEFUL_DOMAINS` | Allowed frontend domains | localhost:3000 |
| `SESSION_DOMAIN` | Session cookie domain | localhost |

### Docker (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `POSTGRES_DB` | PostgreSQL database name | hodesk |
| `POSTGRES_USER` | PostgreSQL username | hodesk |
| `POSTGRES_PASSWORD` | PostgreSQL password | - |
| `BACKEND_PORT` | Backend exposed port | 8000 |
| `FRONTEND_PORT` | Frontend exposed port | 3000 |

## Development

### Running Tests
```bash
# Backend tests
cd backend
php artisan test

# Frontend tests
cd web
npm run test
```

### Code Style
```bash
# Backend (Laravel Pint)
cd backend
./vendor/bin/pint

# Frontend (ESLint + Prettier)
cd web
npm run lint
npm run format
```

### Database Operations
```bash
# Run migrations
php artisan migrate

# Rollback migrations
php artisan migrate:rollback

# Fresh database with seeds
php artisan migrate:fresh --seed

# Create new migration
php artisan make:migration create_example_table
```

## License

Proprietary - All rights reserved.
