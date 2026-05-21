<div align="center">

# CRM Reminders

### Desktop CRM task manager with automatic reminders, local database storage and background notification processing

![Vue](https://img.shields.io/badge/Vue-3-42b883?style=for-the-badge&logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?style=for-the-badge&logo=electron&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-Local%20Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-State%20Management-FADA5E?style=for-the-badge)
![Quasar](https://img.shields.io/badge/Quasar-UI%20Framework-1976D2?style=for-the-badge&logo=quasar&logoColor=white)

</div>

---

## About

**CRM Reminders** is a desktop CRM application designed for managing business tasks and automatically generating reminders for important events.

The application helps track client calls, deal deadlines and overdue tasks. It works as a local desktop solution and does not require a separate backend server. All data is stored in an SQLite database, while Electron handles desktop integration, background processing and notifications.

The main goal of the application is to combine a modern Vue-based interface with reliable local data storage and background reminder logic.

---

## Preview

The application includes three main sections.

| Section | Purpose |
|---|---|
| Dashboard | Displays task and reminder statistics |
| Tasks | Allows users to create, view, complete and delete CRM tasks |
| Reminders | Shows active reminders and in-app notifications |

---

## Key Features

### Task Management

- Create CRM tasks with a title, event type, due date and related client or deal
- View all created tasks in a structured table
- Mark tasks as completed
- Delete tasks with confirmation
- Track task status in real time

### Reminder System

- Automatic reminder generation when the due date is reached
- Background reminder checking in the Electron main process
- Protection against duplicate notifications
- Native desktop notifications
- In-app notification list
- Active reminders page

### Local Data Storage

- SQLite-based local database
- Offline data persistence
- No external backend required
- Structured task model with indexed fields for faster checks

### Desktop Integration

- Electron-based desktop shell
- Secure IPC communication
- Background service separated from the UI
- Native system notifications
- Local application window management

### Testing

- Unit tests for the reminder service
- Test coverage for task creation, reminder generation and duplicate prevention
- Business logic tested independently from the user interface

---

## Technology Stack

| Technology | Role |
|---|---|
| **Vue 3** | Frontend framework |
| **Vite** | Fast development server and build tool |
| **Pinia** | Centralized state management |
| **Vue Router** | Page navigation |
| **Quasar** | UI component framework |
| **Electron** | Desktop application runtime |
| **SQLite** | Local persistent database |
| **Vitest** | Unit testing framework |

---

## Architecture

CRM Reminders is divided into two main layers.

```text
┌────────────────────────────────────────────┐
│              Renderer Process              │
│                                            │
│  Vue 3 + Pinia + Vue Router + Quasar        │
│                                            │
│  User Interface                            │
│  State Management                          │
│  In-App Notifications                      │
└──────────────────────┬─────────────────────┘
                       │
                       │ Secure IPC Bridge
                       │
┌──────────────────────▼─────────────────────┐
│                Main Process                 │
│                                            │
│  Electron                                  │
│  SQLite                                    │
│  Reminder Service                          │
│  Native Notifications                      │
└────────────────────────────────────────────┘
```

### Renderer Process

The renderer process contains the Vue application. It is responsible for displaying the interface, managing user interaction and communicating with the Electron main process through a secure preload API.

Main responsibilities:

- Display dashboard statistics
- Create and display tasks
- Show active reminders
- Manage local UI notifications
- Use Pinia as a centralized state layer
- Communicate with Electron through allowed IPC channels

### Main Process

The Electron main process is responsible for system-level logic and background operations.

Main responsibilities:

- Create the desktop application window
- Initialize the SQLite database
- Register IPC handlers
- Run the background reminder service
- Send reminder events to the renderer process
- Display native desktop notifications

---

## Project Structure

```text
crm-reminders
├── electron
│   ├── db.cjs
│   ├── ipc.cjs
│   ├── main.cjs
│   ├── preload.cjs
│   ├── reminderService.cjs
│   └── taskRepository.cjs
│
├── src
│   ├── assets
│   │   ├── base.css
│   │   ├── logo.svg
│   │   └── main.css
│   │
│   ├── components
│   │
│   ├── pages
│   │   ├── DashboardPage.vue
│   │   ├── RemindersPage.vue
│   │   └── TasksPage.vue
│   │
│   ├── router
│   │   └── index.js
│   │
│   ├── stores
│   │   └── taskStore.js
│   │
│   ├── App.vue
│   └── main.js
│
├── tests
│   └── reminderService.test.js
│
├── index.html
├── package.json
└── vite.config.js
```

---

## Core Modules

### `electron/db.cjs`

Initializes the local SQLite database and creates the required tables.

Main responsibilities:

- Open the SQLite database
- Create the `tasks` table
- Enable foreign keys
- Create indexes for faster reminder checks
- Provide promise-based database methods

---

### `electron/taskRepository.cjs`

Contains the data access layer for CRM tasks.

Main responsibilities:

- Create new tasks
- Get all tasks
- Get active reminders
- Find pending tasks whose due time has been reached
- Mark tasks as notified
- Complete tasks
- Delete tasks

---

### `electron/reminderService.cjs`

Contains the main business logic of the automatic reminder system.

Main responsibilities:

- Validate task data before saving
- Create new tasks
- Check due reminders
- Update reminder status
- Prevent duplicate notifications
- Run background reminder checking

---

### `electron/ipc.cjs`

Registers IPC channels for communication between Vue and Electron.

Main IPC channels:

```text
tasks:create
tasks:get-all
tasks:complete
tasks:delete
reminders:get-active
reminders:check
```

---

### `electron/preload.cjs`

Creates a secure communication bridge between the renderer process and the Electron main process.

The Vue application does not access Node.js directly. It can only communicate through explicitly allowed IPC channels.

---

### `src/stores/taskStore.js`

Contains the Pinia store for task and reminder state.

Main responsibilities:

- Store all tasks
- Store active reminders
- Store in-app notifications
- Fetch data from Electron
- Create tasks
- Complete tasks
- Delete tasks
- Receive reminder events
- Track unread notifications

---

## Database Model

The application uses the `tasks` table as the main data model.

| Field | Type | Description |
|---|---|---|
| `id` | Integer | Unique task identifier |
| `title` | Text | Task title |
| `event_type` | Text | Type of CRM event |
| `due_at` | Text | Due date and time in ISO format |
| `reminder_status` | Text | Current reminder status |
| `notification_created` | Integer | Prevents duplicate notifications |
| `related_title` | Text | Related client or deal |
| `created_at` | Text | Creation timestamp |
| `updated_at` | Text | Last update timestamp |

---

## Event Types

The application supports three event types.

| Value | Meaning |
|---|---|
| `CALL` | Client call |
| `DEAL_DEADLINE` | Deal deadline |
| `TASK_DEADLINE` | Overdue task |

---

## Reminder Statuses

Each task can have one of three reminder statuses.

| Status | Meaning |
|---|---|
| `pending` | The task is waiting for its due time |
| `notified` | A reminder has already been generated |
| `completed` | The task has been completed |

---

## Reminder Workflow

```text
1. The user creates a CRM task.
2. The task is saved in the local SQLite database.
3. The Electron background service checks pending tasks.
4. If the due time is reached, the task status changes to notified.
5. The main process sends a reminder event to the renderer process.
6. The reminder appears in the application interface.
7. The user can mark the task as completed.
```

---

## Installation

Install project dependencies.

```sh
npm install
```

If SQLite requires rebuilding for Electron, run:

```sh
npm run electron:rebuild
```

---

## Development

Run the application in development mode.

```sh
npm run dev
```

This command starts the Vite development server and launches the Electron desktop application.

---

## Testing

Run unit tests.

```sh
npm test
```

The test suite checks the core reminder logic.

| Test Case | Description |
|---|---|
| Task creation | Checks creation of a new task with a valid due date |
| Reminder generation | Checks automatic reminder creation when the due time is reached |
| Task completion | Checks status update after task completion |
| Active reminders | Checks active reminder list generation |
| Duplicate prevention | Checks that repeated checks do not create duplicate notifications |

---

## Production Build

Create a production build of the Vue application.

```sh
npm run build
```

Build the desktop application package.

```sh
npm run dist
```

The packaged application will be generated in the `release` directory.

---

## Security

CRM Reminders follows the recommended Electron security approach.

| Security Setting | Status |
|---|---|
| `contextIsolation` | Enabled |
| `nodeIntegration` | Disabled |
| Preload bridge | Used |
| Direct Node.js access from UI | Disabled |
| IPC channel allowlist | Enabled |

The renderer process communicates with the main process only through a controlled preload API. This reduces direct access to Node.js from the user interface and improves application security.

---

## Current Status

Implemented functionality:

- Desktop application shell
- Vue 3 interface
- Quasar-based UI
- Local SQLite database
- Task creation
- Task completion
- Task deletion
- Automatic reminder generation
- Background reminder checking
- Active reminders page
- Dashboard statistics
- Native desktop notifications
- Unit-tested reminder business logic

---

## Possible Future Improvements

Potential improvements for future versions:

- Client and deal management modules
- Calendar view for planned reminders
- Advanced filtering and search
- Export of tasks and reminders
- Reminder priority levels
- Recurring reminders
- User authentication
- Cloud synchronization
- Dark theme support

---

## Author

Developed as a personal desktop CRM reminder application.

---

## Usage Restrictions

This repository does not include an open-source license.

The source code is provided for demonstration and personal portfolio purposes only. Copying, redistribution, modification, publication, commercial use or reuse of this code in other projects is not permitted without explicit permission from the author.

All rights reserved.

---

<div align="center">

**CRM Reminders**  
Local CRM task tracking with automatic desktop reminders

</div>