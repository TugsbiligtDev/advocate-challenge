import { Task } from "@/models/Task";
import mongoose from "mongoose";

export const updateTask = async (
  _: unknown,
  {
    input,
  }: {
    input: {
      id: string;
      title?: string;
      description?: string;
      completed?: boolean;
    };
  }
) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(input.id)) {
      throw new Error("Invalid task ID");
    }

    const updateData: any = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined)
      updateData.description = input.description;
    if (input.completed !== undefined) updateData.completed = input.completed;

    const updatedTask = await Task.findByIdAndUpdate(input.id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedTask) {
      throw new Error("Task not found");
    }

    return {
      id: (updatedTask._id as any).toString(),
      title: updatedTask.title,
      description: updatedTask.description,
      completed: updatedTask.completed,
      deleted: updatedTask.deleted,
      createdAt: updatedTask.createdAt.toISOString(),
      updatedAt: updatedTask.updatedAt.toISOString(),
    };
  } catch (error) {
    throw new Error(
      `Failed to update task: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};
