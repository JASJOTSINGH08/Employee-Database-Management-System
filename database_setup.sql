-- Employee Database Schema
-- Run this script in your MySQL database to create the required tables

-- Create database (if it doesn't exist)
CREATE DATABASE IF NOT EXISTS employee_db;
USE employee_db;

-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    position VARCHAR(100) NOT NULL,
    department VARCHAR(100) NOT NULL,
    salary DECIMAL(10, 2) NOT NULL,
    joining_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create subjects table
CREATE TABLE IF NOT EXISTS subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    subject_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    INDEX idx_employee_id (employee_id)
);

-- Insert sample data
INSERT INTO employees (name, email, position, department, salary, joining_date) VALUES
('John Doe', 'john.doe@company.com', 'Software Engineer', 'Engineering', 75000.00, '2023-01-15'),
('Jane Smith', 'jane.smith@company.com', 'Product Manager', 'Product', 85000.00, '2022-11-20'),
('Mike Johnson', 'mike.johnson@company.com', 'Designer', 'Design', 65000.00, '2023-03-10'),
('Sarah Wilson', 'sarah.wilson@company.com', 'Data Analyst', 'Analytics', 70000.00, '2023-02-28'),
('David Brown', 'david.brown@company.com', 'Senior Developer', 'Engineering', 90000.00, '2022-08-15');

-- Insert sample subjects
INSERT INTO subjects (employee_id, subject_name) VALUES
(1, 'JavaScript'),
(1, 'React'),
(1, 'Node.js'),
(2, 'Product Strategy'),
(2, 'Market Research'),
(3, 'UI/UX Design'),
(3, 'Figma'),
(4, 'Python'),
(4, 'SQL'),
(4, 'Data Visualization'),
(5, 'Java'),
(5, 'Spring Boot'),
(5, 'Microservices');

-- Show tables and data
SHOW TABLES;
SELECT * FROM employees;
SELECT * FROM subjects;