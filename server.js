const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 5000;

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/')
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    // Allow all file types
    cb(null, true)
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// Database connection configuration
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Ja@080405', 
  database: 'employee_database',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Create MySQL connection pool
const pool = mysql.createPool(dbConfig);

// Test database connection
async function testConnection() {
  try {
    const connection = await pool.getConnection();
    console.log('Database connected successfully');
    
    // Create attachments table if it doesn't exist
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS attachments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employee_id INT NOT NULL,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        file_size INT NOT NULL,
        mime_type VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
      )
    `);
    
    connection.release();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('Make sure MySQL is running and the database exists');
  }
}

// Routes

// GET all employees
app.get('/api/employees', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT 
        e.id,
        e.name,
        e.employee_id,
        e.email,
        e.position,
        e.department,
        e.location,
        e.salary,
        e.joining_date,
        JSON_ARRAYAGG(
          CASE 
            WHEN s.subject_name IS NOT NULL 
            THEN JSON_OBJECT(
              'name', s.subject_name, 
              'marks', s.marks_obtained, 
              'total', s.total_marks
            )
            ELSE NULL 
          END
        ) as subjects
      FROM employees e
      LEFT JOIN subjects s ON e.id = s.employee_id
      GROUP BY e.id, e.name, e.employee_id, e.email, e.position, e.department, e.location, e.salary, e.joining_date
      ORDER BY e.id
    `);

    // Get attachments for all employees
    const [attachmentRows] = await pool.execute(`
      SELECT 
        employee_id,
        filename,
        original_name,
        file_size,
        mime_type,
        file_path,
        uploaded_at
      FROM attachments
      ORDER BY uploaded_at DESC
    `);

    // Group attachments by employee_id
    const attachmentsByEmployee = {};
    attachmentRows.forEach(attachment => {
      if (!attachmentsByEmployee[attachment.employee_id]) {
        attachmentsByEmployee[attachment.employee_id] = [];
      }
      attachmentsByEmployee[attachment.employee_id].push({
        filename: attachment.filename,
        originalName: attachment.original_name,
        size: attachment.file_size,
        mimetype: attachment.mime_type,
        url: `/uploads/${attachment.filename}`,
        uploadedAt: attachment.uploaded_at
      });
    });

    // Process the subjects JSON and calculate overall performance
    const employees = rows.map(emp => {
      let subjects = emp.subjects || [];
      subjects = subjects.filter(s => s !== null);
      
      // Calculate overall performance
      let overallScore = 0;
      if (subjects.length > 0) {
        const totalMarks = subjects.reduce((sum, s) => sum + s.marks, 0);
        const maxMarks = subjects.reduce((sum, s) => sum + s.total, 0);
        overallScore = Math.round((totalMarks / maxMarks) * 100);
      }
      
      return {
        id: emp.id,
        name: emp.name,
        employeeId: emp.employee_id,
        email: emp.email,
        position: emp.position,
        department: emp.department,
        location: emp.location,
        salary: emp.salary,
        joiningDate: emp.joining_date,
        subjects: subjects,
        overallScore: overallScore,
        attachments: attachmentsByEmployee[emp.id] || []
      };
    });
    
    res.json(employees);
  } catch (error) {
    console.error('Error fetching employees:', error);
    res.status(500).json({ error: 'Failed to fetch employees' });
  }
});

// GET single employee
app.get('/api/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(`
      SELECT 
        e.id,
        e.name,
        e.email,
        e.position,
        e.department,
        e.salary,
        e.joining_date,
        GROUP_CONCAT(s.subject_name) as subjects
      FROM employees e
      LEFT JOIN subjects s ON e.id = s.employee_id
      WHERE e.id = ?
      GROUP BY e.id
    `, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    const employee = {
      ...rows[0],
      subjects: rows[0].subjects ? rows[0].subjects.split(',') : []
    };
    
    res.json(employee);
  } catch (error) {
    console.error('Error fetching employee:', error);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// POST new employee
app.post('/api/employees', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { name, employeeId, email, position, department, location, subjects } = req.body;
    
    // Insert employee
    const [result] = await connection.execute(
      'INSERT INTO employees (name, employee_id, email, position, department, location) VALUES (?, ?, ?, ?, ?, ?)',
      [name, employeeId, email, position, department, location]
    );
    
    const newEmployeeId = result.insertId;
    
    // Insert subjects
    if (subjects && subjects.length > 0) {
      for (const subject of subjects) {
        await connection.execute(
          'INSERT INTO subjects (employee_id, subject_name, marks_obtained, total_marks) VALUES (?, ?, ?, ?)',
          [newEmployeeId, subject.name, subject.marks, subject.total || 100]
        );
      }
    }
    
    await connection.commit();
    
    res.status(201).json({ 
      id: newEmployeeId, 
      message: 'Employee created successfully' 
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating employee:', error);
    res.status(500).json({ error: 'Failed to create employee' });
  } finally {
    connection.release();
  }
});

// PUT update employee
app.put('/api/employees/:id', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    const { name, email, position, department, location, subjects } = req.body;
    
    // Update employee
    await connection.execute(
      'UPDATE employees SET name = ?, email = ?, position = ?, department = ?, location = ? WHERE id = ?',
      [name, email, position, department, location, id]
    );
    
    // Delete existing subjects
    await connection.execute('DELETE FROM subjects WHERE employee_id = ?', [id]);
    
    // Insert new subjects
    if (subjects && subjects.length > 0) {
      for (const subject of subjects) {
        await connection.execute(
          'INSERT INTO subjects (employee_id, subject_name, marks_obtained, total_marks) VALUES (?, ?, ?, ?)',
          [id, subject.name, subject.marks, subject.total || 100]
        );
      }
    }
    
    await connection.commit();
    
    res.json({ message: 'Employee updated successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error updating employee:', error);
    res.status(500).json({ error: 'Failed to update employee' });
  } finally {
    connection.release();
  }
});

// DELETE employee
app.delete('/api/employees/:id', async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { id } = req.params;
    
    // Delete subjects first (foreign key constraint)
    await connection.execute('DELETE FROM subjects WHERE employee_id = ?', [id]);
    
    // Delete employee
    const [result] = await connection.execute('DELETE FROM employees WHERE id = ?', [id]);
    
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    await connection.commit();
    
    res.json({ message: 'Employee deleted successfully' });
  } catch (error) {
    await connection.rollback();
    console.error('Error deleting employee:', error);
    res.status(500).json({ error: 'Failed to delete employee' });
  } finally {
    connection.release();
  }
});

// File upload endpoint
app.post('/api/upload/:employeeId', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { employeeId } = req.params;
    
    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
      path: req.file.path,
      url: `/uploads/${req.file.filename}`
    };

    // Save attachment info to database
    await pool.execute(
      'INSERT INTO attachments (employee_id, filename, original_name, file_size, mime_type, file_path) VALUES (?, ?, ?, ?, ?, ?)',
      [employeeId, fileInfo.filename, fileInfo.originalName, fileInfo.size, fileInfo.mimetype, fileInfo.path]
    );

    res.json({ 
      message: 'File uploaded successfully',
      file: fileInfo
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

// Delete file endpoint
app.delete('/api/upload/:employeeId/:filename', async (req, res) => {
  try {
    const { filename, employeeId } = req.params;
    const filePath = path.join(__dirname, 'uploads', filename);
    
    // Remove from database first
    await pool.execute(
      'DELETE FROM attachments WHERE employee_id = ? AND filename = ?',
      [employeeId, filename]
    );
    
    // Then remove file from disk
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  await testConnection();
});

module.exports = app;