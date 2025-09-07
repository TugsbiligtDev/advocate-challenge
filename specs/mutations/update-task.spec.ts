jest.mock("mongoose", () => ({
  Types: {
    ObjectId: {
      isValid: jest.fn(),
    },
  },
}));

jest.mock("../../models/Task", () => ({
  Task: {
    findByIdAndUpdate: jest.fn(),
  },
}));

import { updateTask } from "../../graphql/resolvers/mutations/update-task";
import { Task } from "../../models/Task";
import mongoose from "mongoose";

describe("updateTask Mutation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update a task successfully", async () => {
    const mockUpdatedTask = {
      _id: "mock-object-id",
      title: "Updated Task",
      description: "Updated Description",
      completed: true,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockUpdatedTask);

    const result = await updateTask(
      {},
      {
        input: {
          id: "mock-object-id",
          title: "Updated Task",
          description: "Updated Description",
          completed: true,
        },
      }
    );

    expect(result).toBeDefined();
    expect(result.title).toBe("Updated Task");
    expect(result.description).toBe("Updated Description");
    expect(result.completed).toBe(true);
    expect(result.deleted).toBe(false);
    expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
      "mock-object-id",
      {
        title: "Updated Task",
        description: "Updated Description",
        completed: true,
      },
      { new: true, runValidators: true }
    );
  });

  it("should update only title", async () => {
    const mockUpdatedTask = {
      _id: "mock-object-id",
      title: "Updated Title",
      description: "Original Description",
      completed: false,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockUpdatedTask);

    const result = await updateTask(
      {},
      {
        input: {
          id: "mock-object-id",
          title: "Updated Title",
        },
      }
    );

    expect(result).toBeDefined();
    expect(result.title).toBe("Updated Title");
    expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
      "mock-object-id",
      { title: "Updated Title" },
      { new: true, runValidators: true }
    );
  });

  it("should update only completed status", async () => {
    const mockUpdatedTask = {
      _id: "mock-object-id",
      title: "Original Title",
      description: "Original Description",
      completed: true,
      deleted: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockUpdatedTask);

    const result = await updateTask(
      {},
      {
        input: {
          id: "mock-object-id",
          completed: true,
        },
      }
    );

    expect(result).toBeDefined();
    expect(result.completed).toBe(true);
    expect(Task.findByIdAndUpdate).toHaveBeenCalledWith(
      "mock-object-id",
      { completed: true },
      { new: true, runValidators: true }
    );
  });

  it("should throw error for invalid task ID", async () => {
    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(false);

    await expect(
      updateTask(
        {},
        {
          input: {
            id: "invalid-id",
            title: "Updated Task",
          },
        }
      )
    ).rejects.toThrow("Failed to update task: Invalid task ID");
  });

  it("should throw error when task not found", async () => {
    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

    await expect(
      updateTask(
        {},
        {
          input: {
            id: "mock-object-id",
            title: "Updated Task",
          },
        }
      )
    ).rejects.toThrow("Failed to update task: Task not found");
  });

  it("should handle database error", async () => {
    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockRejectedValue(
      new Error("Database error")
    );

    await expect(
      updateTask(
        {},
        {
          input: {
            id: "mock-object-id",
            title: "Updated Task",
          },
        }
      )
    ).rejects.toThrow("Failed to update task: Database error");
  });

  it("should handle unknown error", async () => {
    (mongoose.Types.ObjectId.isValid as jest.Mock).mockReturnValue(true);
    (Task.findByIdAndUpdate as jest.Mock).mockRejectedValue("Unknown error");

    await expect(
      updateTask(
        {},
        {
          input: {
            id: "mock-object-id",
            title: "Updated Task",
          },
        }
      )
    ).rejects.toThrow("Failed to update task: Unknown error");
  });
});
