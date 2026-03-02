# Student Watcher Dashboard

A comprehensive student attendance tracking system with an Angular frontend dashboard and Node.js/Express REST API backend. Monitor attendance in real-time with MQTT integration and manage student records efficiently.

## 📋 Project Overview

**Student Watcher Dashboard** is a full-stack attendance management application designed for educational institutions. Teachers can track student attendance, view attendance statistics, and monitor attendance patterns in real-time.

### Architecture
- **Frontend**: Angular 21 with TypeScript and Tailwind CSS
- **Backend**: Node.js/Express REST API
- **Database**: MySQL 5.7+
- **Real-time**: MQTT integration for live updates

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+)
- npm (v6+)

### Option 1: Full Stack Setup (Frontend + Backend)

#### 1. Setup Backend

```bash
cd backend
npm install

# Create database and schema
mysql -u root -p -e "CREATE DATABASE student_watcher;"
mysql -u root -p student_watcher < database-schema.sql

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Start backend server
npm start
# Server will run on http://localhost:3000/api
```

#### 2. Setup Frontend

```bash
# In root directory
npm install
ng serve
# Open http://localhost:4200 in browser
```

#### 3. Connect Frontend to Backend

In the dashboard:
1. Click the Settings icon (gear icon)
2. Set API URL to `http://localhost:3000/api`
3. Click "Connect API"
4. You should see your lessons and attendance data

### Option 2: Backend Only

If you only need the API:

```bash
cd backend
npm install
cp .env.example .env
# Edit .env
npm start
```

API will be available at `http://localhost:3000/api`

---

## 📁 Project Structure

```
Student-Watcher-Dashboard/
├── backend/                           # Express.js API
│   ├── server.js                      # Main application with 40+ endpoints
│   ├── config.js                      # Configuration management
│   ├── utils/
│   │   └── database.js                # Database helper functions
│   ├── database-schema.sql            # MySQL schema with 6 tables
│   ├── sample-data.sql                # Sample data for testing
│   ├── API.md                         # Complete API documentation
│   ├── README.md                      # Detailed backend guide
│   ├── package.json
│   └── .env.example
│
├── src/                               # Angular application
│   ├── app/
│   │   ├── components/
│   │   │   └── dashboard.component.ts # Main dashboard
│   │   ├── services/
│   │   │   ├── database.service.ts    # API communication
│   │   │   └── mqtt.service.ts        # Real-time updates
│   │   └── app.ts
│   ├── main.ts
│   └── index.html
│
├── BACKEND-QUICKSTART.md              # 5-minute backend setup
├── BACKEND-SUMMARY.md                 # Backend overview
├── TESTING-GUIDE.md                   # Testing instructions
└── README.md                          # This file
```

---

## 🎯 Features

### Frontend Features
- ✨ Real-time attendance dashboard
- 📊 Attendance statistics and visualization
- 🔗 MQTT integration for live updates
- ⚙️ Configurable API and MQTT connections
- 🎨 Modern UI with Tailwind CSS
- 📱 Responsive design

### Backend Features
- 🔌 40+ REST API endpoints
- 📦 MySQL database with optimized schema
- 🔄 MQTT event publishing
- ✅ Comprehensive error handling
- 🔐 CORS support
- 📝 Full API documentation
- 🧪 Sample data for testing
- 💾 Connection pooling

---

## 📖 Documentation

### Backend Documentation
- **[Backend Quick Start](./BACKEND-QUICKSTART.md)** - 5-minute setup guide
- **[Backend Summary](./BACKEND-SUMMARY.md)** - Complete overview
- **[Backend README](./backend/README.md)** - Detailed documentation
- **[API Documentation](./backend/API.md)** - Complete API reference with examples
- **[Testing Guide](./TESTING-GUIDE.md)** - How to test all endpoints

