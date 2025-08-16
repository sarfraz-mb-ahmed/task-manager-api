// routes/taskRoutes.js

const express = require('express');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/authMiddleware');
const Task = require('../models/Task');

const router = express.Router();

// --- Validation Rules for Creating a Task ---
const createTaskValidationRules = [
  body('title').notEmpty().withMessage('Title is required').isLength({ min: 3 }).withMessage('Title must be at least 3 characters long').trim(),
  body('completed').optional().isBoolean().withMessage('Completed must be a boolean value')
];

// --- Validation Rules for Updating a Task (More flexible) ---
const updateTaskValidationRules = [
    body('title').optional().isLength({ min: 3 }).withMessage('Title must be at least 3 characters long').trim(),
    body('completed').optional().isBoolean().withMessage('Completed must be a boolean value')
];

// Apply authentication middleware to all routes in this file
router.use(authMiddleware);

// --- Create a new task: POST /api/tasks ---
router.post('/', createTaskValidationRules, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, completed } = req.body;

  try {
    const newTask = new Task({
      title,
      completed,
      user: req.user.id
    });

    const task = await newTask.save();
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

// --- Get all tasks for the logged-in user: GET /api/tasks ---
router.get('/', async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

// --- Get a specific task by ID: GET /api/tasks/:id ---
router.get('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    if (error.kind === 'ObjectId') {
        return res.status(404).json({ message: 'Task not found' });
    }
    next(error);
  }
});

// --- Update a task: PUT /api/tasks/:id ---
router.put('/:id', updateTaskValidationRules, async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { title, completed } = req.body;
    const updatedFields = {};
    if (title) updatedFields.title = title;
    if (completed !== undefined) updatedFields.completed = completed;


    try {
        let task = await Task.findOne({ _id: req.params.id, user: req.user.id });

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        task = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: updatedFields },
            { new: true }
        );

        res.json(task);
    } catch (error) {
        if (error.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Task not found' });
        }
        next(error);
    }
});


// --- Delete a task: DELETE /api/tasks/:id ---
router.delete('/:id', async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({ message: 'Task removed successfully' });
  } catch (error) {
    if (error.kind === 'ObjectId') {
        return res.status(404).json({ message: 'Task not found' });
    }
    next(error);
  }
});


module.exports = router;
