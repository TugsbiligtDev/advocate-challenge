jest.mock("mongoose", () => ({
  Types: {
    ObjectId: jest.fn(() => "mock-object-id"),
  },
}));

jest.mock("../../models/Task", () => ({
  Task: jest.fn(),
}));

import { addTask } from "../../graphql/resolvers/mutations/add-task";
import { Task } from "../../models/Task";
import mongoose from "mongoose";

describe("addTask Mutation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create a new task successfully", async () => {
    const mockSavedTask = {
      _id: "mock-object-id",
      title: "Test Task",
      description: "Test Description",
      completed: false,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockTaskInstance = {
      save: jest.fn().mockResolvedValue(mockSavedTask),
    };

    (Task as jest.MockedClass<typeof Task>).mockImplementation(
      () => mockTaskInstance as any
    );

    const result = await addTask(
      {},
      { input: { title: "Test Task", description: "Test Description" } }
    );

    expect(result).toBeDefined();
    expect(result.title).toBe("Test Task");
    expect(result.description).toBe("Test Description");
    expect(result.completed).toBe(false);
    expect(result.deleted).toBe(false);
    expect(mockTaskInstance.save).toHaveBeenCalled();
  });

  it("should create a task with only title", async () => {
    const mockSavedTask = {
      _id: "mock-object-id",
      title: "Test Task",
      description: undefined,
      completed: false,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const mockTaskInstance = {
      save: jest.fn().mockResolvedValue(mockSavedTask),
    };

    (Task as jest.MockedClass<typeof Task>).mockImplementation(
      () => mockTaskInstance as any
    );

    const result = await addTask({}, { input: { title: "Test Task" } });

    expect(result).toBeDefined();
    expect(result.title).toBe("Test Task");
    expect(result.description).toBeUndefined();
    expect(result.completed).toBe(false);
    expect(result.deleted).toBe(false);
  });

  it("should handle save error", async () => {
    const mockTask = {
      save: jest.fn().mockRejectedValue(new Error("Database error")),
    };

    (Task as jest.MockedClass<typeof Task>).mockImplementation(
      () => mockTask as any
    );

    await expect(
      addTask({}, { input: { title: "Test Task" } })
    ).rejects.toThrow("Failed to create task: Database error");
  });

  it("should handle unknown error", async () => {
    const mockTask = {
      save: jest.fn().mockRejectedValue("Unknown error"),
    };

    (Task as jest.MockedClass<typeof Task>).mockImplementation(
      () => mockTask as any
    );

    await expect(
      addTask({}, { input: { title: "Test Task" } })
    ).rejects.toThrow("Failed to create task: Unknown error");
  });
});
