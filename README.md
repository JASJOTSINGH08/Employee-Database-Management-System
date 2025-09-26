# Employee Database Management System

A full-stack web application for managing employee data with a React frontend and Express.js backend connected to MySQL database.

## Features

- ✨ **Modern UI**: Clean, responsive design with dark/light mode toggle
- 📊 **Analytics Dashboard**: Interactive charts showing employee statistics
- 👥 **Employee Management**: Full CRUD operations for employee data
- 🎯 **Subject Tracking**: Manage employee skills and subjects
- 🌙 **Dark Mode**: Smooth theme switching with persistent preferences
- 📱 **Responsive Design**: Works on desktop, tablet, and mobile devices
- 🔄 **Real-time Updates**: Live data synchronization with backend

## Tech Stack

### Frontend
- React 18 with Hooks
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for data visualization
- Axios for API communication

### Backend
- Node.js with Express.js
- MySQL database
- Connection pooling for performance
- Transaction-based operations
- CORS enabled for cross-origin requests

## Prerequisites

Before running this application, make sure you have:

1. **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
2. **MySQL** (v8.0 or higher) - [Download here](https://dev.mysql.com/downloads/)
3. **npm** or **yarn** package manager

## Database Setup

1. **Install and start MySQL server**
   - Make sure MySQL is running on your system
   - Default port should be 3306

2. **Create the database and tables**
   - Open MySQL command line or MySQL Workbench
   - Run the SQL script provided in `database_setup.sql`:
   ```sql
   source /path/to/your/project/database_setup.sql
   ```
   
   Or manually execute the contents of `database_setup.sql`

3. **Configure database connection**
   - Open `server.js`
   - Update the database configuration:
   ```javascript
   const dbConfig = {
     host: 'localhost',
     user: 'root',
     password: 'your_mysql_password', // Add your MySQL password
     database: 'employee_db',
     // ... other config
   };
   ```

## Installation & Setup

1. **Clone and navigate to the project**
   ```bash
   cd "path/to/employee_database"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the backend server**
   ```bash
   node server.js
   ```
   - Backend will run on http://localhost:5000
   - You should see "Database connected successfully" if MySQL is configured correctly

4. **Start the frontend (in a new terminal)**
   ```bash
   npm start
   ```
   - Frontend will run on http://localhost:3000
   - The app will automatically open in your browser

## Usage

### Employee Management
- **View Employees**: Browse all employees in a card-based layout
- **Add Employee**: Click "Add Employee" to create new employee records
- **Edit Employee**: Click the edit icon on any employee card
- **Delete Employee**: Click the delete icon (with confirmation)
- **Search**: Use the search bar to find employees by name, email, or department

### Analytics Dashboard
- **Department Distribution**: Pie chart showing employee count by department
- **Salary Analysis**: Bar chart displaying salary ranges
- **Monthly Trends**: Line chart showing hiring trends over time
- **Toggle Views**: Switch between different chart types and metrics

### Dark Mode
- **Theme Toggle**: Click the moon/sun icon in the navigation bar
- **Persistent Storage**: Your theme preference is saved automatically
- **System Integration**: Respects your system's dark mode preference on first visit

## Project Structure

```
employee_database/
├── public/                 # Static assets
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── ChartCard.jsx
│   │   ├── EditModal.jsx
│   │   ├── EmployeeCard.jsx
│   │   └── Navbar.jsx
│   ├── pages/            # Main page components
│   │   ├── AnalyticsDashboard.jsx
│   │   └── EmployeeDatabase.jsx
│   ├── utils/            # Utility functions and API
│   │   ├── api.js
│   │   └── motion.js
│   ├── data/             # Sample data (legacy)
│   │   └── employeeData.js
│   └── context/          # React Context providers
│       └── DarkModeContext.jsx
├── server.js             # Express backend server
├── database_setup.sql    # MySQL database schema
└── package.json          # Dependencies and scripts
```

## API Endpoints

- `GET /api/employees` - Fetch all employees
- `GET /api/employees/:id` - Fetch single employee
- `POST /api/employees` - Create new employee
- `PUT /api/employees/:id` - Update employee
- `DELETE /api/employees/:id` - Delete employee
- `GET /api/health` - Health check

## Troubleshooting

### Database Connection Issues
- Ensure MySQL is running and accessible
- Check username/password in `server.js`
- Verify database `employee_db` exists
- Check firewall settings for port 3306

### Port Conflicts
- Frontend default: http://localhost:3000
- Backend default: http://localhost:5000
- Change ports in the respective configuration files if needed

### Missing Dependencies
```bash
npm install
```

### CORS Issues
- Backend includes CORS middleware
- Check API_BASE_URL in frontend if needed

## Development

To contribute to this project:

1. Make sure all dependencies are installed
2. Follow the existing code style and structure
3. Test both frontend and backend functionality
4. Ensure database operations work correctly

## License

This project is for educational purposes.

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
