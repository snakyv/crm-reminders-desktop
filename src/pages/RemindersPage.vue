<template>
  <q-page padding>
    <div class="page-title">
      <div>
        <h4>Активні нагадування</h4>
        <p>Список подій, для яких система вже створила або очікує нагадування.</p>
      </div>

      <q-btn color="primary" icon="refresh" label="Оновити" @click="loadData" />
    </div>

    <q-card class="q-mb-lg">
      <q-card-section>
        <div class="text-h6">Сповіщення у застосунку</div>
      </q-card-section>

      <q-separator />

      <q-card-section v-if="taskStore.appNotifications.length === 0">
        <q-banner rounded class="bg-grey-2">
          Нових сповіщень поки немає.
        </q-banner>
      </q-card-section>

      <q-list v-else bordered separator>
        <q-item
            v-for="notification in taskStore.appNotifications"
            :key="notification.id"
            :class="{ 'bg-orange-1': !notification.read }"
        >
          <q-item-section avatar>
            <q-icon name="notifications_active" color="warning" />
          </q-item-section>

          <q-item-section>
            <q-item-label>
              {{ notification.title }}
            </q-item-label>

            <q-item-label caption>
              {{ eventLabel(notification.eventType) }} · {{ formatDate(notification.dueAt) }}
            </q-item-label>

            <q-item-label v-if="notification.relatedTitle" caption>
              Пов’язано з: {{ notification.relatedTitle }}
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <div class="row q-gutter-sm">
              <q-btn
                  dense
                  flat
                  round
                  icon="done"
                  color="positive"
                  @click="taskStore.markNotificationAsRead(notification.id)"
              />

              <q-btn
                  dense
                  flat
                  round
                  icon="close"
                  color="negative"
                  @click="taskStore.removeNotification(notification.id)"
              />
            </div>
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>

    <q-card>
      <q-card-section>
        <div class="text-h6">Активні задачі</div>
      </q-card-section>

      <q-separator />

      <q-card-section v-if="taskStore.activeReminders.length === 0">
        <q-banner rounded class="bg-grey-2">
          Активних задач немає.
        </q-banner>
      </q-card-section>

      <q-list v-else bordered separator>
        <q-item v-for="task in taskStore.activeReminders" :key="task.id">
          <q-item-section avatar>
            <q-icon :name="task.reminder_status === 'notified' ? 'alarm_on' : 'schedule'" />
          </q-item-section>

          <q-item-section>
            <q-item-label>
              {{ task.title }}
            </q-item-label>

            <q-item-label caption>
              {{ eventLabel(task.event_type) }} · {{ formatDate(task.due_at) }}
            </q-item-label>

            <q-item-label caption>
              Статус: {{ statusLabel(task.reminder_status) }}
            </q-item-label>
          </q-item-section>

          <q-item-section side>
            <q-btn
                dense
                color="positive"
                icon="done"
                label="Виконано"
                @click="completeTask(task.id)"
            />
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { Notify } from 'quasar'
import { useTaskStore } from '../stores/taskStore'

const taskStore = useTaskStore()

function eventLabel(type) {
  const labels = {
    CALL: 'Дзвінок клієнту',
    DEAL_DEADLINE: 'Завершення угоди',
    TASK_DEADLINE: 'Прострочена задача'
  }

  return labels[type] || type
}

function statusLabel(status) {
  const labels = {
    pending: 'Очікує часу виконання',
    notified: 'Нагадування вже створено',
    completed: 'Виконано'
  }

  return labels[status] || status
}

function formatDate(value) {
  return new Date(value).toLocaleString('uk-UA')
}

async function loadData() {
  if (window.crmApi) {
    await taskStore.fetchTasks()
  }
}

async function completeTask(id) {
  await taskStore.completeTask(id)

  Notify.create({
    type: 'positive',
    message: 'Задачу виконано'
  })
}

onMounted(loadData)
</script>