### Frontend Documentation
- **[Angular CLI Documentation](https://angular.io/cli)**
- **[Angular Guide](https://angular.io/guide/)**

---

## 🔧 Development Servers

### Frontend
```bash
ng serve
# Opens http://localhost:4200
```

### Backend
```bash
cd backend
npm run dev
# Server runs on http://localhost:3000
# Auto-reloads on file changes (requires nodemon)
```

---

## 🏗️ Building for Production

### Frontend
```bash
ng build --configuration production
# Output in dist/student-watcher-dashboard/
```

### Backend
```bash
# Update environment variables for production
cp .env.example .env
# Edit .env with production values

npm install
npm start
```

---

## 🧪 Testing

### API Testing
See [TESTING-GUIDE.md](./TESTING-GUIDE.md) for:
- cURL examples for all endpoints
- Postman collection setup
- Automated testing scripts
- Error testing scenarios
- Database verification

### Frontend Testing
```bash
# Unit tests
ng test

# E2E tests
ng e2e
```

---

## 💾 Database

### Schema Overview
- **users** - Teacher/staff information
- **rooms** - Classroom details with Zigbee IDs
- **lessons** - Scheduled lessons with timestamps
- **students** - Student records
- **student_lessons** - Many-to-many enrollment
- **attendance** - Attendance records with late/on-time status

### Load Sample Data
```bash
mysql -u root -p student_watcher < backend/sample-data.sql
```

Includes:
- 4 sample teachers
- 4 sample rooms
- 6 sample lessons
- 10 sample students
- 50+ enrollment records
- 15+ attendance records

---

## 🔌 API Quick Reference

```bash
# Health Check
GET /api/health

# Lessons
GET /api/lessons
GET /api/lessons/:id
GET /api/lessons/:id/students

# Attendance
GET /api/lessons/:id/attendance
POST /api/attendance
GET /api/lessons/:id/attendance/stats

# Students
GET /api/students
POST /api/students

# Rooms
GET /api/rooms
POST /api/rooms

# Users
GET /api/users
POST /api/users
```

Full documentation: [API.md](./backend/API.md)

---

## ⚙️ Configuration

### Backend Environment Variables
```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=student_watcher

# MQTT (Optional)
MQTT_BROKER_URL=mqtt://localhost:1883
```

See [backend/.env.example](./backend/.env.example) for all options.

---

## 🔄 MQTT Integration (Optional)

Enable real-time attendance updates:

1. Install MQTT broker:
   ```bash
   # Docker (recommended)
   docker run -it -p 1883:1883 eclipse-mosquitto
   
   # Or install locally
   # macOS: brew install mosquitto
   # Linux: sudo apt-get install mosquitto
   ```

2. Configure in `.env`:
   ```env
   MQTT_BROKER_URL=mqtt://localhost:1883
   ```

3. Restart backend - attendance events will be published to:
   ```
   Topic: student-watcher/attendance
   ```

---

## 🐛 Troubleshooting

### Backend Issues
| Issue | Solution |
|-------|----------|
| Port 3000 already in use | Change PORT in `.env` |
| Database connection failed | Verify MySQL is running and credentials are correct |
| CORS error | Backend has CORS enabled by default |
| MQTT connection failed | MQTT is optional; API works without it |

### Frontend Issues
| Issue | Solution |
|-------|----------|
| API not connecting | Verify backend is running and URL is correct in settings |
| No data showing | Load sample data: `mysql -u root -p student_watcher < backend/sample-data.sql` |
| MQTT events not received | Ensure MQTT broker is running (optional) |

See [TESTING-GUIDE.md](./TESTING-GUIDE.md) for more troubleshooting.

---

## 📝 Code Structure

### Frontend
- **DashboardComponent** - Main interface with lesson selection and attendance display
- **DatabaseService** - REST API communication
- **MqttService** - Real-time event handling

### Backend
- **server.js** - Express app with all 40+ endpoints organized by resource
- **config.js** - Configuration management
- **utils/database.js** - Database helper functions

---

## 🔐 Security

### Implemented
- ✅ CORS support
- ✅ Input validation
- ✅ Prepared statements (SQL injection prevention)
- ✅ Environment variables for sensitive data

### Recommended for Production
- [ ] JWT authentication
- [ ] Role-based access control (RBAC)
- [ ] HTTPS/SSL encryption
- [ ] Request rate limiting
- [ ] Comprehensive logging
- [ ] Database user with minimal privileges
- [ ] Input sanitization middleware
- [ ] Security headers

---

## 📊 Performance Features

### Optimizations
- Database connection pooling (10 concurrent connections)
- Indexed queries for fast searches
- MQTT for real-time updates (vs. polling)
- Lazy loading in Angular
- Production minification

---

## ✨ Project Status

✅ Frontend - Complete and functional
✅ Backend API - 40+ endpoints implemented
✅ Database Schema - Optimized with indexes
✅ MQTT Integration - Real-time events
✅ Documentation - Comprehensive
✅ Sample Data - Included
✅ Testing Guide - Complete

---

## 🎉 What's Included

### Code
- ✨ Complete Angular frontend with real-time dashboard
- ✨ Complete Express REST API with 40+ endpoints
- ✨ Optimized MySQL database schema
- ✨ MQTT integration for real-time updates

### Documentation
- ✨ [Backend Quick Start](./BACKEND-QUICKSTART.md) - Get running in 5 minutes
- ✨ [API Documentation](./backend/API.md) - Complete reference
- ✨ [Testing Guide](./TESTING-GUIDE.md) - Test all features
- ✨ [Backend README](./backend/README.md) - Detailed guide

### Data
- ✨ Database schema with 6 tables
- ✨ Sample data for testing (25+ records)
- ✨ SQL scripts ready to run

---

## 📞 Quick Links

| Need | Link |
|------|------|
| **Quick setup** | [Backend Quick Start](./BACKEND-QUICKSTART.md) |
| **API details** | [API Documentation](./backend/API.md) |
| **Test the API** | [Testing Guide](./TESTING-GUIDE.md) |
| **Backend info** | [Backend README](./backend/README.md) |

---

## 🚀 Getting Started Right Now

1. **Setup database:**
   ```bash
   mysql -u root -p -e "CREATE DATABASE student_watcher;"
   mysql -u root -p student_watcher < backend/database-schema.sql
   ```

2. **Start backend:**
   ```bash
   cd backend && npm install
   cp .env.example .env
   npm start
   ```

3. **Start frontend:**
   ```bash
   npm install
   ng serve
   ```

4. **Open dashboard:**
   - Navigate to `http://localhost:4200`
   - Click Settings, set API URL to `http://localhost:3000/api`
   - Click "Connect API"
   - Load sample data to see results

---

## 📜 License

ISC

---

**🎓 For detailed backend setup, see [BACKEND-QUICKSTART.md](./BACKEND-QUICKSTART.md)**

