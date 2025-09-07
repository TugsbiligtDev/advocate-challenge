import { Task } from "@/models/Task";

export const addTask = async (
  _: unknown,
  { input }: { input: { title: string; description?: string } }
) => {
  try {
    const task = new Task({
      title: input.title,
      description: input.description,
      completed: false,
      deleted: false,
    });

    const savedTask = await task.save();

    return {
      id: (savedTask._id as any).toString(),
      title: savedTask.title,
      description: savedTask.description,
      completed: savedTask.completed,
      deleted: savedTask.deleted,
      createdAt: savedTask.createdAt.toISOString(),
      updatedAt: savedTask.updatedAt.toISOString(),
    };
  } catch (error) {
    throw new Error(
      `Failed to create task: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};
