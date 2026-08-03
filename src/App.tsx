import { useState, type FormEvent } from "react";
import {
  createTask,
  toggleTask,
  removeTask,
  filterTasks,
  countRemaining,
  type Task,
  type Filter,
} from "./taskUtils";
import "./App.css";

const SEED_TASKS: Task[] = [
  { id: "seed-1", title: "Set up CI pipeline", done: true },
  { id: "seed-2", title: "Add unit tests", done: false },
  { id: "seed-3", title: "Deploy to staging", done: false },
];

function App() {
  const [tasks, setTasks] = useState<Task[]>(SEED_TASKS);
  const [filter, setFilter] = useState<Filter>("all");
  const [input, setInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      const task = createTask(input);
      setTasks((prev) => [...prev, task]);
      setInput("");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  const visibleTasks = filterTasks(tasks, filter);
  const remaining = countRemaining(tasks);

  return (
    <main className="app">
      <h1>CI/CD Demo — Task Tracker</h1>
      <p className="subtitle">
        A deliberately small app used to practice CI/CD pipelines.
      </p>
      <p> Error </p>
      <form onSubmit={handleSubmit} className="task-form">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a task"
          aria-label="New task title"
        />
        <button type="submit">Add</button>
      </form>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}

      <div className="filters" role="group" aria-label="Filter tasks">
        {(["all", "active", "done"] as Filter[]).map((f) => (
          <button
            key={f}
            className={f === filter ? "active-filter" : ""}
            onClick={() => setFilter(f)}
            aria-pressed={f === filter}
          >
            {f}
          </button>
        ))}
      </div>

      <ul className="task-list">
        {visibleTasks.map((task) => (
          <li key={task.id} className={task.done ? "done" : ""}>
            <label>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => setTasks((prev) => toggleTask(prev, task.id))}
              />
              {task.title}
            </label>
            <button
              aria-label={`Delete ${task.title}`}
              onClick={() => setTasks((prev) => removeTask(prev, task.id))}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <p className="remaining">{remaining} task(s) remaining</p>
    </main>
  );
}

export default App;
