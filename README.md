# Task Automation for Intern Management

This workspace contains a full-stack project for automating intern task assignment, reminders, and admin progress tracking.

## What’s included

- `backend/`: Node + Express API
- `frontend/`: React + Vite task dashboard
- Automatic daily task creation via cron
- Reminder scheduling every 10 minutes
- Admin progress summary endpoint

## Run locally

### Backend

1. Open terminal in `backend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the backend:
   ```bash
   npm start
   ```

4. Optional: create a `.env` file from `.env.example` to enable email reminders.

### Frontend

1. Open terminal in `frontend`
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```

The React app will open on `http://localhost:3000` and the backend runs on `http://localhost:4000`.

## Features

- Create tasks with title, assignee, due date, and description
- Mark tasks complete from the frontend
- Automatic daily task templates added at 8:00 AM local time
- Reminder notifications for tasks due within one hour
- Admin progress endpoint for tracking completion rate and overdue tasks

## Notes

- The backend sends email reminders only when SMTP variables are configured.
- Browser notifications are requested by the frontend and appear for due-soon tasks.
