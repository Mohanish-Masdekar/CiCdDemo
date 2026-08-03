import { describe, it, expect, beforeEach } from "vitest";
import {
  createTask,
  toggleTask,
  removeTask,
  filterTasks,
  countRemaining,
  resetIdCounter,
  type Task,
} from "./taskUtils";

describe("createTask", () => {
  beforeEach(() => resetIdCounter());

  it("creates a task with the given title and done=false", () => {
    const task = createTask("Write CI/CD pipeline");
    expect(task.title).toBe("Write CI/CD pipeline");
    expect(task.done).toBe(false);
    expect(task.id).toBeTruthy();
  });

  it("trims whitespace from the title", () => {
    const task = createTask("  Deploy to staging  ");
    expect(task.title).toBe("Deploy to staging");
  });

  it("throws when the title is empty", () => {
    expect(() => createTask("")).toThrow("Task title cannot be empty");
  });

  it("throws when the title is only whitespace", () => {
    expect(() => createTask("   ")).toThrow("Task title cannot be empty");
  });

  it("generates unique ids for successive tasks", () => {
    const a = createTask("First");
    const b = createTask("Second");
    expect(a.id).not.toBe(b.id);
  });
});

describe("toggleTask", () => {
  it("flips the done state of the matching task", () => {
    const tasks: Task[] = [{ id: "1", title: "A", done: false }];
    const result = toggleTask(tasks, "1");
    expect(result[0].done).toBe(true);
  });

  it("does not mutate the original array", () => {
    const tasks: Task[] = [{ id: "1", title: "A", done: false }];
    toggleTask(tasks, "1");
    expect(tasks[0].done).toBe(false);
  });

  it("leaves other tasks untouched", () => {
    const tasks: Task[] = [
      { id: "1", title: "A", done: false },
      { id: "2", title: "B", done: false },
    ];
    const result = toggleTask(tasks, "1");
    expect(result[1].done).toBe(false);
  });
});

describe("removeTask", () => {
  it("removes the task with the matching id", () => {
    const tasks: Task[] = [
      { id: "1", title: "A", done: false },
      { id: "2", title: "B", done: false },
    ];
    const result = removeTask(tasks, "1");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });

  it("returns the same-length array when id is not found", () => {
    const tasks: Task[] = [{ id: "1", title: "A", done: false }];
    const result = removeTask(tasks, "does-not-exist");
    expect(result).toHaveLength(1);
  });
});

describe("filterTasks", () => {
  const tasks: Task[] = [
    { id: "1", title: "A", done: false },
    { id: "2", title: "B", done: true },
    { id: "3", title: "C", done: false },
  ];

  it('"all" returns every task', () => {
    expect(filterTasks(tasks, "all")).toHaveLength(3);
  });

  it('"active" returns only unfinished tasks', () => {
    const result = filterTasks(tasks, "active");
    expect(result).toHaveLength(2);
    expect(result.every((t) => !t.done)).toBe(true);
  });

  it('"done" returns only finished tasks', () => {
    const result = filterTasks(tasks, "done");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("2");
  });
});

describe("countRemaining", () => {
  it("counts tasks that are not done", () => {
    const tasks: Task[] = [
      { id: "1", title: "A", done: false },
      { id: "2", title: "B", done: true },
    ];
    expect(countRemaining(tasks)).toBe(1);
  });

  it("returns 0 for an empty list", () => {
    expect(countRemaining([])).toBe(0);
  });
});
