jest.mock("mongoose", () => ({
  Types: {
    ObjectId: jest.fn(() => "mock-object-id"),
  },
}));

jest.mock("../../models/Task", () => ({
  Task: {
    find: jest.fn(),
  },
}));

import { getAllTasks } from "../../graphql/resolvers/queries/get-all-tasks";
import { Task } from "../../models/Task";
import mongoose from "mongoose";

describe("getAllTasks Query", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return all active tasks", async () => {
    const mockTasks = [
      {
        _id: "mock-object-id-1",
        title: "Task 1",
        description: "Description 1",
        completed: false,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: "mock-object-id-2",
        title: "Task 2",
        description: "Description 2",
        completed: true,
        deleted: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue(mockTasks),
    });

    const result = await getAllTasks();

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe("Task 1");
    expect(result[0].completed).toBe(false);
    expect(result[0].deleted).toBe(false);
    expect(result[1].title).toBe("Task 2");
    expect(result[1].completed).toBe(true);
    expect(result[1].deleted).toBe(false);
    expect(Task.find).toHaveBeenCalledWith({ deleted: false });
  });

  it("should return empty array when no tasks exist", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const result = await getAllTasks();

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it("should handle database error", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockRejectedValue(new Error("Database error")),
    });

    await expect(getAllTasks()).rejects.toThrow(
      "Failed to fetch tasks: Database error"
    );
  });

  it("should handle unknown error", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockRejectedValue("Unknown error"),
    });

    await expect(getAllTasks()).rejects.toThrow(
      "Failed to fetch tasks: Unknown error"
    );
  });

  it("should return tasks with correct structure", async () => {
    const mockTask = {
      _id: "mock-object-id",
      title: "Test Task",
      description: "Test Description",
      completed: false,
      deleted: false,
      createdAt: new Date("2023-01-01"),
      updatedAt: new Date("2023-01-02"),
    };

    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockTask]),
    });

    const result = await getAllTasks();

    expect(result[0]).toHaveProperty("id");
    expect(result[0]).toHaveProperty("title");
    expect(result[0]).toHaveProperty("description");
    expect(result[0]).toHaveProperty("completed");
    expect(result[0]).toHaveProperty("deleted");
    expect(result[0]).toHaveProperty("createdAt");
    expect(result[0]).toHaveProperty("updatedAt");
    expect(typeof result[0].id).toBe("string");
    expect(typeof result[0].title).toBe("string");
    expect(typeof result[0].completed).toBe("boolean");
    expect(typeof result[0].deleted).toBe("boolean");
  });
});
