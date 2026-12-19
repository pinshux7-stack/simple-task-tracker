# TaskFlow – Simple Task Tracker

TaskFlow is a MERN stack task management web application designed to help users organize, manage and track their daily activities efficiently.

## Features

- User Registration and Login
- Secure password hashing
- JWT-based authentication
- Add, Edit and Delete Tasks
- Mark Tasks as Completed
- Mark Tasks as Important
- User-specific Task Management
- Dashboard with Task Statistics
- Light and Dark Mode
- Theme Preference Persistence
- Responsive User Interface

## Technologies Used

**Frontend**
- React.js
- CSS
- JavaScript
- Axios
- Vite

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Tokens (JWT)
- bcryptjs

## Project Structure

```text
Simple-Task-Tracker/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── App.jsx
│       ├── App.css
│       ├── Auth.jsx
│       ├── Auth.css
│       ├── api.js
│       └── main.jsx
│
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/pinshux7-stack/simple-task-tracker.git
cd simple-task-tracker
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Security

- Passwords are hashed before being stored.
- JWT authentication protects task-related routes.
- Users can access only their own tasks.
- Environment variables are excluded from GitHub.

## Future Enhancements

- Task deadlines and reminders
- Search and filter functionality
- Task categories
- Deployment to a live hosting platform

## Author

**Priyanshi Sharma**

B.Tech – Computer Science and Engineering

GitHub: [pinshux7-stack](https://github.com/pinshux7-stack)

---

*TaskFlow – Stay Organized, Stay Productive!*