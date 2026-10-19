const asyncHandler = require("express-async-handler");
const Task = require("../models/Task");
const { isFirebaseConfigured } = require("../config/firebase");
const taskRepository = require("../infrastructure/firestore/taskRepository");

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.status(200).json(tasks);
});

// @desc    Set task
// @route   POST /api/tasks
// @access  Private
const createTask = asyncHandler(async (req, res) => {
  if (!req.body.title) {
    res.status(400);
    throw new Error("Please add a text field");
  }

  const task = await Task.create({
    title: req.body.title,
    description: req.body.description,
    priority: req.body.priority,
    estimatedPomodoros: req.body.estimatedPomodoros,
    category: req.body.category,
    deadline: req.body.deadline,
    dueDate: req.body.dueDate,
    isAllDay: req.body.isAllDay,
    user: req.user._id,
  });

  if (isFirebaseConfigured) {
    taskRepository
      .createTask({
        id: task._id.toString(),
        userId: req.user._id.toString(),
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        completedPomodoros: task.completedPomodoros,
        category: task.category,
        dueDate: task.dueDate,
        createdAt: task.createdAt,
      })
      .catch((err) => console.warn("[FirestoreSync] Task create failed:", err.message));
  }

  res.status(200).json(task);
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }
  if (task.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("User not authorized");
  }

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
  });

  if (isFirebaseConfigured) {
    taskRepository
      .updateTask(req.params.id, req.body)
      .catch((err) => console.warn("[FirestoreSync] Task update failed:", err.message));
  }

  res.status(200).json(updatedTask);
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    res.status(404);
    throw new Error("Task not found");
  }

  if (!req.user) {
    res.status(401);
    throw new Error("User not found");
  }
  if (task.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("User not authorized");
  }

  await task.deleteOne();

  if (isFirebaseConfigured) {
    taskRepository
      .deleteTask(req.params.id)
      .catch((err) => console.warn("[FirestoreSync] Task delete failed:", err.message));
  }

  res.status(200).json({ id: req.params.id });
});

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};

