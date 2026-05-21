const { contextBridge, ipcRenderer } = require('electron')

const allowedInvokeChannels = new Set([
    'tasks:create',
    'tasks:get-all',
    'tasks:complete',
    'tasks:delete',
    'reminders:get-active',
    'reminders:check'
])

contextBridge.exposeInMainWorld('crmApi', {
    invoke(channel, payload) {
        if (!allowedInvokeChannels.has(channel)) {
            throw new Error(`IPC channel is not allowed: ${channel}`)
        }

        return ipcRenderer.invoke(channel, payload)
    },

    onReminderCreated(callback) {
        const listener = (_event, payload) => callback(payload)

        ipcRenderer.on('reminder:created', listener)

        return () => {
            ipcRenderer.removeListener('reminder:created', listener)
        }
    }
})