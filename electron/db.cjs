const sqlite3 = require('sqlite3').verbose()
const fs = require('fs')
const path = require('path')

function openDatabase(dbPath) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true })

    const sqlite = new sqlite3.Database(dbPath)

    const db = {
        run(sql, params = []) {
            return new Promise((resolve, reject) => {
                sqlite.run(sql, params, function (error) {
                    if (error) {
                        reject(error)
                    } else {
                        resolve({
                            lastID: this.lastID,
                            changes: this.changes
                        })
                    }
                })
            })
        },

        get(sql, params = []) {
            return new Promise((resolve, reject) => {
                sqlite.get(sql, params, (error, row) => {
                    if (error) {
                        reject(error)
                    } else {
                        resolve(row)
                    }
                })
            })
        },

        all(sql, params = []) {
            return new Promise((resolve, reject) => {
                sqlite.all(sql, params, (error, rows) => {
                    if (error) {
                        reject(error)
                    } else {
                        resolve(rows)
                    }
                })
            })
        },

        close() {
            return new Promise((resolve, reject) => {
                sqlite.close(error => {
                    if (error) {
                        reject(error)
                    } else {
                        resolve()
                    }
                })
            })
        },

        async init() {
            await db.run('PRAGMA foreign_keys = ON')

            await db.run(`
        CREATE TABLE IF NOT EXISTS clients (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT,
          phone TEXT,
          status TEXT DEFAULT 'new',
          created_at TEXT NOT NULL
        )
      `)

            await db.run(`
        CREATE TABLE IF NOT EXISTS deals (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          client_id INTEGER,
          title TEXT NOT NULL,
          amount REAL DEFAULT 0,
          stage TEXT DEFAULT 'new',
          created_at TEXT NOT NULL,
          FOREIGN KEY(client_id) REFERENCES clients(id) ON DELETE SET NULL
        )
      `)

            await db.run(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          event_type TEXT NOT NULL CHECK(event_type IN ('CALL', 'DEAL_DEADLINE', 'TASK_DEADLINE')),
          due_at TEXT NOT NULL,
          reminder_status TEXT NOT NULL DEFAULT 'pending' CHECK(reminder_status IN ('pending', 'notified', 'completed')),
          notification_created INTEGER NOT NULL DEFAULT 0,
          related_title TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `)

            await db.run(`
        CREATE INDEX IF NOT EXISTS idx_tasks_due_at
        ON tasks(due_at)
      `)

            await db.run(`
        CREATE INDEX IF NOT EXISTS idx_tasks_reminder_status
        ON tasks(reminder_status)
      `)

            await db.run(`
        CREATE INDEX IF NOT EXISTS idx_tasks_notification_created
        ON tasks(notification_created)
      `)
        }
    }

    return db
}

module.exports = {
    openDatabase
}