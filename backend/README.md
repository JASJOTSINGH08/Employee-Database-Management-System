# Employee Database Backend

This is the backend API server for the Employee Database Management System.

## 🛠️ Technology Stack

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📋 Prerequisites

Before running this backend, make sure you have:

1. **Node.js** installed (v14 or higher)
2. **MySQL** installed and running
3. A MySQL user with database creation privileges

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Database Setup

#### Option A: Using MySQL Command Line
1. Open MySQL command line or MySQL Workbench
2. Run the SQL script:
```sql
source database_setup.sql
```

#### Option B: Manual Setup
1. Create database:
```sql
CREATE DATABASE employee_database;
USE employee_database;
```

2. Run the complete `database_setup.sql` script

### 3. Environment Configuration

1. Copy the `.env` file and update with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=employee_database
DB_PORT=3306
PORT=5000
FRONTEND_URL=http://localhost:3000
```

### 4. Start the Server

#### Development Mode (with auto-restart)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📡 API Endpoints

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/test` | Server health check |
| GET | `/employees` | Get all employees |
| GET | `/employees/:id` | Get single employee |
| POST | `/employees` | Create new employee |
| PUT | `/employees/:id` | Update employee |
| DELETE | `/employees/:id` | Delete employee |

### Example API Requests

#### Get All Employees
```bash
GET http://localhost:5000/api/employees
```

#### Create New Employee
```bash
POST http://localhost:5000/api/employees
Content-Type: application/json

{
  "name": "John Doe",
  "employeeId": "EMP007",
  "location": "New York",
  "subjects": [
    {
      "name": "JavaScript",
      "marks": "90/100"
    },
    {
      "name": "React",
      "marks": "85/100"
    }
  ]
}
```

## 🗄️ Database Schema

### Employees Table
- `id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR(255), NOT NULL)
- `employee_id` (VARCHAR(50), UNIQUE, NOT NULL)
- `location` (VARCHAR(255), NOT NULL)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

### Subjects Table
- `id` (INT, Primary Key, Auto Increment)
- `employee_id` (INT, Foreign Key)
- `subject_name` (VARCHAR(255), NOT NULL)
- `marks` (VARCHAR(20), NOT NULL)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 🔧 Development

### Project Structure
```
backend/
├── server.js           # Main server file
├── database_setup.sql  # Database schema and sample data
├── .env               # Environment variables
├── package.json       # Dependencies and scripts
└── README.md         # This file
```

## 🚨 Troubleshooting

### Common Issues

1. **Connection refused to MySQL**
   - Make sure MySQL is running
   - Check your credentials in `.env`
   - Verify the database exists

2. **Port already in use**
   - Change the PORT in `.env` file
   - Kill the process using the port

3. **CORS errors**
   - Make sure FRONTEND_URL in `.env` matches your React app URL

## 📞 Support

If you encounter any issues, check:
1. MySQL is running and accessible
2. Environment variables are correctly set
3. Database tables exist
4. Node.js dependencies are installed