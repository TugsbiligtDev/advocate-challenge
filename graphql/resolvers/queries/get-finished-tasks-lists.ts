import { Task } from "@/models/Task";

export const getFinishedTasksLists = async () => {
  try {
    const tasks = await Task.find({ deleted: true }).sort({ updatedAt: -1 });

    return tasks.map((task) => ({
      id: (task._id as any).toString(),
      title: task.title,
      description: task.description,
      completed: task.completed,
      deleted: task.deleted,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    }));
  } catch (error) {
    throw new Error(
      `Failed to fetch finished tasks: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};
