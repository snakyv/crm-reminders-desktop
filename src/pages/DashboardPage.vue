<template>
  <q-page padding>
    <div class="page-title">
      <div>
        <h4>Дашборд CRM</h4>
        <p>Коротка статистика задач і нагадувань у системі.</p>
      </div>

      <q-btn color="primary" icon="refresh" label="Оновити" @click="loadData" />
    </div>

    <div class="cards-grid">
      <q-card class="stat-card">
        <q-card-section>
          <div class="stat-label">Усі задачі</div>
          <div class="stat-value">{{ taskStore.tasks.length }}</div>
        </q-card-section>
      </q-card>

      <q-card class="stat-card">
        <q-card-section>
          <div class="stat-label">Очікують нагадування</div>
          <div class="stat-value">{{ taskStore.pendingTasks.length }}</div>
        </q-card-section>
      </q-card>

      <q-card class="stat-card">
        <q-card-section>
          <div class="stat-label">Активні нагадування</div>
          <div class="stat-value">{{ taskStore.notifiedTasks.length }}</div>
        </q-card-section>
      </q-card>

      <q-card class="stat-card">
        <q-card-section>
          <div class="stat-label">Виконані задачі</div>
          <div class="stat-value">{{ taskStore.completedTasks.length }}</div>
        </q-card-section>
      </q-card>
    </div>



      <q-card-actions>
        <q-btn color="primary" label="Створити задачу" to="/tasks" />
        <q-btn flat color="primary" label="Переглянути нагадування" to="/reminders" />
      </q-card-actions>
  </q-page>
</template>

<script setup>
import { onMounted } from 'vue'
import { useTaskStore } from '../stores/taskStore'

const taskStore = useTaskStore()

async function loadData() {
  if (window.crmApi) {
    await taskStore.fetchTasks()
  }
}

onMounted(loadData)
</script>