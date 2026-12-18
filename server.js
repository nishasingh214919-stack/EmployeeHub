
const express = require('express');

const cors = require('cors');

const pool = require('./db');
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    // cors: {
    //     origin: "http://localhost:5173",
    //     methods: ["GET", "POST", "PUT", "DELETE"]
    // }
    cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"]
}
});

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});
// app.use(cors());
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json());

// const PORT = 5000;

pool.connect()
    .then(client => {
        console.log('PostgreSQL Connected Successfully!');
        client.release();
    })
    .catch(error => {
        console.log('Database Connection Error:', error.message);
    });

// Employee data
// const employees = [
//     {
//         id: 1,
//         name: "Nisha",
//         department: "IT"
//     },
//     {
//         id: 2,
//         name: "Rahul",
//         department: "HR"
//     },
//     {
//         id: 3,
//         name: "Priya",
//         department: "Finance"
//     }
// ];


// Create first API
app.get('/', (req, res) => {
    res.send('Welcome to EmployeeHub Backend!');
});

// Get all employees API
// app.get('/api/employees', (req, res) => {
//     res.status(200).json(employees);
// });

// Get all employees API
app.get('/api/employees', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM employees ORDER BY id ASC'
        );

        res.status(200).json(result.rows);

    } catch (error) {
        console.error('Error fetching employees:', error.message);

        res.status(500).json({
            message: 'Failed to fetch employees'
        });
    }
});


// Create Employee API
// app.post('/api/employees', (req, res) => {

//     // Get data from request body
//     const { name, department } = req.body;

//     // Create new employee
//     const newEmployee = {
//         id: employees.length + 1,
//         name: name,
//         department: department
//     };

//     // Add employee to array
//     employees.push(newEmployee);

//     // Send response
//     res.status(201).json({
//         message: "Employee created successfully",
//         employee: newEmployee
//     });
// });

// Create Employee API
app.post('/api/employees', async (req, res) => {

    try {
        // Get data from request body
        const { name, department } = req.body;

        if (!name || !department || !name.trim() || !department.trim()) {
            return res.status(400).json({
                message: 'Name and department cannot be empty'
            });
        }

        const employeeName = name.trim();
        const employeeDepartment = department.trim();

        // Insert employee into database
        const result = await pool.query(
            'INSERT INTO employees (name, department) VALUES ($1, $2) RETURNING *',
            // [name, department]
            [employeeName, employeeDepartment]
        );

        console.log("Emitting employee event:", result.rows[0]);
        // Send real-time event
        io.emit("employee-added", result.rows[0]);

        // Send response
        res.status(201).json({
            message: "Employee created successfully",
            employee: result.rows[0]
        });

    } catch (error) {
        console.error('Error creating employee:', error.message);

        res.status(500).json({
            message: 'Failed to create employee'
        });
    }
});


// PUT API - Update Employee
// app.put('/api/employees/:id', (req, res) => {

//     // Get employee ID from URL
//     const id = Number(req.params.id);

//     // Find employee using ID
//     const employee = employees.find(emp => emp.id === id);

//     // Check if employee exists
//     if (!employee) {
//         return res.status(404).json({
//             message: "Employee not found"
//         });
//     }

//     // Get updated data
//     const { name, department } = req.body;

//     // Update employee
//     employee.name = name;
//     employee.department = department;

//     // Send response
//     res.status(200).json({
//         message: "Employee updated successfully",
//         employee: employee
//     });
// });

// PUT API - Update Employee
app.put('/api/employees/:id', async (req, res) => {

    try {
        // Get employee ID from URL
        const id = Number(req.params.id);

        // Get updated data from request body
        const { name, department } = req.body;

        if (!name || !department || !name.trim() || !department.trim()) {
            return res.status(400).json({
                message: 'Name and department cannot be empty'
            });
        }

        // Update employee in database
        const result = await pool.query(
            'UPDATE employees SET name = $1, department = $2 WHERE id = $3 RETURNING *',
            // [name, department, id]
            [name.trim(), department.trim(), id]

        );

        // Check if employee exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }

        // console.log("Emitting update event:", result.rows[0]);
        // Send real-time update event
        // io.emit("employee-updated", result.rows[0]);

        // Send response
        res.status(200).json({
            message: 'Employee updated successfully',
            employee: result.rows[0]
        });

    } catch (error) {
        console.error('Error updating employee:', error.message);

        res.status(500).json({
            message: 'Failed to update employee'
        });
    }
});

// DELETE API - Delete Employee
// app.delete('/api/employees/:id', (req, res) => {

//     // Get employee ID from URL
//     const id = Number(req.params.id);

//     // Find employee index
//     const employeeIndex = employees.findIndex(
//         emp => emp.id === id
//     );

//     // Check if employee exists
//     if (employeeIndex === -1) {
//         return res.status(404).json({
//             message: "Employee not found"
//         });
//     }

//     // Remove employee from array
//     const deletedEmployee = employees.splice(employeeIndex, 1);

//     // Send response
//     res.status(200).json({
//         message: "Employee deleted successfully",
//         employee: deletedEmployee[0]
//     });
// });


// DELETE API - Delete Employee
app.delete('/api/employees/:id', async (req, res) => {

    try {
        // Get employee ID from URL
        const id = Number(req.params.id);

        // Delete employee from database
        const result = await pool.query(
            'DELETE FROM employees WHERE id = $1 RETURNING *',
            [id]
        );

        // Check if employee exists
        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Employee not found'
            });
        }


        // Send real-time delete event
        // io.emit("employee-deleted", result.rows[0].id);



        // Send response
        res.status(200).json({
            message: 'Employee deleted successfully',
            employee: result.rows[0]
        });

    } catch (error) {
        console.error('Error deleting employee:', error.message);

        res.status(500).json({
            message: 'Failed to delete employee'
        });
    }
});

// Start server
// app.listen(PORT, () => {
//     console.log(`Server is running at http://localhost:${PORT}`);
//     console.log(`Employee API: http://localhost:${PORT}/api/employees`);
// });

// server.listen(5000, () => {
//     console.log("Server running on port 5000");
// });

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});