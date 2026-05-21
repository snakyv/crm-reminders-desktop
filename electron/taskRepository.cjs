class TaskRepository {
    constructor(db) {
        this.db = db
    }

    async createTask(task) {
        const now = new Date().toISOString()

        const result = await this.db.run(
            `
        INSERT INTO tasks (
          title,
          event_type,
          due_at,
          reminder_status,
          notification_created,
          related_title,
          created_at,
          updated_at
        )
        VALUES (?, ?, ?, 'pending', 0, ?, ?, ?)
      `,
            [
                task.title,
                task.event_type,
                task.due_at,
                task.related_title || null,
                now,
                now
            ]
        )

        return this.getTaskById(result.lastID)
    }

    async getTaskById(id) {
        return this.db.get(
            `
        SELECT *
        FROM tasks
        WHERE id = ?
      `,
            [id]
        )
    }

    async getAllTasks() {
        return this.db.all(
            `
        SELECT *
        FROM tasks
        ORDER BY due_at ASC, id ASC
      `
        )
    }

    async getActiveReminders() {
        return this.db.all(
            `
        SELECT *
        FROM tasks
        WHERE reminder_status IN ('pending', 'notified')
        ORDER BY due_at ASC, id ASC
      `
        )
    }

    async findDuePendingTasks(nowIso) {
        return this.db.all(
            `
        SELECT *
        FROM tasks
        WHERE due_at <= ?
          AND reminder_status = 'pending'
          AND notification_created = 0
        ORDER BY due_at ASC, id ASC
      `,
            [nowIso]
        )
    }

    async markTaskAsNotified(id) {
        const now = new Date().toISOString()

        await this.db.run(
            `
        UPDATE tasks
        SET reminder_status = 'notified',
            notification_created = 1,
            updated_at = ?
        WHERE id = ?
          AND reminder_status = 'pending'
          AND notification_created = 0
      `,
            [now, id]
        )

        return this.getTaskById(id)
    }

    async completeTask(id) {
        const now = new Date().toISOString()

        await this.db.run(
            `
        UPDATE tasks
        SET reminder_status = 'completed',
            updated_at = ?
        WHERE id = ?
      `,
            [now, id]
        )

        return this.getTaskById(id)
    }

    async deleteTask(id) {
        const result = await this.db.run(
            `
        DELETE FROM tasks
        WHERE id = ?
      `,
            [id]
        )

        return {
            deleted: result.changes > 0
        }
    }
}

module.exports = {
    TaskRepository
}