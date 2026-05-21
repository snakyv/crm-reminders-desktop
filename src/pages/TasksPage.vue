<template>
  <q-page padding>
    <div class="page-title">
      <div>
        <h4>Задачі CRM</h4>
        <p>Створення задач для дзвінків, дедлайнів угод та прострочених подій.</p>
      </div>

      <q-btn color="warning" icon="alarm" label="Перевірити зараз" @click="checkNow" />
    </div>

    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="text-h6">Нова задача</div>
      </q-card-section>

      <q-separator />

      <q-card-section>
        <div class="form-grid">
          <q-input
              v-model="form.title"
              label="Назва задачі"
              outlined
              dense
          />

          <q-select
              v-model="form.eventType"
              :options="eventOptions"
              label="Тип події"
              outlined
              dense
              emit-value
              map-options
          />

          <q-input
              v-model="form.dueAt"
              label="Дата і час виконання"
              type="datetime-local"
              outlined
              dense
          />

          <q-input
              v-model="form.relatedTitle"
              label="Пов’язаний клієнт або угода"
              outlined
              dense
          />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn flat label="Очистити" @click="resetForm" />
        <q-btn color="primary" icon="save" label="Додати задачу" @click="saveTask" />
      </q-card-actions>
    </q-card>

    <q-card>
      <q-card-section>
        <div class="text-h6">Список задач</div>
      </q-card-section>

      <q-table
          :rows="taskStore.tasks"
          :columns="columns"
          row-key="id"
          :loading="taskStore.loading"
          flat
          bordered
      >
        <template #body-cell-event_type="props">
          <q-td :props="props">
            <q-chip dense color="blue-1" text-color="blue-10">
              {{ eventLabel(props.row.event_type) }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-due_at="props">
          <q-td :props="props">
            {{ formatDate(props.row.due_at) }}
          </q-td>
        </template>

        <template #body-cell-reminder_status="props">
          <q-td :props="props">
            <q-chip dense :color="statusColor(props.row.reminder_status)" text-color="white">
              {{ statusLabel(props.row.reminder_status) }}
            </q-chip>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td :props="props">
            <q-btn
                v-if="props.row.reminder_status !== 'completed'"
                dense
                flat
                round
                color="positive"
                icon="done"
                @click="completeTask(props.row.id)"
            />

            <q-btn
                dense
                flat
                round
                color="negative"
                icon="delete"
                @click="deleteTask(props.row.id)"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup>
import { onMounted, reactive } from 'vue'
import { Dialog, Notify } from 'quasar'
import { useTaskStore } from '../stores/taskStore'

const taskStore = useTaskStore()

const eventOptions = [
  {
    label: 'Дзвінок клієнту',
    value: 'CALL'
  },
  {
    label: 'Завершення угоди',
    value: 'DEAL_DEADLINE'
  },
  {
    label: 'Прострочена задача',
    value: 'TASK_DEADLINE'
  }
]

const columns = [
  {
    name: 'title',
    label: 'Назва',
    field: 'title',
    align: 'left',
    sortable: true
  },
  {
    name: 'event_type',
    label: 'Тип події',
    field: 'event_type',
    align: 'left',
    sortable: true
  },
  {
    name: 'related_title',
    label: 'Клієнт / угода',
    field: row => row.related_title || 'Не вказано',
    align: 'left'
  },
  {
    name: 'due_at',
    label: 'Дата виконання',
    field: 'due_at',
    align: 'left',
    sortable: true
  },
  {
    name: 'reminder_status',
    label: 'Статус',
    field: 'reminder_status',
    align: 'left',
    sortable: true
  },
  {
    name: 'actions',
    label: 'Дії',
    field: 'actions',
    align: 'right'
  }
]

const form = reactive({
  title: '',
  eventType: 'CALL',
  dueAt: '',
  relatedTitle: ''
})

function toLocalDateTimeValue(date) {
  const pad = value => String(value).padStart(2, '0')

  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())

  return `${year}-${month}-${day}T${hours}:${minutes}`
}

function resetForm() {
  form.title = ''
  form.eventType = 'CALL'
  form.dueAt = toLocalDateTimeValue(new Date(Date.now() + 60000))
  form.relatedTitle = ''
}

function eventLabel(type) {
  const labels = {
    CALL: 'Дзвінок',
    DEAL_DEADLINE: 'Дедлайн угоди',
    TASK_DEADLINE: 'Прострочена задача'
  }

  return labels[type] || type
}

function statusLabel(status) {
  const labels = {
    pending: 'Очікує',
    notified: 'Нагадування створено',
    completed: 'Виконано'
  }

  return labels[status] || status
}

function statusColor(status) {
  const colors = {
    pending: 'primary',
    notified: 'warning',
    completed: 'positive'
  }

  return colors[status] || 'grey'
}

function formatDate(value) {
  return new Date(value).toLocaleString('uk-UA')
}

async function saveTask() {
  try {
    if (!form.title.trim()) {
      Notify.create({
        type: 'negative',
        message: 'Введіть назву задачі'
      })

      return
    }

    if (!form.dueAt) {
      Notify.create({
        type: 'negative',
        message: 'Оберіть дату і час виконання'
      })

      return
    }

    await taskStore.createTask({
      title: form.title,
      event_type: form.eventType,
      due_at: new Date(form.dueAt).toISOString(),
      related_title: form.relatedTitle
    })

    Notify.create({
      type: 'positive',
      message: 'Задачу успішно створено'
    })

    resetForm()
  } catch (error) {
    Notify.create({
      type: 'negative',
      message: error.message
    })
  }
}

async function checkNow() {
  const reminders = await taskStore.checkRemindersNow()

  if (reminders.length === 0) {
    Notify.create({
      type: 'info',
      message: 'Немає задач, для яких настав час нагадування'
    })
  } else {
    Notify.create({
      type: 'warning',
      message: `Створено нагадувань: ${reminders.length}`
    })
  }
}

async function completeTask(id) {
  await taskStore.completeTask(id)

  Notify.create({
    type: 'positive',
    message: 'Задачу позначено як виконану'
  })
}

function deleteTask(id) {
  Dialog.create({
    title: 'Видалення задачі',
    message: 'Ви дійсно хочете видалити цю задачу?',
    cancel: true,
    persistent: true
  }).onOk(async () => {
    await taskStore.deleteTask(id)

    Notify.create({
      type: 'positive',
      message: 'Задачу видалено'
    })
  })
}

onMounted(async () => {
  resetForm()

  if (window.crmApi) {
    await taskStore.fetchTasks()
  }
})
</script>