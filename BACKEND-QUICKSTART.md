# Quick Start Guide - Student Watcher Backend

## 5-Minute Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup Database

Create a new MySQL database and run the schema:

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE student_watcher;"

# Import schema
mysql -u root -p student_watcher < database-schema.sql

# (Optional) Import sample data
mysql -u root -p student_watcher < sample-data.sql
```

### 3. Configure Environment

Copy the example configuration:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here
DB_NAME=student_watcher
PORT=3000
```

### 4. Start the Server

```bash
npm start
```

You should see:
```
Server running on port 3000
API available at http://localhost:3000/api
Health check: http://localhost:3000/api/health
```

### 5. Test the API

```bash
# Health check
curl http://localhost:3000/api/health

# Get lessons
curl http://localhost:3000/api/lessons

# Get students
curl http://localhost:3000/api/students

# Get rooms
curl http://localhost:3000/api/rooms
```

## Common Tasks

### Create a Student

```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"first_name": "John", "last_name": "Doe"}'
```

### Create a Room

```bash
curl -X POST http://localhost:3000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{"name": "Room 101", "zigbee_id": "ZB_101"}'
```

### Create a Teacher

```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"first_name": "Jane", "last_name": "Smith"}'
```

### Record Attendance

```bash
curl -X POST http://localhost:3000/api/attendance \
  -H "Content-Type: application/json" \
  -d '{"student_id": 1, "lesson_id": 1}'
```

## Development Mode

For development with auto-reload:

```bash
npm run dev
```

This requires nodemon, which is installed as a dev dependency.

## MQTT Integration (Optional)

To enable MQTT for real-time updates:

1. Install and run an MQTT broker:
   ```bash
   # Using Docker (easiest)
   docker run -it -p 1883:1883 eclipse-mosquitto
   
   # Or install locally
   # Linux: sudo apt-get install mosquitto
   # macOS: brew install mosquitto
   # Windows: Download from mosquitto.org
   ```

2. Add to `.env`:
   ```env
   MQTT_BROKER_URL=mqtt://localhost:1883
   ```

3. Restart the server

4. Check MQTT connection:
   ```bash
   curl http://localhost:3000/api/health
   ```

## Troubleshooting

### Port 3000 Already in Use

Change the port in `.env`:
```env
PORT=3001
```

### Database Connection Failed

Check MySQL is running and credentials are correct:
```bash
mysql -u root -p -h localhost
```

### MQTT Connection Issues

MQTT is optional. The API works fine without it. Check:
```bash
curl http://localhost:3000/api/health
```

The `mqtt.connected` field will be `false` if not connected.

## Frontend Connection

In the Angular frontend, set the API URL to:
```
http://localhost:3000/api
```

This can be configured in the dashboard settings.

## Next Steps

1. Review the complete [API Documentation](./API.md)
2. Check the [Backend README](./README.md) for detailed information
3. Explore the [Database Schema](./database-schema.sql)
4. Deploy to production (see README for security considerations)

## Support

For issues:
1. Check server logs: `npm start`
2. Test API health: `curl http://localhost:3000/api/health`
3. Review the complete API documentation in `API.md`
4. Check MySQL connection: `mysql -u root -p`

Happy tracking! 🎓

