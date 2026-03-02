# Student Watcher Backend API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

Currently, the API does not require authentication. In production, implement token-based authentication (JWT).

## Response Format

All API responses are in JSON format.

### Success Response

```json
{
  "success": true,
  "data": {},
  "timestamp": "2026-03-01T10:30:00.000Z"
}
```

### Error Response

```json
{
  "error": "Error message describing what went wrong"
}
```

## Status Codes

- `200 OK` - Successful GET request
- `201 Created` - Successful POST request (resource created)
- `204 No Content` - Successful DELETE request
- `400 Bad Request` - Invalid request parameters
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Endpoints

### Health Check

#### GET /api/health

Check if the API is running and get connection status.

**Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2026-03-01T10:30:00.000Z",
  "mqtt": {
    "enabled": true,
    "connected": true
  }
}
```

---

### Lessons

#### GET /api/lessons

Get all lessons with teacher and room information.

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 1,
    "room_id": 1,
    "start_date": "2026-03-02T10:00:00.000Z",
    "end_date": "2026-03-02T11:00:00.000Z",
    "room_name": "Room A101",
    "teacher_name": "John Smith"
  }
]
```

#### GET /api/lessons/:lessonId

Get a specific lesson by ID.

**Parameters:**
- `lessonId` (required) - Lesson ID

**Response:**
```json
{
  "id": 1,
  "user_id": 1,
  "room_id": 1,
  "start_date": "2026-03-02T10:00:00.000Z",
  "end_date": "2026-03-02T11:00:00.000Z",
  "room_name": "Room A101",
  "teacher_name": "John Smith"
}
```

---

### Attendance

#### GET /api/lessons/:lessonId/attendance

Get all attendance records for a specific lesson.

**Parameters:**
- `lessonId` (required) - Lesson ID

**Response:**
```json
[
  {
    "id": 1,
    "student_id": 1,
    "first_name": "Alice",
    "last_name": "Anderson",
    "timestamp": "2026-03-02T09:55:00.000Z",
    "is_late": false
  },
  {
    "id": 2,
    "student_id": 2,
    "first_name": "Bob",
    "last_name": "Baker",
    "timestamp": "2026-03-02T10:15:00.000Z",
    "is_late": true
  }
]
```

#### GET /api/lessons/:lessonId/attendance/stats

Get attendance statistics for a lesson.

**Parameters:**
- `lessonId` (required) - Lesson ID

**Response:**
```json
{
  "total_present": 5,
  "late_count": 1,
  "on_time_count": 4
}
```

#### POST /api/attendance

Create a new attendance record. This endpoint automatically publishes an MQTT event if the broker is configured.

**Request Body:**
```json
{
  "student_id": 1,
  "lesson_id": 1
}
```

**Parameters:**
- `student_id` (required) - Student ID
- `lesson_id` (required) - Lesson ID

**Response (201 Created):**
```json
{
  "success": true,
  "id": 15,
  "timestamp": "2026-03-02T10:05:00.000Z",
  "student_lesson_id": 5
}
```

---

### Students

#### GET /api/students

Get all students.

**Query Parameters:**
- `limit` (optional) - Number of results per page
- `page` (optional) - Page number

**Response:**
```json
[
  {
    "id": 1,
    "first_name": "Alice",
    "last_name": "Anderson"
  },
  {
    "id": 2,
    "first_name": "Bob",
    "last_name": "Baker"
  }
]
```

#### GET /api/students/:studentId

Get a specific student by ID.

**Parameters:**
- `studentId` (required) - Student ID

**Response:**
```json
{
  "id": 1,
  "first_name": "Alice",
  "last_name": "Anderson"
}
```

#### POST /api/students

Create a new student.

**Request Body:**
```json
{
  "first_name": "Alice",
  "last_name": "Anderson"
}
```

**Parameters:**
- `first_name` (required) - Student's first name
- `last_name` (required) - Student's last name

**Response (201 Created):**
```json
{
  "id": 11,
  "first_name": "Alice",
  "last_name": "Anderson"
}
```

#### GET /api/lessons/:lessonId/students

Get all students enrolled in a specific lesson.

**Parameters:**
- `lessonId` (required) - Lesson ID

**Response:**
```json
[
  {
    "id": 1,
    "first_name": "Alice",
    "last_name": "Anderson"
  },
  {
    "id": 2,
    "first_name": "Bob",
    "last_name": "Baker"
  }
]
```

---

### Rooms

#### GET /api/rooms

Get all rooms.

**Response:**
```json
[
  {
    "id": 1,
    "name": "Room A101",
    "zigbee_id": "ZB_A101"
  }
]
```

#### GET /api/rooms/:roomId

Get a specific room by ID.

**Parameters:**
- `roomId` (required) - Room ID

**Response:**
```json
{
  "id": 1,
  "name": "Room A101",
  "zigbee_id": "ZB_A101"
}
```

#### POST /api/rooms

Create a new room.

**Request Body:**
```json
{
  "name": "Room E505",
  "zigbee_id": "ZB_E505"
}
```

**Parameters:**
- `name` (required) - Room name
- `zigbee_id` (optional) - Zigbee device ID

**Response (201 Created):**
```json
{
  "id": 5,
  "name": "Room E505",
  "zigbee_id": "ZB_E505"
}
```

---

### Users (Teachers)

#### GET /api/users

Get all users (teachers).

**Response:**
```json
[
  {
    "id": 1,
    "first_name": "John",
    "last_name": "Smith"
  }
]
```

#### GET /api/users/:userId

Get a specific user by ID.

**Parameters:**
- `userId` (required) - User ID

**Response:**
```json
{
  "id": 1,
  "first_name": "John",
  "last_name": "Smith"
}
```

#### POST /api/users

Create a new user (teacher).

**Request Body:**
```json
{
  "first_name": "Peter",
  "last_name": "Parker"
}
```

**Parameters:**
- `first_name` (required) - User's first name
- `last_name` (required) - User's last name

**Response (201 Created):**
```json
{
  "id": 5,
  "first_name": "Peter",
  "last_name": "Parker"
}
```

---

## Error Examples

### Missing Required Parameter

**Request:**
```bash
POST /api/attendance
Content-Type: application/json

{
  "student_id": 1
}
```

**Response (400 Bad Request):**
```json
{
  "error": "student_id and lesson_id are required"
}
```

### Resource Not Found

**Request:**
```bash
GET /api/lessons/9999
```

**Response (404 Not Found):**
```json
{
  "error": "Lesson not found"
}
```

---

## MQTT Events

When an attendance record is created, an MQTT event is published (if MQTT is configured):

**Topic:** `student-watcher/attendance`

**Payload:**
```json
{
  "student_id": "1",
  "lesson_id": "1",
  "timestamp": "2026-03-02T10:05:00.000Z"
}
```

---

## Rate Limiting

Currently not implemented. Add rate limiting middleware for production:

```bash
npm install express-rate-limit
```

---

## Pagination (Future Enhancement)

Pagination support can be added:

```
GET /api/students?page=1&limit=10
```

---

## Sorting (Future Enhancement)

Sorting support:

```
GET /api/students?sort=last_name&order=asc
```

---

## Filtering (Future Enhancement)

Advanced filtering:

```
GET /api/lessons?startDate=2026-03-01&endDate=2026-03-31
```

---

## Versioning

API version: `1.0.0`

Future versions will maintain backward compatibility with v1 endpoints under `/api/v1/` prefix.

---

## Support

For API issues:

1. Check the health endpoint: `GET /api/health`
2. Verify request body is valid JSON
3. Check database connection
4. Review server logs for detailed error messages


