import { auth } from "@/auth"
import { db } from "@/db"
import { tasks } from "@/db/schema"
import { desc, eq } from "drizzle-orm"
import { createTask, toggleTask } from "@/app/actions/tasks"

export default async function TasksPage() {
  const session = await auth()
  const userTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, session!.user!.id!))
    .orderBy(desc(tasks.createdAt))

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-gray-900">Tasks</h1>

      <form action={createTask} className="flex gap-2">
        <input
          name="title"
          type="text"
          placeholder="Add a task..."
          required
          className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
        />
        <button
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-700 transition-colors"
        >
          Add
        </button>
      </form>

      <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100">
        {userTasks.length === 0 ? (
          <p className="text-sm text-gray-400 p-5">No tasks yet.</p>
        ) : (
          userTasks.map((task) => (
            <div key={task.id} className="flex items-center gap-3 px-5 py-3">
              <form action={toggleTask.bind(null, task.id, task.status)}>
                <button
                  type="submit"
                  className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                    task.status === "done"
                      ? "bg-gray-900 border-gray-900"
                      : "border-gray-300 hover:border-gray-500"
                  }`}
                >
                  {task.status === "done" && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              </form>
              <span
                className={`text-sm ${
                  task.status === "done" ? "line-through text-gray-400" : "text-gray-900"
                }`}
              >
                {task.title}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
