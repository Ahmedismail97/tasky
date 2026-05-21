require("dotenv").config();
const mongoose = require("mongoose");
const Task = require("./models/Task");

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/tasky";

const sampleTasks = [
  { title: "Finish tasks", completed: false },
  { title: "Submit Tax Form", completed: false },
  { title: "Test all CRUD endpoints", completed: true },
  { title: "Push to GitHub", completed: false },
];

(async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    await Task.deleteMany({});
    await Task.insertMany(sampleTasks);
    console.log(`✓ Seeded ${sampleTasks.length} tasks`);
    await mongoose.disconnect();
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exit(1);
  }
})();
