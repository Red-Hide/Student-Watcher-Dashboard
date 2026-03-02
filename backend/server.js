const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const mqtt = require('mqtt');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MySQL Connection Pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_watcher',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// MQTT Client
let mqttClient = null;
let mqttConnected = false;

if (process.env.MQTT_BROKER_URL) {
  const mqttOptions = {};
  if (process.env.MQTT_USERNAME) {
    mqttOptions.username = process.env.MQTT_USERNAME;
  }
  if (process.env.MQTT_PASSWORD) {
    mqttOptions.password = process.env.MQTT_PASSWORD;
  }

  mqttClient = mqtt.connect(process.env.MQTT_BROKER_URL, mqttOptions);

  mqttClient.on('connect', () => {
    mqttConnected = true;
    console.log('Connected to MQTT broker');
    mqttClient.subscribe('student-watcher/attendance', (err) => {
      if (err) console.error('Failed to subscribe to attendance topic:', err);
      else console.log('Subscribed to attendance topic');
    });
  });

  mqttClient.on('disconnect', () => {
    mqttConnected = false;
    console.log('Disconnected from MQTT broker');
  });

  mqttClient.on('error', (error) => {
    console.error('MQTT error:', error);
    mqttConnected = false;
  });

  // Handle incoming MQTT messages
  mqttClient.on('message', (topic, message) => {
    if (topic === 'student-watcher/attendance') {
      try {
        const payload = JSON.parse(message.toString());
        console.log('Attendance event received:', payload);
      } catch (error) {
        console.error('Failed to parse MQTT message:', error);
      }
    }
  });
}

// ============= HEALTH CHECK =============
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    mqtt: {
      enabled: !!mqttClient,
      connected: mqttConnected
    }
  });
});

// ============= LESSONS ENDPOINTS =============
// Get all lessons with room and teacher info
app.get('/api/lessons', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        l.id,
        l.user_id,
        l.room_id,
        l.start_date,
        l.end_date,
        r.name as room_name,
        CONCAT(u.first_name, ' ', u.last_name) as teacher_name
      FROM lessons l
      JOIN rooms r ON l.room_id = r.id
      JOIN users u ON l.user_id = u.id
      ORDER BY l.start_date DESC`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching lessons:', error);
    res.status(500).json({ error: 'Failed to fetch lessons' });
  }
});

// Get a specific lesson
app.get('/api/lessons/:lessonId', async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [rows] = await pool.query(
      `SELECT
        l.id,
        l.user_id,
        l.room_id,
        l.start_date,
        l.end_date,
        r.name as room_name,
        CONCAT(u.first_name, ' ', u.last_name) as teacher_name
      FROM lessons l
      JOIN rooms r ON l.room_id = r.id
      JOIN users u ON l.user_id = u.id
      WHERE l.id = ?`,
      [lessonId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({ error: 'Failed to fetch lesson' });
  }
});

// ============= ATTENDANCE ENDPOINTS =============
// Get attendance for a specific lesson
app.get('/api/lessons/:lessonId/attendance', async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [rows] = await pool.query(
      `SELECT
        a.id,
        sl.student_id,
        s.first_name,
        s.last_name,
        a.timestamp,
        l.start_date,
        CASE
          WHEN a.timestamp > l.start_date THEN true
          ELSE false
        END as is_late
      FROM attendance a
      JOIN student_lessons sl ON a.student_lesson_id = sl.id
      JOIN students s ON sl.student_id = s.id
      JOIN lessons l ON sl.lesson_id = l.id
      WHERE sl.lesson_id = ?
      ORDER BY a.timestamp ASC`,
      [lessonId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching attendance:', error);
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
});

// Create attendance record
app.post('/api/attendance', async (req, res) => {
  try {
    const { student_id, lesson_id } = req.body;

    if (!student_id || !lesson_id) {
      return res.status(400).json({ error: 'student_id and lesson_id are required' });
    }

    // Get or create student_lesson record
    let [studentLesson] = await pool.query(
      `SELECT id FROM student_lessons
       WHERE student_id = ? AND lesson_id = ?`,
      [student_id, lesson_id]
    );

    let studentLessonId;
    if (studentLesson.length > 0) {
      studentLessonId = studentLesson[0].id;
    } else {
      const [result] = await pool.query(
        `INSERT INTO student_lessons (student_id, lesson_id)
         VALUES (?, ?)`,
        [student_id, lesson_id]
      );
      studentLessonId = result.insertId;
    }

    // Create attendance record
    const timestamp = new Date();
    const [result] = await pool.query(
      `INSERT INTO attendance (student_lesson_id, timestamp)
       VALUES (?, ?)`,
      [studentLessonId, timestamp]
    );

    // Publish MQTT event if client is available
    if (mqttClient && mqttConnected) {
      mqttClient.publish('student-watcher/attendance', JSON.stringify({
        student_id: student_id.toString(),
        timestamp: timestamp.toISOString(),
        lesson_id: lesson_id.toString()
      }));
    }

    res.json({
      success: true,
      id: result.insertId,
      timestamp,
      student_lesson_id: studentLessonId
    });
  } catch (error) {
    console.error('Error creating attendance:', error);
    res.status(500).json({ error: 'Failed to create attendance record' });
  }
});

// Get attendance statistics for a lesson
app.get('/api/lessons/:lessonId/attendance/stats', async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [stats] = await pool.query(
      `SELECT
        COUNT(DISTINCT a.id) as total_present,
        SUM(CASE WHEN a.timestamp > l.start_date THEN 1 ELSE 0 END) as late_count,
        SUM(CASE WHEN a.timestamp <= l.start_date THEN 1 ELSE 0 END) as on_time_count
      FROM attendance a
      JOIN student_lessons sl ON a.student_lesson_id = sl.id
      JOIN lessons l ON sl.lesson_id = l.id
      WHERE sl.lesson_id = ?`,
      [lessonId]
    );
    res.json(stats[0] || { total_present: 0, late_count: 0, on_time_count: 0 });
  } catch (error) {
    console.error('Error fetching attendance stats:', error);
    res.status(500).json({ error: 'Failed to fetch attendance statistics' });
  }
});

// ============= STUDENT ENDPOINTS =============
// Get all students
app.get('/api/students', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, first_name, last_name
       FROM students
       ORDER BY last_name, first_name`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Get a specific student
app.get('/api/students/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;
    const [rows] = await pool.query(
      `SELECT id, first_name, last_name
       FROM students
       WHERE id = ?`,
      [studentId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ error: 'Failed to fetch student' });
  }
});

