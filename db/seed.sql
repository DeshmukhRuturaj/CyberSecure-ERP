USE cyber_erp;

INSERT INTO departments (name, head) VALUES
  ('Computer Science', 'Dr. Ananya Rao'),
  ('Cyber Security', 'Dr. Vikram Shah'),
  ('Information Systems', 'Dr. Farah Khan');

-- All passwords are: password
INSERT INTO users (name, email, password_hash, role, department_id) VALUES
  ('Aarav Mehta', 'student1@demo.edu', '$2b$10$0p0p46Q6r9pRfrxeDMYd5emvxXSMPTZk5ugoq7HYR0wI4hRba7NFy', 'student', 2),
  ('Isha Gupta', 'student2@demo.edu', '$2b$10$0p0p46Q6r9pRfrxeDMYd5emvxXSMPTZk5ugoq7HYR0wI4hRba7NFy', 'student', 1),
  ('Dr. Rajan Nair', 'faculty1@demo.edu', '$2b$10$0p0p46Q6r9pRfrxeDMYd5emvxXSMPTZk5ugoq7HYR0wI4hRba7NFy', 'faculty', 1),
  ('Admin User', 'admin@demo.edu', '$2b$10$0p0p46Q6r9pRfrxeDMYd5emvxXSMPTZk5ugoq7HYR0wI4hRba7NFy', 'admin', 2);

INSERT INTO courses (code, title, credits) VALUES
  ('CS101', 'Intro to Cybersecurity', 3),
  ('CS205', 'Network Defense', 4),
  ('IS220', 'Secure Databases', 3);

INSERT INTO course_enrollments (student_id, course_id) VALUES
  (1, 1), (1, 2), (2, 1), (2, 3);

INSERT INTO attendance (student_id, device_id, timestamp) VALUES
  (1, 'RFID-9001', '2026-05-01 09:00:00'),
  (1, 'BIO-3102', '2026-05-02 09:05:00'),
  (2, 'RFID-9001', '2026-05-01 09:02:00');

INSERT INTO fees (student_id, total_fee, paid_fee, scholarship, status) VALUES
  (1, 120000, 80000, 10000, 'Partial'),
  (2, 120000, 120000, 20000, 'Paid');

INSERT INTO payments (student_id, amount, paid_on, method) VALUES
  (1, 40000, '2026-04-10 10:00:00', 'UPI'),
  (1, 40000, '2026-05-02 10:00:00', 'Card'),
  (2, 120000, '2026-04-08 11:00:00', 'Bank Transfer');

INSERT INTO logs (user_id, action, ip_address, status, details) VALUES
  (1, 'login_success', '127.0.0.1', 'success', NULL),
  (2, 'login_failed', '127.0.0.1', 'failed', 'Bad password'),
  (3, 'login_success', '127.0.0.1', 'success', NULL);

INSERT INTO security_alerts (alert_type, severity, message, ip_address) VALUES
  ('brute_force', 'high', 'Demo: Multiple failed logins detected', '127.0.0.1'),
  ('sql_injection', 'critical', 'Demo: SQL injection payload in login', '192.168.1.1');
