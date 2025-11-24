# Backend - Scalable Web App with Authentication & Dashboard

## Installation
```bash
npm install
```

## Development
```bash
npm run dev
```

## Production
```bash
npm start
```

## API Endpoints

### User Authentication
- `POST /api/v1/users/register` - Register new user
- `POST /api/v1/users/login` - Login user
- `POST /api/v1/users/logout` - Logout user (Protected)
- `POST /api/v1/users/refresh-token` - Refresh access token

### User Management (Protected)
- `GET /api/v1/users/current-user` - Get current user
- `PATCH /api/v1/users/update-profile` - Update profile
- `PATCH /api/v1/users/avatar` - Update avatar
- `PATCH /api/v1/users/cover-image` - Update cover image
- `PATCH /api/v1/users/change-password` - Change password
- `GET /api/v1/users/channel/:username` - Get channel profile

### Tasks CRUD (Protected)
- `POST /api/v1/tasks` - Create task
- `GET /api/v1/tasks` - Get all tasks
- `GET /api/v1/tasks/:taskId` - Get task by ID
- `PATCH /api/v1/tasks/:taskId` - Update task
- `DELETE /api/v1/tasks/:taskId` - Delete task
- `GET /api/v1/tasks/search?q=query` - Search tasks

## Project Structure

All backend code is organized in `src/` directory with clear separation of concerns:
- Models for database schemas
- Controllers for business logic
- Routes for API endpoints
- Middlewares for authentication and file uploads
- Utils for helper functions
- Config for database and external services