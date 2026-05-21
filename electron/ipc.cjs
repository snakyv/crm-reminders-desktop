function registerIpc(ipcMain, taskRepository, reminderService) {
    ipcMain.handle('tasks:create', async (_event, payload) => {
        return reminderService.createTask(payload)
    })

    ipcMain.handle('tasks:get-all', async () => {
        return reminderService.getAllTasks()
    })

    ipcMain.handle('tasks:complete', async (_event, id) => {
        return reminderService.completeTask(id)
    })

    ipcMain.handle('tasks:delete', async (_event, id) => {
        return reminderService.deleteTask(id)
    })

    ipcMain.handle('reminders:get-active', async () => {
        return reminderService.getActiveReminders()
    })

    ipcMain.handle('reminders:check', async () => {
        return reminderService.checkDueReminders(new Date())
    })
}

module.exports = {
    registerIpc
}