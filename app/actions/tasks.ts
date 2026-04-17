"use server"

import { auth } from "@/auth"
import { db } from "@/db"
import { tasks } from "@/db/schema"
import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"

export async function createTask(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) return

  const title = (formData.get("title") as string)?.trim()
  if (!title) return

  await db.insert(tasks).values({
    userId: session.user.id,
    title,
  })

  revalidatePath("/dashboard/tasks")
}

export async function toggleTask(id: string, currentStatus: string) {
  const session = await auth()
  if (!session?.user?.id) return

  const newStatus = currentStatus === "done" ? "todo" : "done"

  await db
    .update(tasks)
    .set({
      status: newStatus,
      completedAt: newStatus === "done" ? new Date() : null,
      updatedAt: new Date(),
    })
    .where(and(eq(tasks.id, id), eq(tasks.userId, session.user.id)))

  revalidatePath("/dashboard/tasks")
}
