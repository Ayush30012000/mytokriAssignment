# To-Do API with Dependencies & Activity Tracking

A Node.js/Express.js backend API for managing to-dos with priorities, dependencies, and comprehensive activity tracking. Built with MongoDB, JWT authentication, and documented with Swagger/OpenAPI.

## Features

- **Authentication**: Secure user registration and login with JWT tokens and bcrypt password hashing
- **To-Do Management**: 
  - Create, read, update, and delete to-dos
  - Priority levels (Low, Medium, High)
  - **Dependency System**: Tasks cannot be completed until all dependencies are finished
- **Activity Tracking**: Automatic logging of all user actions (create, update, delete)
- **API Documentation**: Interactive Swagger UI for testing endpoints

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)

## Project Structure

```
Assignment/
├── server.js                 # Main application entry point
├── .env                      # Environment variables
├── verify.js                 # Automated verification script
├── src/
│   ├── config/
│   │   └── db.js            # MongoDB connection
│   ├── models/
│   │   ├── User.js          # User schema
│   │   ├── Todo.js          # Todo schema with dependencies
│   │   └── ActivityLog.js   # Activity log schema
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── todoController.js
│   │   └── activityController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── todos.js
│   │   └── activity.js
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   └── utils/
│       └── activityLogger.js # Activity logging helper
```

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Assignment
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/todo-dependencies-db
   JWT_SECRET=your_secret_key_here
   ```

4. **Ensure MongoDB is running**
   ```bash
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Or run manually
   mongod
   ```

## Usage

### Start the Server

```bash
node server.js
```

The server will start on `http://localhost:3000`

### Access API Documentation

Open your browser and navigate to:
```
http://localhost:3000/api-docs
```

This provides an interactive Swagger UI where you can test all endpoints.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT token |

### To-Dos (Protected Routes)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/todos` | Create a new to-do |
| GET | `/api/todos` | Get all to-dos (with filters) |
| GET | `/api/todos/:id` | Get a specific to-do |
| PUT | `/api/todos/:id` | Update a to-do |
| DELETE | `/api/todos/:id` | Delete a to-do |

### Activity Logs (Protected Routes)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/activity` | Get user activity history |

## Testing

### Automated Verification

Run the verification script to test all features:

```bash
# In one terminal, start the server
node server.js

# In another terminal, run verification
node verify.js
```

The verification script tests:
- ✅ User registration and authentication
- ✅ To-do creation with dependencies
- ✅ Dependency enforcement (blocking completion when dependencies are pending)
- ✅ Successful completion after dependencies are met
- ✅ Activity logging for all actions

### Manual Testing with Swagger

1. Start the server: `node server.js`
2. Open `http://localhost:3000/api-docs`
3. Register a user via `/api/auth/register`
4. Login via `/api/auth/login` and copy the token
5. Click "Authorize" button and enter: `Bearer <your-token>`
6. Test the protected endpoints

### Example: Testing Dependencies

1. **Register and Login** to get a JWT token
2. **Create Task A**:
   ```json
   POST /api/todos
   {
     "title": "Task A",
     "priority": "High"
   }
   ```
3. **Create Task B** (depends on Task A):
   ```json
   POST /api/todos
   {
     "title": "Task B",
     "priority": "Medium",
     "dependencies": ["<task-a-id>"]
   }
   ```
4. **Try to complete Task B** (should fail):
   ```json
   PUT /api/todos/<task-b-id>
   {
     "status": "Completed"
   }
   ```
   Response: `400 - Cannot complete task. Dependencies are not finished.`

5. **Complete Task A**:
   ```json
   PUT /api/todos/<task-a-id>
   {
     "status": "Completed"
   }
   ```

6. **Complete Task B** (should succeed):
   ```json
   PUT /api/todos/<task-b-id>
   {
     "status": "Completed"
   }
   ```
   Response: `200 - Success`

## Key Features Explained

### Dependency Enforcement

The API enforces a strict dependency system:
- When creating a to-do, you can specify other to-do IDs as dependencies
- A to-do with status `Pending` **cannot** be marked as `Completed` if any of its dependencies are still `Pending`
- The API validates dependencies on both creation and update
- Prevents circular dependencies (a task cannot depend on itself)

### Activity Logging

All user actions are automatically logged:
- `CREATED_TODO`: When a new to-do is created
- `UPDATED_TODO`: When a to-do is modified
- `DELETED_TODO`: When a to-do is deleted

Logs include:
- User ID
- Action type
- Details (todo ID, changes made)
- Timestamp

### Security

- Passwords are hashed using bcrypt before storage
- All protected routes require a valid JWT token
- Tokens expire after 1 hour
- User authorization is verified for all to-do operations

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/todo-dependencies-db |
| `JWT_SECRET` | Secret key for JWT signing | (required) |

## License

ISC
