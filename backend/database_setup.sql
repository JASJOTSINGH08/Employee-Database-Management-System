-- Employee Database Setup Script
-- Run this script in your MySQL database

-- Create database
CREATE DATABASE IF NOT EXISTS employee_database;
USE employee_database;

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  employee_id VARCHAR(50) UNIQUE NOT NULL,
  location VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  subject_name VARCHAR(255) NOT NULL,
  marks VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
);

-- Insert sample data
INSERT INTO employees (name, employee_id, location) VALUES
('Sarah Johnson', 'EMP001', 'New York'),
('Michael Chen', 'EMP002', 'London'),
('Emily Rodriguez', 'EMP003', 'Tokyo'),
('David Kim', 'EMP004', 'Sydney'),
('Anna Williams', 'EMP005', 'Mumbai'),
('James Brown', 'EMP006', 'Berlin');

-- Insert sample subjects
INSERT INTO subjects (employee_id, subject_name, marks) VALUES
-- Sarah Johnson
(1, 'JavaScript', '92/100'),
(1, 'React', '88/100'),
(1, 'Node.js', '85/100'),

-- Michael Chen
(2, 'Python', '95/100'),
(2, 'Machine Learning', '87/100'),
(2, 'Data Analysis', '91/100'),

-- Emily Rodriguez
(3, 'UI/UX Design', '94/100'),
(3, 'Figma', '96/100'),
(3, 'User Research', '89/100'),

-- David Kim
(4, 'Java', '89/100'),
(4, 'Spring Boot', '86/100'),
(4, 'Database Design', '92/100'),

-- Anna Williams
(5, 'Project Management', '93/100'),
(5, 'Agile', '90/100'),
(5, 'Leadership', '88/100'),

-- James Brown
(6, 'DevOps', '91/100'),
(6, 'Docker', '87/100'),
(6, 'Kubernetes', '84/100');

-- Create indexes for better performance
CREATE INDEX idx_employee_id ON employees(employee_id);
CREATE INDEX idx_location ON employees(location);
CREATE INDEX idx_employee_subjects ON subjects(employee_id);

-- Display sample data
SELECT 'Employee Database Setup Complete!' as Status;
SELECT COUNT(*) as Total_Employees FROM employees;
SELECT COUNT(*) as Total_Subjects FROM subjects;