// Configuration file for the backend
require('dotenv').config();

const config = {
  // Server configuration
  server: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    apiVersion: process.env.API_VERSION || '1.0.0'
  },

  // Database configuration
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'student_watcher',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
    enableLogging: process.env.DB_LOG === 'true'
  },

  // MQTT configuration
  mqtt: {
    brokerUrl: process.env.MQTT_BROKER_URL || null,
    enabled: !!process.env.MQTT_BROKER_URL,
    topics: {
      attendance: 'student-watcher/attendance',
      status: 'student-watcher/status'
    },
    reconnectPeriod: parseInt(process.env.MQTT_RECONNECT_PERIOD || '1000'),
    qos: parseInt(process.env.MQTT_QOS || '1')
  },

  // CORS configuration
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: process.env.CORS_CREDENTIALS === 'true'
  },

  // API configuration
  api: {
    version: process.env.API_VERSION || '1.0.0',
    prefix: '/api'
  },

  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined'
  }
};

// Validation
if (config.server.env === 'production') {
  if (!process.env.DB_PASSWORD) {
    console.warn('Warning: Database password not set in production');
  }
}

module.exports = config;

