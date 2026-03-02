# Backend Testing Guide

## Testing the Backend API

This guide provides step-by-step instructions for testing all backend endpoints.

## Prerequisites

- Backend running: `npm start` (listening on port 3000)
- MySQL database set up with schema
- Optional: cURL or Postman for API testing
- Optional: Sample data loaded: `mysql -u root -p student_watcher < sample-data.sql`

## Health Check

### Test API Status

```bash
curl http://localhost:3000/api/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "API is running",
  "timestamp": "2026-03-01T10:30:00.000Z",
  "mqtt": {
    "enabled": false,
    "connected": false
  }
}
```

## Lessons Endpoints

### Get All Lessons

```bash
curl http://localhost:3000/api/lessons
```

**Expected:** Returns array of lessons with teacher and room info

### Get Specific Lesson

```bash
curl http://localhost:3000/api/lessons/1
```

**Expected:** Returns single lesson object

## Students Endpoints

### Get All Students

```bash
curl http://localhost:3000/api/students
```

**Expected:** Returns array of students

### Create New Student

```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Test", "last_name": "Student"}'
```

**Expected Response:** 
```json
{
  "id": 11,
  "first_name": "Test",
  "last_name": "Student"
}
```

### Get Specific Student

```bash
curl http://localhost:3000/api/students/1
```

**Expected:** Returns single student object

### Get Students in Lesson

```bash
curl http://localhost:3000/api/lessons/1/students
```

**Expected:** Returns array of students enrolled in that lesson

## Rooms Endpoints

### Get All Rooms

```bash
curl http://localhost:3000/api/rooms
```

**Expected:** Returns array of rooms

### Create New Room

```bash
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Room", "zigbee_id": "ZB_TEST"}'
```

**Expected Response:**
```json
{
  "id": 5,
  "name": "Test Room",
  "zigbee_id": "ZB_TEST"
}
```

### Get Specific Room

```bash
curl http://localhost:3000/api/rooms/1
```

**Expected:** Returns single room object

## Users/Teachers Endpoints

### Get All Users

```bash
curl http://localhost:3000/api/users
```

**Expected:** Returns array of users

### Create New User

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"first_name": "John", "last_name": "Doe"}'
```

**Expected Response:**
```json
{
  "id": 5,
  "first_name": "John",
  "last_name": "Doe"
}
```

### Get Specific User

```bash
curl http://localhost:3000/api/users/1
```

**Expected:** Returns single user object

## Attendance Endpoints

### Get Attendance Records

```bash
curl http://localhost:3000/api/lessons/1/attendance
```

**Expected:** Returns array of attendance records with late/on-time status

### Get Attendance Statistics

```bash
curl http://localhost:3000/api/lessons/1/attendance/stats
```

**Expected Response:**
```json
{
  "total_present": 5,
  "late_count": 1,
  "on_time_count": 4
}
```

### Create Attendance Record

```bash
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1, "lesson_id": 1}'
```

**Expected Response:**
```json
{
  "success": true,
  "id": 15,
  "timestamp": "2026-03-02T10:05:00.000Z",
  "student_lesson_id": 5
}
```

## Error Testing

### Test Missing Required Parameter

```bash
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1}'
```

**Expected Response (400):**
```json
{
  "error": "student_id and lesson_id are required"
}
```

### Test Non-existent Resource

```bash
curl http://localhost:3000/api/lessons/9999
```

**Expected Response (404):**
```json
{
  "error": "Lesson not found"
}
```

### Test Non-existent Endpoint

```bash
curl http://localhost:3000/api/nonexistent
```

**Expected Response (404):**
```json
{
  "error": "Endpoint not found"
}
```

## Integration Testing (Frontend Connection)

### Configure Frontend

In the Angular dashboard:
1. Click Settings (gear icon)
2. Set API URL: `http://localhost:3000/api`
3. Click "Connect API"
4. Load lessons and check attendance

## Automated Testing Script

Create a file `test-api.sh`:

