const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

// Connect to database
db.connect((err) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
  console.log('✅ Connected to MySQL database');
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend server is running!', 
    timestamp: new Date().toISOString() 
  });
});

// Employee Routes

// GET all employees
app.get('/api/employees', (req, res) => {
  const query = `
    SELECT e.*, s.subject_name, s.marks 
    FROM employees e 
    LEFT JOIN subjects s ON e.id = s.employee_id 
    ORDER BY e.id
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Error fetching employees:', err);
      return res.status(500).json({ error: 'Failed to fetch employees' });
    }
    
    // Group subjects by employee
    const employeeMap = {};
    results.forEach(row => {
      if (!employeeMap[row.id]) {
        employeeMap[row.id] = {
          id: row.id,
          name: row.name,
          employeeId: row.employee_id,
          location: row.location,
          subjects: []
        };
      }
      
      if (row.subject_name && row.marks) {
        employeeMap[row.id].subjects.push({
          name: row.subject_name,
          marks: row.marks
        });
      }
    });
    
    const employees = Object.values(employeeMap);
    res.json(employees);
  });
});

// GET single employee
app.get('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const query = `
    SELECT e.*, s.subject_name, s.marks 
    FROM employees e 
    LEFT JOIN subjects s ON e.id = s.employee_id 
    WHERE e.id = ?
  `;
  
  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error fetching employee:', err);
      return res.status(500).json({ error: 'Failed to fetch employee' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const employee = {
      id: results[0].id,
      name: results[0].name,
      employeeId: results[0].employee_id,
      location: results[0].location,
      subjects: results
        .filter(row => row.subject_name && row.marks)
        .map(row => ({
          name: row.subject_name,
          marks: row.marks
        }))
    };
    
    res.json(employee);
  });
});

// POST create new employee
app.post('/api/employees', (req, res) => {
  const { name, employeeId, location, subjects } = req.body;
  
  // Start transaction
  db.beginTransaction((err) => {
    if (err) {
      console.error('Transaction start error:', err);
      return res.status(500).json({ error: 'Failed to start transaction' });
    }
    
    // Insert employee
    const employeeQuery = 'INSERT INTO employees (name, employee_id, location) VALUES (?, ?, ?)';
    db.query(employeeQuery, [name, employeeId, location], (err, result) => {
      if (err) {
        return db.rollback(() => {
          console.error('Error creating employee:', err);
          res.status(500).json({ error: 'Failed to create employee' });
        });
      }
      
      const newEmployeeId = result.insertId;
      
      // Insert subjects if any
      if (subjects && subjects.length > 0) {
        const subjectQuery = 'INSERT INTO subjects (employee_id, subject_name, marks) VALUES ?';
        const subjectValues = subjects.map(subject => [newEmployeeId, subject.name, subject.marks]);
        
        db.query(subjectQuery, [subjectValues], (err) => {
          if (err) {
            return db.rollback(() => {
              console.error('Error creating subjects:', err);
              res.status(500).json({ error: 'Failed to create subjects' });
            });
          }
          
          // Commit transaction
          db.commit((err) => {
            if (err) {
              return db.rollback(() => {
                console.error('Transaction commit error:', err);
                res.status(500).json({ error: 'Failed to commit transaction' });
              });
            }
            
            res.status(201).json({ 
              message: 'Employee created successfully', 
              id: newEmployeeId 
            });
          });
        });
      } else {
        // No subjects, just commit employee
        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              console.error('Transaction commit error:', err);
              res.status(500).json({ error: 'Failed to commit transaction' });
            });
          }
          
          res.status(201).json({ 
            message: 'Employee created successfully', 
            id: newEmployeeId 
          });
        });
      }
    });
  });
});

// PUT update employee
app.put('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  const { name, employeeId, location, subjects } = req.body;
  
  // Start transaction
  db.beginTransaction((err) => {
    if (err) {
      console.error('Transaction start error:', err);
      return res.status(500).json({ error: 'Failed to start transaction' });
    }
    
    // Update employee
    const employeeQuery = 'UPDATE employees SET name = ?, employee_id = ?, location = ? WHERE id = ?';
    db.query(employeeQuery, [name, employeeId, location, id], (err) => {
      if (err) {
        return db.rollback(() => {
          console.error('Error updating employee:', err);
          res.status(500).json({ error: 'Failed to update employee' });
        });
      }
      
      // Delete existing subjects
      const deleteSubjectsQuery = 'DELETE FROM subjects WHERE employee_id = ?';
      db.query(deleteSubjectsQuery, [id], (err) => {
        if (err) {
          return db.rollback(() => {
            console.error('Error deleting subjects:', err);
            res.status(500).json({ error: 'Failed to update subjects' });
          });
        }
        
        // Insert new subjects if any
        if (subjects && subjects.length > 0) {
          const subjectQuery = 'INSERT INTO subjects (employee_id, subject_name, marks) VALUES ?';
          const subjectValues = subjects.map(subject => [id, subject.name, subject.marks]);
          
          db.query(subjectQuery, [subjectValues], (err) => {
            if (err) {
              return db.rollback(() => {
                console.error('Error creating subjects:', err);
                res.status(500).json({ error: 'Failed to update subjects' });
              });
            }
            
            // Commit transaction
            db.commit((err) => {
              if (err) {
                return db.rollback(() => {
                  console.error('Transaction commit error:', err);
                  res.status(500).json({ error: 'Failed to commit transaction' });
                });
              }
              
              res.json({ message: 'Employee updated successfully' });
            });
          });
        } else {
          // No subjects, just commit
          db.commit((err) => {
            if (err) {
              return db.rollback(() => {
                console.error('Transaction commit error:', err);
                res.status(500).json({ error: 'Failed to commit transaction' });
              });
            }
            
            res.json({ message: 'Employee updated successfully' });
          });
        }
      });
    });
  });
});

// DELETE employee
app.delete('/api/employees/:id', (req, res) => {
  const { id } = req.params;
  
  // Start transaction
  db.beginTransaction((err) => {
    if (err) {
      console.error('Transaction start error:', err);
      return res.status(500).json({ error: 'Failed to start transaction' });
    }
    
    // Delete subjects first (foreign key constraint)
    const deleteSubjectsQuery = 'DELETE FROM subjects WHERE employee_id = ?';
    db.query(deleteSubjectsQuery, [id], (err) => {
      if (err) {
        return db.rollback(() => {
          console.error('Error deleting subjects:', err);
          res.status(500).json({ error: 'Failed to delete employee subjects' });
        });
      }
      
      // Delete employee
      const deleteEmployeeQuery = 'DELETE FROM employees WHERE id = ?';
      db.query(deleteEmployeeQuery, [id], (err, result) => {
        if (err) {
          return db.rollback(() => {
            console.error('Error deleting employee:', err);
            res.status(500).json({ error: 'Failed to delete employee' });
          });
        }
        
        if (result.affectedRows === 0) {
          return db.rollback(() => {
            res.status(404).json({ error: 'Employee not found' });
          });
        }
        
        // Commit transaction
        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              console.error('Transaction commit error:', err);
              res.status(500).json({ error: 'Failed to commit transaction' });
            });
          }
          
          res.json({ message: 'Employee deleted successfully' });
        });
      });
    });
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API endpoints available at http://localhost:${PORT}/api`);
});