import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

describe("App", () => {
  it("renders the seeded tasks", () => {
    render(<App />);
    expect(screen.getByText("Set up CI pipeline")).toBeInTheDocument();
    expect(screen.getByText("Add unit tests")).toBeInTheDocument();
    expect(screen.getByText("Deploy to staging")).toBeInTheDocument();
  });

  it("shows the correct initial remaining count", () => {
    render(<App />);
    // 2 of the 3 seed tasks are not done
    expect(screen.getByText("2 task(s) remaining")).toBeInTheDocument();
  });

  it("adds a new task when the form is submitted", async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText("New task title");
    await user.type(input, "Write interview notes");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByText("Write interview notes")).toBeInTheDocument();
    expect(screen.getByText("3 task(s) remaining")).toBeInTheDocument();
  });

  it("shows an error and does not add a task when input is empty", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Task title cannot be empty",
    );
    expect(screen.getByText("2 task(s) remaining")).toBeInTheDocument();
  });

  it("clears the input field after a successful add", async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = screen.getByLabelText("New task title") as HTMLInputElement;
    await user.type(input, "Ship the feature");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(input.value).toBe("");
  });

  it("toggles a task's done state when its checkbox is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    const checkbox = screen.getByRole("checkbox", { name: "Add unit tests" });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(checkbox).toBeChecked();
    expect(screen.getByText("1 task(s) remaining")).toBeInTheDocument();
  });

  it("removes a task when its delete button is clicked", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByLabelText("Delete Deploy to staging"));

    expect(screen.queryByText("Deploy to staging")).not.toBeInTheDocument();
  });

  it("filters to only active tasks", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "active" }));

    expect(screen.queryByText("Set up CI pipeline")).not.toBeInTheDocument();
    expect(screen.getByText("Add unit tests")).toBeInTheDocument();
  });

  it("filters to only done tasks", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "done" }));

    expect(screen.getByText("Set up CI pipeline")).toBeInTheDocument();
    expect(screen.queryByText("Add unit tests")).not.toBeInTheDocument();
  });
});
