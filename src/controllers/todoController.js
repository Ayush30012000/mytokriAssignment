const Todo = require('../models/Todo');
const logActivity = require('../utils/activityLogger');

// Create Todo
exports.createTodo = async (req, res) => {
    try {
        const { title, description, priority, dependencies } = req.body;

        // Validate dependencies
        if (dependencies && dependencies.length > 0) {
            const validDeps = await Todo.find({
                _id: { $in: dependencies },
                user: req.user.id
            });
            if (validDeps.length !== dependencies.length) {
                return res.status(400).json({ message: 'Invalid dependencies' });
            }
        }

        const newTodo = new Todo({
            user: req.user.id,
            title,
            description,
            priority,
            dependencies
        });

        const todo = await newTodo.save();

        // Log Activity
        await logActivity(req.user.id, 'CREATED_TODO', { todoId: todo._id, title: todo.title });

        res.status(201).json(todo);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Todos
exports.getTodos = async (req, res) => {
    try {
        const { status, priority, page = 1, limit = 10 } = req.query;
        const query = { user: req.user.id };

        if (status) query.status = status;
        if (priority) query.priority = priority;

        const todos = await Todo.find(query)
            .populate('dependencies', 'title status')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Todo.countDocuments(query);

        res.json({
            todos,
            totalPages: Math.ceil(count / limit),
            currentPage: page
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// Get Single Todo
exports.getTodoById = async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id).populate('dependencies', 'title status');
        if (!todo) return res.status(404).json({ message: 'Todo not found' });

        if (todo.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(todo);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Todo not found' });
        res.status(500).send('Server Error');
    }
};

// Update Todo
exports.updateTodo = async (req, res) => {
    try {
        const { title, description, priority, status, dependencies } = req.body;
        let todo = await Todo.findById(req.params.id);

        if (!todo) return res.status(404).json({ message: 'Todo not found' });

        if (todo.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Check dependencies if status is changing to Completed
        if (status === 'Completed' && todo.status !== 'Completed') {
            // Use current dependencies if not provided in update, or new ones if provided
            const currentDeps = dependencies || todo.dependencies;

            if (currentDeps && currentDeps.length > 0) {
                const incompleteDeps = await Todo.find({
                    _id: { $in: currentDeps },
                    status: 'Pending'
                });

                if (incompleteDeps.length > 0) {
                    return res.status(400).json({
                        message: 'Cannot complete task. Dependencies are not finished.',
                        incompleteDependencies: incompleteDeps.map(d => d._id)
                    });
                }
            }
        }

        // If updating dependencies, validate them
        if (dependencies) {
            const validDeps = await Todo.find({
                _id: { $in: dependencies },
                user: req.user.id
            });
            if (validDeps.length !== dependencies.length) {
                return res.status(400).json({ message: 'Invalid dependencies' });
            }
            // Prevent circular dependency (simple check: cannot depend on self)
            if (dependencies.includes(req.params.id)) {
                return res.status(400).json({ message: 'Cannot depend on self' });
            }
        }

        todo = await Todo.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });

        // Log Activity
        await logActivity(req.user.id, 'UPDATED_TODO', { todoId: todo._id, updates: req.body });

        res.json(todo);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Todo not found' });
        res.status(500).send('Server Error');
    }
};

// Delete Todo
exports.deleteTodo = async (req, res) => {
    try {
        const todo = await Todo.findById(req.params.id);

        if (!todo) return res.status(404).json({ message: 'Todo not found' });

        if (todo.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await Todo.findByIdAndDelete(req.params.id);

        // Log Activity
        await logActivity(req.user.id, 'DELETED_TODO', { todoId: req.params.id });

        res.json({ message: 'Todo removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Todo not found' });
        res.status(500).send('Server Error');
    }
};
