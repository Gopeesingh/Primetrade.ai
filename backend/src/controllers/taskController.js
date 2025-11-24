import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { Task } from '../models/Task.js';

// Create Task
export const createTask = asyncHandler(async (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  if (!title?.trim()) {
    throw new ApiError(400, 'Task title is required');
  }

  const task = await Task.create({
    title,
    description: description || '',
    owner: req.user._id,
    priority: priority || 'medium',
    dueDate: dueDate || null,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, task, 'Task created successfully'));
});

// Get All Tasks
export const getAllTasks = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ owner: req.user._id })
    .populate('owner', 'username fullName avatar')
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, tasks, 'Tasks fetched successfully'));
});

// Get Task by ID
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId)
    .populate('owner', 'username fullName avatar');

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (task.owner._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to access this task');
  }

  return res
    .status(200)
    .json(new ApiResponse(200, task, 'Task fetched successfully'));
});

// Update Task
export const updateTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, completed } = req.body;
  const taskId = req.params.taskId;

  const task = await Task.findById(taskId);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (task.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to update this task');
  }

  const updatedTask = await Task.findByIdAndUpdate(
    taskId,
    {
      $set: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(status && { status }),
        ...(priority && { priority }),
        ...(dueDate !== undefined && { dueDate }),
        ...(completed !== undefined && { completed }),
      },
    },
    { new: true }
  ).populate('owner', 'username fullName avatar');

  return res
    .status(200)
    .json(new ApiResponse(200, updatedTask, 'Task updated successfully'));
});

// Delete Task
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.taskId);

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (task.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to delete this task');
  }

  await Task.findByIdAndDelete(req.params.taskId);

  return res
    .status(200)
    .json(new ApiResponse(200, {}, 'Task deleted successfully'));
});

// Search Tasks
export const searchTasks = asyncHandler(async (req, res) => {
  const { q, status, priority } = req.query;

  const filter = { owner: req.user._id };

  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
    ];
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const tasks = await Task.find(filter)
    .populate('owner', 'username fullName avatar')
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, tasks, 'Tasks searched successfully'));
});