// Create a new student
app.post('/api/students', async (req, res) => {
  try {
    const { first_name, last_name } = req.body;

    if (!first_name || !last_name) {
      return res.status(400).json({ error: 'first_name and last_name are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO students (first_name, last_name)
       VALUES (?, ?)`,
      [first_name, last_name]
    );

    res.status(201).json({
      id: result.insertId,
      first_name,
      last_name
    });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(500).json({ error: 'Failed to create student' });
  }
});

// Get students enrolled in a lesson
app.get('/api/lessons/:lessonId/students', async (req, res) => {
  try {
    const { lessonId } = req.params;
    const [rows] = await pool.query(
      `SELECT
        s.id,
        s.first_name,
        s.last_name
      FROM student_lessons sl
      JOIN students s ON sl.student_id = s.id
      WHERE sl.lesson_id = ?
      ORDER BY s.last_name, s.first_name`,
      [lessonId]
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// ============= ROOM ENDPOINTS =============
// Get all rooms
app.get('/api/rooms', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, zigbee_id
       FROM rooms
       ORDER BY name`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

// Get a specific room
app.get('/api/rooms/:roomId', async (req, res) => {
  try {
    const { roomId } = req.params;
    const [rows] = await pool.query(
      `SELECT id, name, zigbee_id
       FROM rooms
       WHERE id = ?`,
      [roomId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

// Create a new room
app.post('/api/rooms', async (req, res) => {
  try {
    const { name, zigbee_id } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const [result] = await pool.query(
      `INSERT INTO rooms (name, zigbee_id)
       VALUES (?, ?)`,
      [name, zigbee_id || null]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      zigbee_id: zigbee_id || null
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ error: 'Failed to create room' });
  }
});

// ============= USER/TEACHER ENDPOINTS =============
// Get all users (teachers)
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, first_name, last_name
       FROM users
       ORDER BY last_name, first_name`
    );
    res.json(rows);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get a specific user
app.get('/api/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const [rows] = await pool.query(
      `SELECT id, first_name, last_name
       FROM users
       WHERE id = ?`,
      [userId]
    );
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Create a new user
app.post('/api/users', async (req, res) => {
  try {
    const { first_name, last_name } = req.body;

    if (!first_name || !last_name) {
      return res.status(400).json({ error: 'first_name and last_name are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO users (first_name, last_name)
       VALUES (?, ?)`,
      [first_name, last_name]
    );

    res.status(201).json({
      id: result.insertId,
      first_name,
      last_name
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// ============= ERROR HANDLING =============
// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============= SERVER START =============
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}/api`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
  });

  if (mqttClient) {
    mqttClient.end();
    console.log('MQTT client closed');
  }

  await pool.end();
  console.log('Database pool closed');
  process.exit(0);
});

module.exports = app;

