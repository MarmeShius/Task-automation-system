require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const tasks = require('./tasks');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const isEmailConfigured = Boolean(
  process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.REMINDER_EMAIL
);

let transporter = null;
if (isEmailConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function sendReminderEmail(task) {
  if (!transporter) {
    console.log('[Reminder] Email disabled. Task:', task.title, 'Assignee:', task.assignee);
    return Promise.resolve();
  }

  const mailOptions = {
    from: process.env.SMTP_USER,
    to: process.env.REMINDER_EMAIL,
    subject: `Reminder: ${task.title}`,
    text: `Task reminder:\n\nTitle: ${task.title}\nAssignee: ${task.assignee}\nDue: ${task.dueAt}\nDescription: ${task.description}`,
  };

  return transporter.sendMail(mailOptions).then((info) => {
    console.log('[Reminder] Email sent:', info.response);
  });
}

function triggerReminders() {
  const reminders = tasks.getReminderTasks();
  if (reminders.length === 0) {
    return;
  }

  reminders.forEach((task) => {
    sendReminderEmail(task).catch((error) => {
      console.error('[Reminder] Email error:', error.message);
    });
  });
}

function createDailyTaskTemplates() {
  const created = tasks.createDailyTasks();
  if (created.length > 0) {
    console.log(`[Cron] Created ${created.length} daily tasks for today.`);
  }
}

app.get('/', (req, res) => {
  res.send('Task Auto backend is running on http://localhost:4000');
});

app.get('/api/tasks', (req, res) => {
  res.json(tasks.getTasks());
});

app.post('/api/tasks', (req, res) => {
  const { title, description, assignee, dueAt } = req.body;
  if (!title || !assignee || !dueAt) {
    return res.status(400).json({ error: 'Title, assignee, and dueAt are required.' });
  }

  const task = tasks.createTask({ title, description, assignee, dueAt });
  res.status(201).json(task);
});

app.patch('/api/tasks/:id/complete', (req, res) => {
  const task = tasks.completeTask(req.params.id);
  if (!task) {
    return res.status(404).json({ error: 'Task not found.' });
  }
  res.json(task);
});

app.get('/api/admin/progress', (req, res) => {
  res.json({ progress: tasks.getProgress(), overdue: tasks.getOverdueTasks().length });
});

app.get('/api/tasks/reminders', (req, res) => {
  res.json(tasks.getReminderTasks());
});

cron.schedule('0 8 * * *', () => {
  createDailyTaskTemplates();
});

cron.schedule('*/10 * * * *', () => {
  triggerReminders();
});

createDailyTaskTemplates();
triggerReminders();

app.listen(PORT, () => {
  console.log(`Backend started on http://localhost:${PORT}`);
  console.log('Reminder cron: every 10 minutes. Daily task creation: 8:00 AM local time.');
});
