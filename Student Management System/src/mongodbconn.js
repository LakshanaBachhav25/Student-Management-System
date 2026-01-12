const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/database1", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => {
    console.log("MongoDB connected");
})
.catch((error) => {
    console.log("Failed to connect to MongoDB", error);
});

// User schema for login
const LoginSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
    },
    password: {
        type: String,
        required: true,
    },
});

// Student schema for adding students
const studentSchema = new mongoose.Schema({
    roll_no: {
        type: Number,
        required: true,
    },
    name: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    contact_no: {
        type: Number,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
});

const login = mongoose.model("login", LoginSchema);
const student = mongoose.model("student", studentSchema);

module.exports = { login, student };
