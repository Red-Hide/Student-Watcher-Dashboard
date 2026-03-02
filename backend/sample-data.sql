-- Sample data for testing the Student Watcher Dashboard
-- Insert this data after creating the database schema

-- Insert sample users (teachers)
INSERT INTO users (first_name, last_name) VALUES
('John', 'Smith'),
('Sarah', 'Johnson'),
('Michael', 'Williams'),
('Emily', 'Brown');

-- Insert sample rooms
INSERT INTO rooms (name, zigbee_id) VALUES
('Room A101', 'ZB_A101'),
('Room B202', 'ZB_B202'),
('Room C303', 'ZB_C303'),
('Lab Room D404', 'ZB_D404');

-- Insert sample lessons (scheduling next 30 days)
INSERT INTO lessons (user_id, room_id, start_date, end_date) VALUES
(1, 1, DATE_ADD(NOW(), INTERVAL 1 DAY), DATE_ADD(NOW(), INTERVAL 1 DAY + INTERVAL 1 HOUR)),
(2, 2, DATE_ADD(NOW(), INTERVAL 2 DAY), DATE_ADD(NOW(), INTERVAL 2 DAY + INTERVAL 1 HOUR)),
(3, 3, DATE_ADD(NOW(), INTERVAL 3 DAY), DATE_ADD(NOW(), INTERVAL 3 DAY + INTERVAL 1 HOUR)),
(4, 4, DATE_ADD(NOW(), INTERVAL 4 DAY), DATE_ADD(NOW(), INTERVAL 4 DAY + INTERVAL 1 HOUR)),
(1, 2, DATE_ADD(NOW(), INTERVAL 5 DAY), DATE_ADD(NOW(), INTERVAL 5 DAY + INTERVAL 1 HOUR)),
(2, 3, DATE_ADD(NOW(), INTERVAL 6 DAY), DATE_ADD(NOW(), INTERVAL 6 DAY + INTERVAL 1 HOUR));

-- Insert sample students
INSERT INTO students (first_name, last_name) VALUES
('Alice', 'Anderson'),
('Bob', 'Baker'),
('Charlie', 'Chen'),
('Diana', 'Davis'),
('Edward', 'Evans'),
('Fiona', 'Foster'),
('George', 'Garcia'),
('Hannah', 'Harris'),
('Isaac', 'Jackson'),
('Julia', 'Jones');

-- Create student-lesson enrollments (many-to-many)
INSERT INTO student_lessons (student_id, lesson_id) VALUES
-- Lesson 1 students
(1, 1), (2, 1), (3, 1), (4, 1), (5, 1),
-- Lesson 2 students
(2, 2), (3, 2), (4, 2), (6, 2), (7, 2),
-- Lesson 3 students
(1, 3), (3, 3), (5, 3), (8, 3), (9, 3),
-- Lesson 4 students
(2, 4), (4, 4), (6, 4), (7, 4), (10, 4),
-- Lesson 5 students
(1, 5), (2, 5), (8, 5), (9, 5), (10, 5),
-- Lesson 6 students
(3, 6), (5, 6), (7, 6), (8, 6), (9, 6);

-- Insert sample attendance records
-- For Lesson 1 (on-time arrivals)
INSERT INTO attendance (student_lesson_id, timestamp) VALUES
(1, DATE_SUB(DATE_ADD(NOW(), INTERVAL 1 DAY), INTERVAL 10 MINUTE)),
(2, DATE_SUB(DATE_ADD(NOW(), INTERVAL 1 DAY), INTERVAL 5 MINUTE)),
(3, DATE_ADD(NOW(), INTERVAL 1 DAY)),
(4, DATE_ADD(NOW(), INTERVAL 1 DAY + INTERVAL 5 MINUTE)),
(5, DATE_ADD(NOW(), INTERVAL 1 DAY + INTERVAL 15 MINUTE)); -- Late

-- For Lesson 2 (mixed arrival times)
INSERT INTO attendance (student_lesson_id, timestamp) VALUES
(6, DATE_SUB(DATE_ADD(NOW(), INTERVAL 2 DAY), INTERVAL 15 MINUTE)),
(7, DATE_ADD(NOW(), INTERVAL 2 DAY + INTERVAL 20 MINUTE)), -- Late
(8, DATE_ADD(NOW(), INTERVAL 2 DAY)),
(9, DATE_SUB(DATE_ADD(NOW(), INTERVAL 2 DAY), INTERVAL 5 MINUTE)),
(10, DATE_ADD(NOW(), INTERVAL 2 DAY + INTERVAL 10 MINUTE)); -- Late

-- For Lesson 3
INSERT INTO attendance (student_lesson_id, timestamp) VALUES
(11, DATE_ADD(NOW(), INTERVAL 3 DAY)),
(12, DATE_ADD(NOW(), INTERVAL 3 DAY + INTERVAL 5 MINUTE)),
(13, DATE_SUB(DATE_ADD(NOW(), INTERVAL 3 DAY), INTERVAL 10 MINUTE)),
(14, DATE_ADD(NOW(), INTERVAL 3 DAY + INTERVAL 30 MINUTE)), -- Late
(15, DATE_ADD(NOW(), INTERVAL 3 DAY + INTERVAL 2 MINUTE));

-- View to check enrollment and attendance stats
-- This can be run separately to verify data
/*
SELECT
    l.id as lesson_id,
    CONCAT(u.first_name, ' ', u.last_name) as teacher,
    r.name as room,
    l.start_date,
    COUNT(DISTINCT sl.student_id) as total_enrolled,
    COUNT(DISTINCT a.id) as total_present,
    SUM(CASE WHEN a.timestamp > l.start_date THEN 1 ELSE 0 END) as late_count
FROM lessons l
LEFT JOIN users u ON l.user_id = u.id
LEFT JOIN rooms r ON l.room_id = r.id
LEFT JOIN student_lessons sl ON l.id = sl.lesson_id
LEFT JOIN attendance a ON sl.id = a.student_lesson_id
GROUP BY l.id
ORDER BY l.start_date DESC;
*/

