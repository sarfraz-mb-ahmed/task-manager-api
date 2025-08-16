// models/Task.js

const mongoose = require('mongoose');

// --- Task Schema Definition ---
const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters long']
  },
  completed: {
    type: Boolean,
    default: false
  },
  // --- User Association ---
  // This creates a reference to the User model.
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // The model to use for the reference
    required: true
  }
}, {
  timestamps: true // Automatically add createdAt and updatedAt fields
});

// --- Create and Export the Model ---
const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
