const express = require("express");
const app = express();
const path = require("path");
const hbs = require("hbs");
const { login, student } = require("./mongodbconn");  // Import User and Student collections

// Path to templates
const templatePath = path.join(__dirname, '../templates');

// Serve static files from the "public" directory
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Set view engine to hbs and set views path
app.set("view engine", "hbs");
app.set("views", templatePath);

// Route for login page
app.get("/", (req, res) => {
    res.render("login");  // Renders login.hbs
});

app.get('/students', (req, res) => {
    res.render('students');
});

app.get('/about', (req, res) => {
    res.render('about');
});

app.get('/home', (req, res) => {
    res.render('home');
});

app.get('/faculty', (req, res) => {
    res.render('faculty');
});

app.get('/student-team', (req, res) => {
    res.render('student-team');
});


// Handle login form submission
app.post("/login", async (req, res) => {
    try {
        // Find the user in the database by email
        const check = await login.findOne({ email: req.body.email });
        
        // If the email exists, check the password
        if (check && check.password === req.body.password) {
            res.render("home");  // Render home.hbs if credentials match
        } else {
            res.send("Wrong email or password");  // Send error message if password is incorrect
        }
    } catch (error) {
        res.send("Error during login. Please try again.");
    }
});


app.post("/addstudent", async (req, res) => {
    try {
        // Create a student data object from form input
        const data = {
            roll_no: req.body.roll_no,
            name: req.body.name,
            address: req.body.address,
            contact_no: req.body.contact_no,
            email: req.body.email
        };

        // Check for existing student by Roll No (optional, but useful to avoid duplicates)
        const existingStudent = await student.findOne({ roll_no: req.body.roll_no });
        if (existingStudent) {
            return res.render("students", { addmessage: "Student with this Roll No already exists." });
        }

        // Insert the student data into the Student collection
        await student.create(data);

        // Sending a success message
        res.render("students", { addmessage: `Student data added successfully.` });
    } catch (error) {
        console.log("Error adding student: ", error);
        res.status(500).render("students", { addmessage: "Failed to add student. Please try again." });
    }
});


// Handle student search
app.post("/searchstudent", async (req, res) => {
    try {
        const roll_no = req.body.roll_no;

        // Find the student in the database
        const studentData = await student.findOne({ roll_no: roll_no });

        if (studentData) {
            // If student found, render the student details
            res.render("students", { student: studentData });
        } else {
            // If no student found, render a message
            res.render("students", { searchmessage: "Student not found" });
        }
    } catch (error) {
        console.error("Error searching student:", error);
        res.status(500).send("Error searching student.");
    }
});



// Handle student deletion
app.post("/deletestudent", async (req, res) => {
    try {
        const roll_no = req.body.roll_no;

        // Delete the student from the database
        const result = await student.findOneAndDelete({ roll_no: roll_no, });

        if (result) {
            res.render("students", { deletemessage: `Student with Roll No ${roll_no} has been deleted.` });
        } else {
            res.render("students", { deletemessage: "Student not found or already deleted." });
        }
    } catch (error) {
        console.error("Error deleting student:", error);
        res.status(500).send("Error deleting student.");
    }
});

// Search for student to modify
app.post("/searchstudentformodify", async (req, res) => {
    try {
        const roll_no = req.body.roll_no;

        // Find the student in the database
        const studentToModify = await student.findOne({ roll_no: roll_no });

        if (studentToModify) {
            // Render the modify student form with student data pre-filled
            res.render("students", { studentToModify: studentToModify });
        } else {
            // If student not found, show message
            res.render("students", { modifymessage: "Student not found for modification" });
        }
    } catch (error) {
        console.error("Error searching student for modification:", error);
        res.status(500).send("Error searching student.");
    }
});


// Modify student details
app.post("/modifystudent", async (req, res) => {
    try {
        const roll_no = req.body.roll_no;

        // Find the student by roll_no and update their details
        const updatedStudent = await student.findOneAndUpdate(
            { roll_no: roll_no },  // Find student by roll number
            {
                name: req.body.name,
                address: req.body.address,
                contact_no: req.body.contact_no,
                email: req.body.email
            },
            { new: true }  // Return the updated document
        );

        if (updatedStudent) {
            // Render the updated student data or a success message
            res.render("students", { modifymessage: "Student details updated successfully", studentToModify: updatedStudent });
        } else {
            // If no student found
            res.render("students", { modifymessage: "Student not found for update" });
        }
    } catch (error) {
        console.error("Error updating student:", error);
        res.status(500).send("Error updating student.");
    }
});

// Start the server
app.listen(3001, () => {
    console.log("Server running on port 3001");
});
