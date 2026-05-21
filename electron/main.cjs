const { app, BrowserWindow, ipcMain, Notification } = require('electron')
const path = require('path')
const { openDatabase } = require('./db.cjs')
const { TaskRepository } = require('./taskRepository.cjs')
const { ReminderService } = require('./reminderService.cjs')
const { registerIpc } = require('./ipc.cjs')

let mainWindow = null
let database = null
let reminderService = null

function formatEventType(type) {
    const labels = {
        CALL: 'дзвінок клієнту',
        DEAL_DEADLINE: 'завершення угоди',
        TASK_DEADLINE: 'прострочена задача'
    }

    return labels[type] || 'подія'
}

async function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1250,
        height: 820,
        minWidth: 1000,
        minHeight: 700,
        title: 'CRM Reminders',
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            contextIsolation: true,
            nodeIntegration: false
        }
    })

    if (app.isPackaged) {
        await mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
    } else {
        await mainWindow.loadURL('http://127.0.0.1:5173')
    }
}

async function bootstrap() {
    const dbPath = path.join(app.getPath('userData'), 'crm-reminders.sqlite')

    database = openDatabase(dbPath)
    await database.init()

    const taskRepository = new TaskRepository(database)
    reminderService = new ReminderService(taskRepository)

    registerIpc(ipcMain, taskRepository, reminderService)

    await createWindow()

    reminderService.start(task => {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('reminder:created', task)
        }

        if (Notification.isSupported()) {
            const notification = new Notification({
                title: 'CRM нагадування',
                body: `${task.title} — ${formatEventType(task.event_type)}`
            })

            notification.show()
        }
    }, 10000)
}

app.whenReady().then(bootstrap)

app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        await createWindow()
    }
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
    }
})

app.on('before-quit', () => {
    if (reminderService) {
        reminderService.stop()
    }

    if (database) {
        database.close().catch(() => {})
    }
})