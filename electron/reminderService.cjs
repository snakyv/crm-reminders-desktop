class ReminderService {
    constructor(taskRepository) {
        this.taskRepository = taskRepository
        this.timer = null
        this.isChecking = false
    }

    async createTask(data) {
        if (!data || !String(data.title || '').trim()) {
            throw new Error('Назва задачі не може бути порожньою')
        }

        if (!data.due_at) {
            throw new Error('Дата виконання задачі є обов’язковою')
        }

        const dueDate = new Date(data.due_at)

        if (Number.isNaN(dueDate.getTime())) {
            throw new Error('Дата виконання задачі має некоректний формат')
        }

        const allowedTypes = ['CALL', 'DEAL_DEADLINE', 'TASK_DEADLINE']
        const eventType = allowedTypes.includes(data.event_type)
            ? data.event_type
            : 'TASK_DEADLINE'

        return this.taskRepository.createTask({
            title: String(data.title).trim(),
            event_type: eventType,
            due_at: dueDate.toISOString(),
            related_title: data.related_title ? String(data.related_title).trim() : null
        })
    }

    async getAllTasks() {
        return this.taskRepository.getAllTasks()
    }

    async getActiveReminders() {
        return this.taskRepository.getActiveReminders()
    }

    async completeTask(id) {
        return this.taskRepository.completeTask(id)
    }

    async deleteTask(id) {
        return this.taskRepository.deleteTask(id)
    }

    async checkDueReminders(now = new Date()) {
        if (this.isChecking) {
            return []
        }

        this.isChecking = true

        try {
            const nowIso = now.toISOString()
            const dueTasks = await this.taskRepository.findDuePendingTasks(nowIso)
            const createdReminders = []

            for (const task of dueTasks) {
                const updatedTask = await this.taskRepository.markTaskAsNotified(task.id)

                if (updatedTask && updatedTask.notification_created === 1) {
                    createdReminders.push(updatedTask)
                }
            }

            return createdReminders
        } finally {
            this.isChecking = false
        }
    }

    start(onReminderCreated, intervalMs = 30000) {
        if (this.timer) {
            return
        }

        this.timer = setInterval(async () => {
            try {
                const reminders = await this.checkDueReminders(new Date())

                for (const reminder of reminders) {
                    onReminderCreated(reminder)
                }
            } catch (error) {
                console.error(error)
            }
        }, intervalMs)
    }

    stop() {
        if (this.timer) {
            clearInterval(this.timer)
            this.timer = null
        }
    }
}

module.exports = {
    ReminderService
}