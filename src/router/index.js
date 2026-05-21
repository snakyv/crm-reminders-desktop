import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardPage from '../pages/DashboardPage.vue'
import TasksPage from '../pages/TasksPage.vue'
import RemindersPage from '../pages/RemindersPage.vue'

const routes = [
    {
        path: '/',
        name: 'dashboard',
        component: DashboardPage
    },
    {
        path: '/tasks',
        name: 'tasks',
        component: TasksPage
    },
    {
        path: '/reminders',
        name: 'reminders',
        component: RemindersPage
    }
]

const router = createRouter({
    history: createWebHashHistory(),
    routes
})

export default router