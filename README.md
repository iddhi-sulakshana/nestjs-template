# NestJS Template

A production-grade NestJS template with TypeORM, Passport JWT authentication, Redis session management, and modern development tooling.

## Tech Stack

- **Runtime**: [Bun](https://bun.sh/)
- **Framework**: [NestJS 11](https://nestjs.com/)
- **ORM**: [TypeORM](https://typeorm.io/) with PostgreSQL
- **Authentication**: Passport JWT with refresh token rotation
- **Validation**: class-validator + class-transformer
- **Documentation**: Swagger (OpenAPI) via @nestjs/swagger
- **Rate Limiting**: @nestjs/throttler
- **Health Checks**: @nestjs/terminus
- **Caching/Sessions**: Redis (ioredis)
- **Testing**: Vitest + @nestjs/testing
- **Linting**: ESLint v9 (flat config) + Prettier
- **Git Hooks**: Lefthook + lint-staged + Commitlint
- **Releases**: semantic-release (conventional commits)

## Project Structure

```
src/
├── main.ts                          # Application bootstrap
├── app.module.ts                    # Root module
├── config/                          # Configuration modules
│   ├── app.config.ts                # App settings (port, prefix, etc.)
│   ├── database.config.ts           # PostgreSQL connection
│   ├── jwt.config.ts                # JWT secrets and expiry
│   ├── redis.config.ts              # Redis connection
│   ├── throttler.config.ts          # Rate limiting settings
│   ├── swagger.config.ts            # Swagger documentation setup
│   ├── typeorm.config.ts            # TypeORM CLI data source
│   └── env.validation.ts            # Joi environment validation schema
├── common/                          # Shared infrastructure
│   ├── decorators/                  # @CurrentUser, @Public, @Roles
│   ├── filters/                     # Global exception filter
│   ├── guards/                      # JWT auth guard, roles guard
│   ├── interceptors/                # Response formatting, logging
│   └── interfaces/                  # Shared TypeScript interfaces
├── database/
│   ├── entities/                    # TypeORM entities
│   ├── enums/                       # UserType, UserStatus, Gender
│   ├── migrations/                  # TypeORM migrations
│   └── seeds/                       # Database seeding
├── modules/
│   ├── auth/                        # Authentication (signin, signup, refresh, validate)
│   │   ├── dto/                     # Request validation DTOs
│   │   └── strategies/              # Passport JWT strategies
│   ├── users/                       # User management
│   └── health/                      # Health checks (DB, Redis, memory)
├── redis/                           # Redis module (global)
└── templates/                       # Email templates (EJS)
```

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/) >= 1.0
- [PostgreSQL](https://www.postgresql.org/) >= 17
- [Redis](https://redis.io/) >= 7
- [Docker](https://www.docker.com/) (optional)

### Local Development

```bash
# Clone the repository
git clone <repository-url>
cd nestjs-template

# Install dependencies
bun install

# Copy environment variables
cp .env.example .env

# Start development server (with watch mode)
bun run start:dev
```

### Docker Development

```bash
# Start all services (backend + PostgreSQL + Redis)
docker compose up -d

# View logs
docker compose logs -f backend
```

### Database

```bash
# Generate a migration from entity changes
bun run migration:generate src/database/migrations/MigrationName

# Run pending migrations
bun run migration:run

# Revert last migration
bun run migration:revert

# Seed the database
bun run seed
```

## Available Scripts

| Script               | Description                          |
| -------------------- | ------------------------------------ |
| `bun run start:dev`  | Start development server (watch)     |
| `bun run start:debug`| Start with debugger attached         |
| `bun run build`      | Build for production                 |
| `bun run start:prod` | Run production build                 |
| `bun run lint`       | Lint and auto-fix                    |
| `bun run format`     | Format code with Prettier            |
| `bun run type-check` | TypeScript type checking             |
| `bun run test`       | Run unit tests                       |
| `bun run test:watch` | Run tests in watch mode              |
| `bun run test:cov`   | Run tests with coverage              |
| `bun run test:e2e`   | Run end-to-end tests                 |
| `bun run seed`       | Seed the database                    |

## API Documentation

When running in development or staging, Swagger UI is available at:

- **Swagger UI**: http://localhost:3000/swagger

## Authentication

The template includes a complete JWT authentication system:

1. **Sign up** (`POST /api/v1/auth/signup/email`) - Register with email/password
2. **Sign in** (`POST /api/v1/auth/signin/email`) - Authenticate and receive token pair
3. **Refresh** (`POST /api/v1/auth/token/refresh`) - Rotate access/refresh tokens
4. **Validate** (`GET /api/v1/auth/validate`) - Verify current user (protected)

Tokens are returned via custom headers: `x-access-token` and `x-refresh-token`.

## Commit Convention

This project uses [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add user profile endpoint
fix: resolve token expiration issue
docs: update API documentation
chore: update dependencies
```

## License

[MIT](LICENSE)
