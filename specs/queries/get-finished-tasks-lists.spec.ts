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

import { getFinishedTasksLists } from "../../graphql/resolvers/queries/get-finished-tasks-lists";
import { Task } from "../../models/Task";
import mongoose from "mongoose";

describe("getFinishedTasksLists Query", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return all deleted tasks", async () => {
    const mockTasks = [
      {
        _id: "mock-object-id-1",
        title: "Deleted Task 1",
        description: "Description 1",
        completed: true,
        deleted: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: "mock-object-id-2",
        title: "Deleted Task 2",
        description: "Description 2",
        completed: false,
        deleted: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue(mockTasks),
    });

    const result = await getFinishedTasksLists();

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe("Deleted Task 1");
    expect(result[0].deleted).toBe(true);
    expect(result[1].title).toBe("Deleted Task 2");
    expect(result[1].deleted).toBe(true);
    expect(Task.find).toHaveBeenCalledWith({ deleted: true });
  });

  it("should return empty array when no deleted tasks exist", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([]),
    });

    const result = await getFinishedTasksLists();

    expect(result).toHaveLength(0);
    expect(Array.isArray(result)).toBe(true);
  });

  it("should handle database error", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockRejectedValue(new Error("Database error")),
    });

    await expect(getFinishedTasksLists()).rejects.toThrow(
      "Failed to fetch finished tasks: Database error"
    );
  });

  it("should handle unknown error", async () => {
    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockRejectedValue("Unknown error"),
    });

    await expect(getFinishedTasksLists()).rejects.toThrow(
      "Failed to fetch finished tasks: Unknown error"
    );
  });

  it("should return tasks with correct structure", async () => {
    const mockTask = {
      _id: "mock-object-id",
      title: "Deleted Task",
      description: "Deleted Description",
      completed: true,
      deleted: true,
      createdAt: new Date("2023-01-01"),
      updatedAt: new Date("2023-01-02"),
    };

    (Task.find as jest.Mock).mockReturnValue({
      sort: jest.fn().mockResolvedValue([mockTask]),
    });

    const result = await getFinishedTasksLists();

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
    expect(result[0].deleted).toBe(true);
  });

  it("should sort tasks by updatedAt in descending order", async () => {
    const mockTasks = [
      {
        _id: "mock-object-id-1",
        title: "Recently Deleted",
        description: "Description 1",
        completed: true,
        deleted: true,
        createdAt: new Date("2023-01-01"),
        updatedAt: new Date("2023-01-02"),
      },
      {
        _id: "mock-object-id-2",
        title: "Older Deleted",
        description: "Description 2",
        completed: false,
        deleted: true,
        createdAt: new Date("2023-01-01"),
        updatedAt: new Date("2023-01-01"),
      },
    ];

    const mockSort = jest.fn().mockResolvedValue(mockTasks);
    (Task.find as jest.Mock).mockReturnValue({
      sort: mockSort,
    });

    await getFinishedTasksLists();

    expect(mockSort).toHaveBeenCalledWith({ updatedAt: -1 });
  });
});