```bash
#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "Testing Student Watcher Backend API"
echo "====================================="
echo ""

# Health Check
echo "1. Testing Health Check..."
curl -s $BASE_URL/health | jq .
echo ""

# Get Lessons
echo "2. Testing Get Lessons..."
curl -s $BASE_URL/lessons | jq 'length'
echo " lessons found"
echo ""

# Get Students
echo "3. Testing Get Students..."
curl -s $BASE_URL/students | jq 'length'
echo " students found"
echo ""

# Get Rooms
echo "4. Testing Get Rooms..."
curl -s $BASE_URL/rooms | jq 'length'
echo " rooms found"
echo ""

# Create Student
echo "5. Testing Create Student..."
RESPONSE=$(curl -s -X POST $BASE_URL/students \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Test", "last_name": "User"}')
echo $RESPONSE | jq .
echo ""

# Create Attendance
echo "6. Testing Create Attendance..."
RESPONSE=$(curl -s -X POST $BASE_URL/attendance \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1, "lesson_id": 1}')
echo $RESPONSE | jq .
echo ""

# Get Attendance Stats
echo "7. Testing Attendance Stats..."
curl -s $BASE_URL/lessons/1/attendance/stats | jq .
echo ""

echo "====================================="
echo "API Testing Complete"
```

Run with:
```bash
chmod +x test-api.sh
./test-api.sh
```

## Performance Testing

### Test Concurrent Requests

Using Apache Bench:
```bash
ab -n 100 -c 10 http://localhost:3000/api/lessons
```

### Test Large Attendance Query

```bash
curl "http://localhost:3000/api/lessons/1/attendance" | wc -l
```

## Database Verification

Verify data directly in MySQL:

```bash
# Connect to database
mysql -u root -p student_watcher

# Check lesson count
SELECT COUNT(*) FROM lessons;

# Check student count
SELECT COUNT(*) FROM students;

# Check attendance records
SELECT COUNT(*) FROM attendance;

# Check attendance stats
SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN timestamp > (SELECT start_date FROM lessons WHERE id = 1) THEN 1 ELSE 0 END) as late
FROM attendance
WHERE student_lesson_id IN (SELECT id FROM student_lessons WHERE lesson_id = 1);

# Exit
exit
```

## Postman Collection

Create a Postman collection for easy testing:

1. Import these endpoints into Postman
2. Set base URL: `http://localhost:3000/api`
3. Run requests in sequence
4. Check responses match expected format

### Endpoints for Postman:
- GET `{{base_url}}/health`
- GET `{{base_url}}/lessons`
- POST `{{base_url}}/students` - Body: `{"first_name": "John", "last_name": "Doe"}`
- GET `{{base_url}}/students`
- POST `{{base_url}}/rooms` - Body: `{"name": "Room 101"}`
- GET `{{base_url}}/rooms`
- POST `{{base_url}}/attendance` - Body: `{"student_id": 1, "lesson_id": 1}`
- GET `{{base_url}}/lessons/1/attendance`
- GET `{{base_url}}/lessons/1/attendance/stats`

## Troubleshooting

### Connection Refused
- Ensure backend is running: `npm start`
- Check port is 3000: Check `.env` file

### Database Errors
- Verify MySQL is running
- Check database exists: `mysql -u root -p -e "USE student_watcher;"`
- Check schema is imported

### Empty Results
- Load sample data: `mysql -u root -p student_watcher < sample-data.sql`
- Verify data: `SELECT * FROM lessons;` in MySQL

### CORS Errors
- Backend already has CORS enabled
- Check frontend is accessing correct URL

## Success Criteria

✅ All endpoints return correct HTTP status codes
✅ Valid JSON responses for all requests
✅ Error messages are clear and descriptive
✅ Attendance records are created successfully
✅ Statistics are calculated correctly
✅ Database records persist after restart
✅ Frontend can connect and display data

## Next Steps

Once all tests pass:
1. Deploy backend to production server
2. Update frontend API URL
3. Add authentication
4. Monitor with logging
5. Set up automated testing


