const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createTodo, getTodos, getTodoById, updateTodo, deleteTodo } = require('../controllers/todoController');

// Todo Routes
router.post('/', auth, createTodo);
// Get all todos
router.get('/', auth, getTodos);
// Get todo by id
router.get('/:id', auth, getTodoById);
// Update todo
router.put('/:id', auth, updateTodo);
// Delete todo
router.delete('/:id', auth, deleteTodo);

module.exports = router;
