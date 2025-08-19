# Trading Halt Portal

A web application for managing trading halt requests with real-time notifications.

## Architecture

### Backend (Spring Boot)

- **Framework**: Spring Boot 3.2.0 with Java 17
- **Database**: H2 (development) / PostgreSQL (production)
- **Security**: JWT-based authentication
- **Real-time**: Server-Sent Events (SSE) for notifications

### Frontend (React)

- **Framework**: React 18
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Real-time**: EventSource for SSE

## Features

1. **User Authentication**

   - User registration and login
   - JWT-based session management
   - Protected routes

2. **Trading Halt Requests**

   - Create requests for single or multiple stocks
   - View historical requests with status tracking
   - Cancel pending requests
   - Status progression: SENT → SCHEDULED → EXECUTED → RELEASED

3. **Real-time Notifications**

   - Server-sent events for status updates
   - Live notification panel
   - Automatic status progression simulation

4. **Request Status Tracking**
   - SENT: Initial request submitted
   - CANCELLED: Request cancelled by user
   - SCHEDULED: Request scheduled for execution
   - EXECUTED: Trading halt executed
   - RELEASED: Trading halt released

## Quick Start

### Prerequisites

- Java 17+
- Node.js 16+
- Maven 3.6+

### Development Setup

1. **Start Backend**:

   ```bash
   cd backend
   mvn spring-boot:run
   ```

   - Backend runs on http://localhost:8080
   - H2 console: http://localhost:8080/h2-console (JDBC URL: jdbc:h2:mem:testdb)

2. **Start Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```
   - Frontend runs on http://localhost:3000
   - Proxies API requests to backend

### Test Users

The application starts without default users. Register a new account through the UI.

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Trading Halt Requests

- `POST /api/halt-requests` - Create new request
- `GET /api/halt-requests` - Get user's requests
- `PUT /api/halt-requests/{id}/cancel` - Cancel request
- `PUT /api/halt-requests/{id}/status` - Update request status

### Notifications

- `GET /api/notifications/stream` - SSE stream for real-time notifications

## Configuration

### Development (H2 Database)

Uses in-memory H2 database with default profile `dev`.

### Production (PostgreSQL)

Set environment variables:

```bash
export SPRING_PROFILES_ACTIVE=prod
export DB_USERNAME=your_username
export DB_PASSWORD=your_password
```

Update `application.yml` with your PostgreSQL connection details.

## Simulation

The application includes automatic status progression simulation:

- Request created → 5 seconds → SCHEDULED
- SCHEDULED → 10 seconds → EXECUTED
- EXECUTED → 30 seconds → RELEASED

This simulates a real trading halt workflow for demonstration purposes.

## Security Features

- JWT token authentication
- CORS configuration for frontend integration
- Password encryption with BCrypt
- Protected API endpoints
- SQL injection prevention with JPA

## Future Enhancements

- Role-based access control (Admin/User roles)
- Email notifications
- Request approval workflow
- Integration with real market data
- Audit logging
- Request scheduling for specific times

## Trouble shooting

1. Backend Server cannot start due to port 8080 is already in use.
   The backend server cannot start because another process is already using port 8080. You need to:
   ```
   # Stop the existing process on port 8080:
   netstat -ano | findstr :8080
   taskkill /PID <process_id> /F
   ```
2. Connect to dev local database using H2 Console (easiest for dev environment):
   You can ccess the H2 console at:
   http://localhost:8080/h2-console

Connection details:

- JDBC URL: jdbc:h2:mem:testdb
- Username: sa
- Password: password

### Added broadcast notification functionality!

New endpoints:

1. Custom broadcast message:
   POST /api/notifications/broadcast
   Content-Type: application/json
   Authorization: Bearer <your-jwt-token>

{"message": "Your custom message here"} 2. Sample broadcast (easy testing):
POST /api/notifications/broadcast-sample
Authorization: Bearer <your-jwt-token>

How to test:

1. Login to get JWT token (from browser dev tools or login response)
2. Use curl or Postman:
   curl -X POST http://localhost:8080/api/notifications/broadcast-sample \
   -H "Authorization: Bearer YOUR_JWT_TOKEN"
3. Or with custom message:
   curl -X POST http://localhost:8080/api/notifications/broadcast \
   -H "Content-Type: application/json" \
   -H "Authorization: Bearer YOUR_JWT_TOKEN" \
   -d '{"message": "Emergency: All trading suspended!"}'

All logged-in users will receive the notification in real-time via their SSE
connection!

Automated log out users when token expires or session is invalid.
Features implemented:

1. Axios Response Interceptor - Automatically logs out users
   when receiving 401/403 errors from any API call
2. SSE Connection Monitoring - Monitors the SSE connection and
   logs out if it fails due to authentication
3. Session Restoration - On app startup, restores user session  
   from localStorage
4. User Notification - Shows alert message when automatically  
   logged out: "Your session has expired. Please log in again."
5. Comprehensive Logging - Console logs for debugging
   authentication issues

How it works:

- Token expiration: Any API request returning 401/403 →
  automatic logout + alert
- Invalid stored token: SSE connection failure → automatic
  logout + alert
- Manual logout: No alert shown
- Session restoration: User data restored from localStorage on  
  app reload

User experience:

- Users are automatically redirected to login page when token  
  becomes invalid
- Clear notification explains why they were logged out
- Seamless re-login experience

The app now handles token expiration gracefully and prompts
users to log in again when needed!

CURL command to test SSE

curl -X POST http://localhost:8080/api/notifications/broadcast-sample -H "Authorization: Bearer token"

http://localhost:3000/api/notifications/stream?token=eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJkdGlhbiIsImlhdCI6MTc1NTU3NTI2MSwiZXhwIjoxNzU1NjYxNjYxfQ.B9Y3YWjlrPL7D4SgSJTxzsmuBZ2Lou7_E5QJz0iNqJrTyQ0ft21XJZY3gF4m3SH3jU2zHvQt4dAkOZlqgYj75Q
