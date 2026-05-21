<template>
  <q-layout view="hHh Lpr fFf">
    <q-header elevated class="app-header">
      <q-toolbar>
        <q-btn flat dense round icon="menu" @click="drawer = !drawer" />

        <q-toolbar-title>
          CRM Reminders
        </q-toolbar-title>

        <q-btn flat round dense icon="notifications" to="/reminders">
          <q-badge v-if="unreadCount > 0" floating color="red">
            {{ unreadCount }}
          </q-badge>
        </q-btn>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawer" show-if-above bordered class="app-drawer">
      <q-list padding>
        <q-item-label header>
          Навігація
        </q-item-label>

        <q-item clickable v-ripple to="/" exact>
          <q-item-section avatar>
            <q-icon name="dashboard" />
          </q-item-section>
          <q-item-section>
            Дашборд
          </q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/tasks">
          <q-item-section avatar>
            <q-icon name="event_note" />
          </q-item-section>
          <q-item-section>
            Задачі
          </q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/reminders">
          <q-item-section avatar>
            <q-icon name="notifications_active" />
          </q-item-section>
          <q-item-section>
            Нагадування
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { Notify } from 'quasar'
import { useTaskStore } from './stores/taskStore'

const drawer = ref(true)
const taskStore = useTaskStore()
const unreadCount = computed(() => taskStore.unreadNotificationsCount)

let unsubscribeReminder = null

onMounted(async () => {
  if (window.crmApi) {
    await taskStore.fetchTasks()

    unsubscribeReminder = window.crmApi.onReminderCreated(task => {
      taskStore.receiveReminder(task)
      taskStore.fetchTasks()

      Notify.create({
        type: 'warning',
        message: `Нагадування: ${task.title}`
      })
    })
  }
})

onBeforeUnmount(() => {
  if (unsubscribeReminder) {
    unsubscribeReminder()
  }
})
</script>