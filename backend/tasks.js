const tasks = [];
let nextId = 1;

function createTask({ title, description, assignee, dueAt }) {
  const task = {
    id: nextId++,
    title,
    description,
    assignee,
    dueAt: new Date(dueAt).toISOString(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

function getTasks() {
  return tasks.slice().sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

function completeTask(id) {
  const task = tasks.find((item) => item.id === Number(id));
  if (task) {
    task.completed = true;
    task.completedAt = new Date().toISOString();
  }
  return task;
}

function getPendingTasks() {
  const now = new Date();
  return tasks.filter((task) => !task.completed && new Date(task.dueAt) > now);
}

function getReminderTasks() {
  const now = new Date();
  const reminderWindow = new Date(now.getTime() + 1000 * 60 * 60);
  return tasks.filter(
    (task) =>
      !task.completed &&
      new Date(task.dueAt) >= now &&
      new Date(task.dueAt) <= reminderWindow
  );
}

function getProgress() {
  if (tasks.length === 0) {
    return { total: 0, completed: 0, pending: 0, completionRate: 0 };
  }
  const completed = tasks.filter((task) => task.completed).length;
  const pending = tasks.length - completed;
  return {
    total: tasks.length,
    completed,
    pending,
    completionRate: Number(((completed / tasks.length) * 100).toFixed(1)),
  };
}

function getOverdueTasks() {
  const now = new Date();
  return tasks.filter((task) => !task.completed && new Date(task.dueAt) < now);
}

function createDailyTasks() {
  const existingToday = tasks.some((task) => {
    const due = new Date(task.dueAt);
    const today = new Date();
    return (
      due.getUTCFullYear() === today.getUTCFullYear() &&
      due.getUTCMonth() === today.getUTCMonth() &&
      due.getUTCDate() === today.getUTCDate()
    );
  });

  if (existingToday) {
    return [];
  }

  const sampleTasks = [
    {
      title: 'Review onboarding documentation',
      description: 'Read the intern handbook and ask questions.',
      assignee: 'Lubaiqa Bandesha',
      dueAt: new Date(new Date().setHours(17, 0, 0, 0)).toISOString(),
    },
    {
      title: 'Update daily progress report',
      description: 'Summarize what you completed today.',
      assignee: 'Fatima Jespal',
      dueAt: new Date(new Date().setHours(18, 0, 0, 0)).toISOString(),
    },
    {
      title: 'Submit feedback notes',
      description: 'Share ideas or blockers from today’s tasks.',
      assignee: 'Laiba Jutt',
      dueAt: new Date(new Date().setHours(19, 0, 0, 0)).toISOString(),
    },
  ];

  return sampleTasks.map(createTask);
}

module.exports = {
  createTask,
  getTasks,
  completeTask,
  getPendingTasks,
  getReminderTasks,
  getProgress,
  getOverdueTasks,
  createDailyTasks,
};
