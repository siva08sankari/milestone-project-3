// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require('cors');

const app = express();
const PORT = 5000;

// 2. JSON Middleware
app.use(express.json());

// 3. Connect to MongoDB
mongoose.connect("mongodb+srv://sivasankariskmmvv_db_user:8EOryO9dQ6jgytc4@cluster0.hql9wym.mongodb.net/task_management")
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true // Include only if sending cookies or Authorization headers
}));


// 4. Create Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, {
    timestamps: true
});

// 5. Create Task Model
const Task = mongoose.model("Task", taskSchema);


// 6. Health Check
app.get("/", (req, res) => {
    res.send("Task Management app is running successfully with MongoDB.");
});


// 7. Add Task
app.post("/task", async (req, res) => {
    const task = new Task(req.body);
    const result = await task.save();

    console.log(result);
    res.send("Task saved successfully");
});


// 8. Fetch All Tasks
app.get("/task", async (req, res) => {
    const output = await Task.find();
    res.send(output);
});


// 9. Fetch Task by ID
app.get("/task/:id", async (req, res) => {
    const task = await Task.findById(req.params.id);

    if (!task) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    res.send(task);
});



// 10. Delete Task by ID
app.delete("/task/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

//11. PATCH task by ID
app.patch("/task/:id", async(req,res)=>{
    //update the record based on the id, new data will be available in the request body
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, {$set: req.body},
{new: true});
try{
if (!updatedTask) {
            return res.status(404).json({
                error: "Task not found"
            });
        }
        console.log(updatedTask);
        res.status(200).json({
            message: "Task updated successfully"

        });

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }



});

//12. Get by status using request params -  /tasks?status=Pending

// Get tasks by status using query parameters


app.get("/taskbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                error: "Missing required query parameter: status"
            });
        }

        const result = await Task.find({ status: status }); //where status=incomingValue
        console.log("Filtered tasks:", result);

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
//13. Get by priority using request params -  /tasks?priority=High

app.get("/taskbyPriority", async (req, res) => {
    try {
        const priority = req.query.priority;

        if (!priority) {
            return res.status(400).json({
                error: "Missing required query parameter:"+priority
            });
        }

        const result = await Task.find({ priority: priority });
        console.log("Filtered tasks:", result);

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//14,15. Sorting of tasks based on createdAt ascending and descending

app.get('/taskSort', async (req, res) => {
    try {
        let task;

        if (req.query.sort === 'latest') {
            task = await Task.find().sort({ createdAt: -1 });
        }
        if(req.query.sort === 'oldest'){
            task = await Task.find().sort({createdAt : 1});
        }

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 15. Fetch a Count of no of documents in tasks collection
app.get("/taskStats", async (req, res) => {
    const output = await Task.countDocuments();
    res.json(output);
});
// 16. Limit, Skip the documents by n 
app.get("/taskLimit", async (req, res) => {
    try {
        const limit = Number(req.query.limit) || 5;

        const task = await Task.find().limit(limit);
        //const tasks = await Task.find().skip(skip);
        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
