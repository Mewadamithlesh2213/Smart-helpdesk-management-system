# Smart Helpdesk & Ticket Management System

![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![SQL Server](https://img.shields.io/badge/SQL%20Server-2022-CC2927)
![Docker](https://img.shields.io/badge/Docker-Enabled-2496ED?logo=docker)
![Architecture](https://img.shields.io/badge/Architecture-Three%20Tier-blue)
![Status](https://img.shields.io/badge/Status-Containerized-success)

## Project Overview

Smart Helpdesk & Ticket Management System is a full-stack
web application designed to streamline IT support operations.

It allows users to raise support tickets, administrators to
manage users and assign tickets, and support agents to track
and resolve assigned issues through role-based dashboards.

The application follows a three-tier layered architecture
and uses Docker Compose to manage its frontend, backend,
and database services.

## Technology Stack

### Backend

- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- ASP.NET Core Identity
- JWT Authentication
- SQL Server
- LINQ

### Frontend

- React.js
- Vite
- Axios
- React Router
- Bootstrap 5

### DevOps and Containerization

- Docker
- Docker Compose
- Docker Hub
- Nginx
- Multi-stage Docker builds
- Docker networking
- Persistent Docker volumes
- Environment-based configuration

### Development Tools

- Visual Studio
- Visual Studio Code
- Swagger
- Git and GitHub
- SQL Server Management Studio

## Key Features

- User registration and login
- JWT-based authentication
- Role-based authorization
- Role-based dashboards
- Ticket creation and management
- Ticket assignment to support agents
- Ticket priority and status management
- Searching, filtering and pagination
- Ticket comments and history timeline
- Admin user and role management
- Account activation and deactivation
- Category management API
- Global exception handling
- Containerized application environment
- Persistent database storage

## User Roles

| Role | Responsibilities |
|------|------------------|
| Admin | Manage users, roles, categories and ticket assignments |
| Support Agent | Manage assigned tickets and update ticket status |
| User | Create tickets, track progress and add comments |

## Application Architecture

The application follows Three-Tier Architecture with
Repository and Unit of Work design patterns.

```mermaid
flowchart TD
    A[React Frontend] --> B[ASP.NET Core Web API]
    B --> C[Business Logic Layer]
    C --> D[Data Access Layer]
    D --> E[Entity Framework Core]
    E --> F[(SQL Server)]
```

### Architecture Responsibilities

| Layer | Responsibility |
|-------|----------------|
| API | HTTP requests, controllers and API responses |
| BLL | Business rules, validation and services |
| DAL | Database access, repositories and persistence |
| Frontend | User interface and API integration |

## Docker Architecture

```mermaid
flowchart TD
    U[User Browser] -->|Port 3000| F[React and Nginx]
    F -->|REST API| B[ASP.NET Core API]
    B -->|Port 1433| S[(SQL Server 2022)]
    S --> V[(Persistent Docker Volume)]
    C[Docker Compose] -.-> F
    C -.-> B
    C -.-> S
    E[Environment Variables] -.-> B
    E -.-> S
```

All application containers communicate through a shared
Docker bridge network.

### Docker Services

| Service | Container | Host Port |
|---------|-----------|-----------|
| Frontend | helpdesk-client | 3000 |
| Backend | helpdesk-api | 8080 |
| Database | helpdesk-sql | 14330 |

### Docker Resources

| Resource | Name |
|----------|------|
| Network | helpdesk-network |
| Database volume | helpdesk-sql-data |
| Compose configuration | compose.yaml |
| Environment configuration | .env |

## Project Structure

```text
HelpdeskManagementSystem/
|-- Helpdesk.API/
|-- Helpdesk.BLL/
|-- Helpdesk.DAL/
|-- helpdesk-client/
|   |-- src/
|   |-- Dockerfile
|   |-- .dockerignore
|   |-- nginx.conf
|   |-- package.json
|-- HelpdeskManagementSystem.slnx
|-- Dockerfile
|-- .dockerignore
|-- compose.yaml
|-- .env.example
|-- .gitignore
`-- README.md
```

## Getting Started with Docker

### Prerequisites

- Docker Desktop with Docker Compose
- Git
- .NET 10 SDK
- Entity Framework Core CLI 10.x
- Windows PowerShell for the commands below

The .NET SDK and EF Core CLI are required for initializing
the database on a fresh installation.

### 1. Clone the Repository

```powershell
git clone https://github.com/Mewadamithlesh2213/Smart-helpdesk-management-system.git
cd Smart-helpdesk-management-system
```

### 2. Create Environment Configuration

```powershell
Copy-Item .env.example .env
```

Generate a secure Base64-encoded JWT signing key:

```powershell
$keyBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($keyBytes)
$rng.Dispose()
[Convert]::ToBase64String($keyBytes)
```

Configure the root `.env` file using your own credentials.

```env
MSSQL_SA_PASSWORD='YOUR_STRONG_SQL_PASSWORD'
JWT_KEY='YOUR_BASE64_JWT_KEY'
ADMIN_EMAIL='admin@example.com'
ADMIN_PASSWORD='YOUR_STRONG_ADMIN_PASSWORD'
DB_CONNECTION_STRING='Server=helpdesk-sql,1433;Database=HelpdeskManagementDB;User Id=sa;Password=YOUR_STRONG_SQL_PASSWORD;Encrypt=True;TrustServerCertificate=True;'
```

Replace all placeholders before starting the application.
The SQL password must match the password in the database
connection string and satisfy SQL Server password requirements.

The `.env` file contains sensitive configuration and must
never be committed to version control.

### 3. Create External Docker Resources

For a fresh installation, create the required network and
persistent database volume:

```powershell
docker network create helpdesk-network
docker volume create helpdesk-sql-data
```

Skip creation if these resources already exist.

### 4. Start SQL Server

```powershell
docker compose up -d sqlserver
docker compose ps
```

Wait until the SQL Server container becomes healthy.

### 5. Initialize the Database

Install the EF Core CLI if it is not already available:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.0
```

Set the database connection string for the host machine.

```powershell
$securePassword = Read-Host "Enter SQL Server password" -AsSecureString
$sqlPassword = [System.Net.NetworkCredential]::new("", $securePassword).Password

$connectionBuilder = New-Object System.Data.SqlClient.SqlConnectionStringBuilder
$connectionBuilder["Data Source"] = "127.0.0.1,14330"
$connectionBuilder["Initial Catalog"] = "HelpdeskManagementDB"
$connectionBuilder["User ID"] = "sa"
$connectionBuilder["Password"] = $sqlPassword
$connectionBuilder["Encrypt"] = $true
$connectionBuilder["TrustServerCertificate"] = $true

$env:ConnectionStrings__DefaultConnection = $connectionBuilder.ConnectionString

$secureJwtKey = Read-Host "Enter Base64 JWT key from .env" -AsSecureString
$env:JwtSettings__Key = [System.Net.NetworkCredential]::new("", $secureJwtKey).Password

$env:ASPNETCORE_ENVIRONMENT = "Production"
$env:DOTNET_ENVIRONMENT = "Production"
```

Apply the existing database migrations:

```powershell
dotnet ef database update --project .\Helpdesk.DAL\Helpdesk.DAL.csproj --startup-project .\Helpdesk.API\Helpdesk.API.csproj
```

After the migration succeeds, clear the temporary variables:

```powershell
Remove-Item Env:ConnectionStrings__DefaultConnection
Remove-Item Env:JwtSettings__Key
Remove-Item Env:ASPNETCORE_ENVIRONMENT
Remove-Item Env:DOTNET_ENVIRONMENT
Remove-Variable sqlPassword, securePassword, secureJwtKey, connectionBuilder
```

The database initialization step is required for a fresh
database. Existing initialized databases can reuse their
persistent Docker volume.

### 6. Build and Start the Application

```powershell
docker compose up -d --build
```

### 7. Verify Running Services

```powershell
docker compose ps
```

SQL Server should report a healthy status, while the backend
and frontend containers should be running.

### 8. Access the Application

| Service | URL |
|---------|-----|
| React Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/swagger/index.html |
| SQL Server | 127.0.0.1,14330 |

For a fresh database, use the admin credentials configured
in `.env` to sign in after development admin seeding.

## Docker Hub Images

The application images are published to Docker Hub.

| Image | Repository |
|-------|------------|
| Backend | [helpdesk-api](https://hub.docker.com/r/mithleshmewada2213/helpdesk-api) |
| Frontend | [helpdesk-client](https://hub.docker.com/r/mithleshmewada2213/helpdesk-client) |

### Pull Published Images

```powershell
docker pull mithleshmewada2213/helpdesk-api:v1
docker pull mithleshmewada2213/helpdesk-client:v1
```

To use the published images with the current Compose
configuration, assign the expected local image tags:

```powershell
docker tag mithleshmewada2213/helpdesk-api:v1 helpdesk-api:v1
docker tag mithleshmewada2213/helpdesk-client:v1 helpdesk-client:v1
```

After completing the network, environment and database
initialization steps, start the published images:

```powershell
docker compose up -d --no-build --pull never
```

## Useful Docker Commands

| Command | Description |
|---------|-------------|
| docker compose up -d | Start the application |
| docker compose up -d --build | Rebuild and start services |
| docker compose ps | View running services |
| docker compose stop | Stop services |
| docker compose start | Start stopped services |
| docker compose restart | Restart services |
| docker compose down | Remove Compose containers |
| docker compose logs backend | View backend logs |
| docker compose logs -f backend | Follow backend logs |
| docker images | List Docker images |
| docker volume ls | List Docker volumes |
| docker network ls | List Docker networks |
| docker compose config --quiet | Validate Compose configuration |

The external database volume preserves data when Compose
containers are removed and recreated.

Do not manually delete the database volume unless you
intend to permanently remove its stored data.

## Running Without Docker

### Backend Setup

Requirements:

- .NET 10 SDK
- SQL Server
- Entity Framework Core CLI

Configure the SQL Server connection string, JWT signing
key and development admin credentials using .NET User Secrets.

Apply the existing EF Core migrations.

```powershell
dotnet ef database update --project .\Helpdesk.DAL\Helpdesk.DAL.csproj --startup-project .\Helpdesk.API\Helpdesk.API.csproj
```

Run the backend:

```powershell
dotnet run --project Helpdesk.API
```

### Frontend Setup

```powershell
cd helpdesk-client
npm ci
```

Create a `.env` file inside `helpdesk-client`:

```env
VITE_API_BASE_URL=https://localhost:7121/api
VITE_DASHBOARD_ENDPOINT=/dashboard
```

Start the frontend:

```powershell
npm run dev
```

Frontend: http://localhost:5173

Swagger: https://localhost:7121/swagger/index.html

## Security

- JWT token validation
- Role-based access control
- ASP.NET Core Identity password hashing
- Account lockout
- Security stamp validation
- Active user validation
- Environment-based secret configuration
- Git-ignored sensitive environment files
- Non-root backend container execution
- Localhost-bound Docker service ports

The current Docker Compose configuration is intended for
local development and testing.

Production deployment requires production-grade secret
management, HTTPS, appropriate database licensing,
restricted database access and production configuration.

## Testing and Verification

- Backend Release Build: Passed
- Frontend Production Build: Passed
- Authentication and authorization testing: Passed
- Ticket creation and retrieval testing: Passed
- Docker backend connectivity: Verified
- Docker frontend connectivity: Verified
- SQL Server container health check: Verified
- Docker Compose integration: Verified
- Database persistence after container recreation: Verified
- Docker Hub image publishing: Completed

Containerized testing was performed through functional
checks and a final application smoke test. A comprehensive
automated test suite is planned.

## Project Status

| Milestone | Status |
|-----------|--------|
| Backend Development | Completed |
| Core Frontend Development | Completed |
| Authentication and Authorization | Completed |
| Database Integration | Completed |
| Production Builds | Completed |
| Docker Containerization | Completed |
| Docker Compose | Completed |
| Docker Hub Publishing | Completed |
| Cloud Deployment | Planned |
| Microsoft Azure | Planned |
| CI/CD Pipeline | Planned |

## Future Improvements

- Complete category management frontend
- Improve comment and history author display
- Email notifications
- Automated unit and integration testing
- Public cloud deployment
- Microsoft Azure integration
- GitHub Actions CI/CD pipeline
- Application monitoring and logging

## Author

**Mithlesh Mewada**

Aspiring .NET Full Stack Developer

- GitHub: https://github.com/Mewadamithlesh2213
- Docker Hub: https://hub.docker.com/u/mithleshmewada2213

---

Built using ASP.NET Core, React, SQL Server and Docker.
