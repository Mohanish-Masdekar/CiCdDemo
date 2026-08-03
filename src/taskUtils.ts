export interface Task {
  id: string;
  title: string;
  done: boolean;
}

export type Filter = "all" | "active" | "done";

let counter = 0;

/** Generates a simple unique id. Exported so tests can reset it deterministically. */
export function resetIdCounter() {
  counter = 0;
}

export function createTask(title: string): Task {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new Error("Task title cannot be empty");
  }
  counter += 1;
  return { id: `task-${counter}`, title: trimmed, done: false };
}

export function toggleTask(tasks: Task[], id: string): Task[] {
  return tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task,
  );
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((task) => task.id !== id);
}

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  switch (filter) {
    case "active":
      return tasks.filter((task) => !task.done);
    case "done":
      return tasks.filter((task) => task.done);
    default:
      return tasks;
  }
}

export function countRemaining(tasks: Task[]): number {
  return tasks.filter((task) => !task.done).length;
}
