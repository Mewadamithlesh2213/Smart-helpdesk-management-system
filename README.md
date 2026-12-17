
# Smart Helpdesk & Ticket Management System

A full-stack helpdesk application designed to manage support
requests, assign tickets to support agents, and track issue
resolution through role-based dashboards.

## Tech Stack

### Backend
- C#
- .NET 10
- ASP.NET Core Web API
- Entity Framework Core
- ASP.NET Core Identity
- JWT Authentication
- SQL Server

### Frontend
- React.js
- Vite
- Axios
- React Router
- Bootstrap 5

### Development Tools
- Visual Studio
- Visual Studio Code
- Swagger
- Git & GitHub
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

## User Roles

| Role | Responsibilities |
|------|------------------|
| Admin | Manage users, roles and ticket assignments |
| Support Agent | Manage assigned tickets and update status |
| User | Create tickets, track progress and add comments |

## Project Architecture

The application follows Three-Tier Architecture with
Repository and Unit of Work patterns.

```text
React Frontend
      |
ASP.NET Core Web API
      |
Business Logic Layer (BLL)
      |
Data Access Layer (DAL)
      |
SQL Server Database
```

## Project Structure

```text
HelpdeskManagementSystem/
├── Helpdesk.API/
├── Helpdesk.BLL/
├── Helpdesk.DAL/
├── helpdesk-client/
├── HelpdeskManagementSystem.slnx
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- .NET 10 SDK
- Node.js and npm
- SQL Server
- Git

### Backend Setup

Configure the SQL Server connection string in
Helpdesk.API/appsettings.json or using user secrets.

Configure the JWT signing key and development admin
credentials using .NET User Secrets.

Apply Entity Framework Core migrations to initialize
the database.

Run the backend:

```bash
dotnet run --project Helpdesk.API
```

### Frontend Setup

```bash
cd helpdesk-client
npm install
```

Create a .env file inside helpdesk-client:

```env
VITE_API_BASE_URL=https://localhost:7121/api
VITE_DASHBOARD_ENDPOINT=/dashboard
```

Start the frontend:

```bash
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

## Project Status

- Backend implementation completed
- Core frontend functionality implemented
- Backend Release Build passed
- Frontend Production Build passed
- Docker containerization planned
- Cloud deployment planned

## Future Improvements

- Complete category management frontend
- Improve comment and history author display
- Email notifications
- Automated testing
- CI/CD pipeline

## Author

Mithlesh Mewada

Aspiring .NET Full Stack Developer

GitHub: https://github.com/Mewadamithlesh2213
