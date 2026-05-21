import { defineStore } from 'pinia'

function requireElectronApi() {
    if (!window.crmApi) {
        throw new Error('Electron API недоступний. Запускайте застосунок командою npm run dev.')
    }

    return window.crmApi
}

export const useTaskStore = defineStore('tasks', {
    state: () => ({
        tasks: [],
        activeReminders: [],
        appNotifications: [],
        loading: false
    }),

    getters: {
        pendingTasks(state) {
            return state.tasks.filter(task => task.reminder_status === 'pending')
        },

        notifiedTasks(state) {
            return state.tasks.filter(task => task.reminder_status === 'notified')
        },

        completedTasks(state) {
            return state.tasks.filter(task => task.reminder_status === 'completed')
        },

        unreadNotificationsCount(state) {
            return state.appNotifications.filter(notification => !notification.read).length
        }
    },

    actions: {
        async fetchTasks() {
            const api = requireElectronApi()

            this.loading = true

            try {
                this.tasks = await api.invoke('tasks:get-all')
                this.activeReminders = await api.invoke('reminders:get-active')
            } finally {
                this.loading = false
            }
        },

        async createTask(payload) {
            const api = requireElectronApi()

            const task = await api.invoke('tasks:create', payload)

            await this.fetchTasks()

            return task
        },

        async completeTask(id) {
            const api = requireElectronApi()

            const task = await api.invoke('tasks:complete', id)

            await this.fetchTasks()

            return task
        },

        async deleteTask(id) {
            const api = requireElectronApi()

            const result = await api.invoke('tasks:delete', id)

            await this.fetchTasks()

            return result
        },

        async checkRemindersNow() {
            const api = requireElectronApi()

            const reminders = await api.invoke('reminders:check')

            for (const reminder of reminders) {
                this.receiveReminder(reminder)
            }

            await this.fetchTasks()

            return reminders
        },

        receiveReminder(task) {
            const exists = this.appNotifications.some(notification => notification.taskId === task.id)

            if (!exists) {
                this.appNotifications.unshift({
                    id: `${task.id}-${task.updated_at}`,
                    taskId: task.id,
                    title: task.title,
                    eventType: task.event_type,
                    dueAt: task.due_at,
                    relatedTitle: task.related_title,
                    read: false,
                    createdAt: new Date().toISOString()
                })
            }
        },

        markNotificationAsRead(id) {
            const notification = this.appNotifications.find(item => item.id === id)

            if (notification) {
                notification.read = true
            }
        },

        removeNotification(id) {
            this.appNotifications = this.appNotifications.filter(item => item.id !== id)
        }
    }
})