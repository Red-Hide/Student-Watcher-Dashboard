# Student Watcher Dashboard - Backend

A Node.js/Express backend for the Student Attendance Tracking System. This backend provides REST API endpoints for managing lessons, students, attendance records, and integrates with MQTT for real-time attendance updates.

## Features

- **RESTful API** - Complete REST API for all attendance management operations
- **Real-time Updates** - MQTT integration for real-time attendance event streaming
- **Database Management** - MySQL database with optimized queries and indexes
- **Error Handling** - Comprehensive error handling and validation
- **CORS Support** - Cross-origin requests enabled for frontend integration
- **Connection Pooling** - Efficient database connection management

## Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- MQTT Broker (optional, for real-time features)

## Installation

1. Install dependencies:

```bash
cd backend
npm install
```

2. Set up environment variables by copying `.env.example` to `.env`:

```bash
cp .env.example .env
```

3. Update `.env` with your database and MQTT credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_watcher
MQTT_BROKER_URL=mqtt://localhost:1883
PORT=3000
```

4. Create the database schema:

```bash
mysql -u root -p < database-schema.sql
```

## Running the Server

Start the server:

```bash
npm start
# or for development with auto-reload
npm run dev
```

The API will be available at `http://localhost:3000/api`

## API Endpoints

### Health Check

- `GET /api/health` - Check API status and connections

### Lessons

- `GET /api/lessons` - Get all lessons with teacher and room information
- `GET /api/lessons/:lessonId` - Get a specific lesson
- `GET /api/lessons/:lessonId/students` - Get students enrolled in a lesson
- `GET /api/lessons/:lessonId/attendance` - Get attendance records for a lesson
- `GET /api/lessons/:lessonId/attendance/stats` - Get attendance statistics for a lesson

### Students

- `GET /api/students` - Get all students
- `GET /api/students/:studentId` - Get a specific student
- `POST /api/students` - Create a new student
- `POST /api/attendance` - Create an attendance record

### Rooms

- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/:roomId` - Get a specific room
- `POST /api/rooms` - Create a new room

### Users (Teachers)

- `GET /api/users` - Get all users (teachers)
- `GET /api/users/:userId` - Get a specific user
- `POST /api/users` - Create a new user (teacher)

## Request Examples

### Create Attendance Record

```bash
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -d '{
    "student_id": 1,
    "lesson_id": 1
  }'
```

### Create Student

```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe"
  }'
```

### Get Lessons

```bash
curl http://localhost:3000/api/lessons
```

## Database Schema

The database consists of the following tables:

- **users** - Teacher information
- **rooms** - Classroom information
- **lessons** - Scheduled lessons
- **students** - Student information
- **student_lessons** - Many-to-many relationship between students and lessons
- **attendance** - Attendance records with timestamps

See `database-schema.sql` for the complete schema definition.

## MQTT Integration

The backend automatically publishes attendance events to MQTT when configured:

```javascript
// Topic: student-watcher/attendance
// Payload:
{
  "student_id": "1",
  "lesson_id": "1",
  "timestamp": "2026-03-01T10:30:00.000Z"
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |
| NODE_ENV | Environment (development/production) | development |
| DB_HOST | MySQL host | localhost |
| DB_USER | MySQL username | root |
| DB_PASSWORD | MySQL password | (empty) |
| DB_NAME | MySQL database name | student_watcher |
| MQTT_BROKER_URL | MQTT broker URL (optional) | (empty) |

## Error Handling

The API returns appropriate HTTP status codes:

- `200 OK` - Successful GET request
- `201 Created` - Successful POST request
- `400 Bad Request` - Invalid request data
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

All error responses include an error message:

```json
{
  "error": "Description of the error"
}
```

## Development Scripts

Add these to your `package.json` for development:

```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  }
}
```

Install nodemon for auto-reload during development:

```bash
npm install --save-dev nodemon
```

## Troubleshooting

### Database Connection Error

Ensure MySQL is running and credentials in `.env` are correct:

```bash
mysql -u root -p -h localhost
```

### MQTT Connection Issues

If MQTT broker is not available, the API will still work but without real-time updates. Check the health endpoint:

```bash
curl http://localhost:3000/api/health
```

### Port Already in Use

Change the PORT in `.env`:

```env
PORT=3001
```

## Security Considerations

For production deployment:

1. Add authentication/authorization middleware
2. Implement input validation and sanitization
3. Use environment variables for all secrets
4. Enable HTTPS/SSL
5. Implement rate limiting
6. Add request logging and monitoring
7. Use database user with limited privileges

## Future Enhancements

- [ ] Authentication and authorization
- [ ] Role-based access control (RBAC)
- [ ] API documentation with Swagger/OpenAPI
- [ ] Request validation middleware
- [ ] Advanced filtering and pagination
- [ ] Data export functionality (CSV, PDF)
- [ ] Attendance alerts and notifications
- [ ] Student analytics and reports

## Support

For issues and questions, please check:

1. Backend logs: `npm start`
2. Database connection: Verify MySQL is running
3. MQTT connection: Check MQTT broker status
4. API health: `curl http://localhost:3000/api/health`

## License

ISC

