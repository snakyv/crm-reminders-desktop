import { describe, it, expect, beforeEach } from 'vitest'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { ReminderService } = require('../electron/reminderService.cjs')

class FakeTaskRepository {
    constructor() {
        this.tasks = []
        this.nextId = 1
    }

    async createTask(task) {
        const now = new Date().toISOString()

        const createdTask = {
            id: this.nextId++,
            title: task.title,
            event_type: task.event_type,
            due_at: task.due_at,
            reminder_status: 'pending',
            notification_created: 0,
            related_title: task.related_title || null,
            created_at: now,
            updated_at: now
        }

        this.tasks.push(createdTask)

        return createdTask
    }

    async getAllTasks() {
        return [...this.tasks]
    }

    async getActiveReminders() {
        return this.tasks.filter(task => task.reminder_status !== 'completed')
    }

    async findDuePendingTasks(nowIso) {
        return this.tasks.filter(task => {
            return task.due_at <= nowIso &&
                task.reminder_status === 'pending' &&
                task.notification_created === 0
        })
    }

    async markTaskAsNotified(id) {
        const task = this.tasks.find(item => item.id === id)

        if (task && task.reminder_status === 'pending' && task.notification_created === 0) {
            task.reminder_status = 'notified'
            task.notification_created = 1
            task.updated_at = new Date().toISOString()
        }

        return task
    }

    async completeTask(id) {
        const task = this.tasks.find(item => item.id === id)

        if (task) {
            task.reminder_status = 'completed'
            task.updated_at = new Date().toISOString()
        }

        return task
    }

    async deleteTask(id) {
        const before = this.tasks.length
        this.tasks = this.tasks.filter(task => task.id !== id)

        return {
            deleted: this.tasks.length < before
        }
    }
}

describe('ReminderService', () => {
    let repository
    let service

    beforeEach(() => {
        repository = new FakeTaskRepository()
        service = new ReminderService(repository)
    })

    it('створює нову задачу з коректною датою', async () => {
        const dueAt = '2026-05-20T10:00:00.000Z'

        const task = await service.createTask({
            title: 'Подзвонити клієнту',
            event_type: 'CALL',
            due_at: dueAt,
            related_title: 'Клієнт Анна'
        })

        expect(task.id).toBe(1)
        expect(task.title).toBe('Подзвонити клієнту')
        expect(task.event_type).toBe('CALL')
        expect(task.due_at).toBe(dueAt)
        expect(task.reminder_status).toBe('pending')
        expect(task.notification_created).toBe(0)
    })

    it('автоматично генерує нагадування при досягненні часу виконання', async () => {
        await service.createTask({
            title: 'Завершити угоду',
            event_type: 'DEAL_DEADLINE',
            due_at: '2026-05-20T10:00:00.000Z'
        })

        const reminders = await service.checkDueReminders(
            new Date('2026-05-20T10:01:00.000Z')
        )

        expect(reminders).toHaveLength(1)
        expect(reminders[0].reminder_status).toBe('notified')
        expect(reminders[0].notification_created).toBe(1)
    })

    it('оновлює статус задачі після її виконання', async () => {
        const task = await service.createTask({
            title: 'Закрити прострочену задачу',
            event_type: 'TASK_DEADLINE',
            due_at: '2026-05-20T10:00:00.000Z'
        })

        const completedTask = await service.completeTask(task.id)

        expect(completedTask.reminder_status).toBe('completed')
    })

    it('відображає список активних нагадувань', async () => {
        const firstTask = await service.createTask({
            title: 'Активна задача',
            event_type: 'CALL',
            due_at: '2026-05-20T10:00:00.000Z'
        })

        const secondTask = await service.createTask({
            title: 'Виконана задача',
            event_type: 'TASK_DEADLINE',
            due_at: '2026-05-20T11:00:00.000Z'
        })

        await service.completeTask(secondTask.id)

        const activeReminders = await service.getActiveReminders()

        expect(activeReminders).toHaveLength(1)
        expect(activeReminders[0].id).toBe(firstTask.id)
    })

    it('не дублює сповіщення при повторному запуску перевірки', async () => {
        await service.createTask({
            title: 'Не дублювати нагадування',
            event_type: 'CALL',
            due_at: '2026-05-20T10:00:00.000Z'
        })

        const firstCheck = await service.checkDueReminders(
            new Date('2026-05-20T10:01:00.000Z')
        )

        const secondCheck = await service.checkDueReminders(
            new Date('2026-05-20T10:02:00.000Z')
        )

        expect(firstCheck).toHaveLength(1)
        expect(secondCheck).toHaveLength(0)
    })
})