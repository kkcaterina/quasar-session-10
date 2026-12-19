<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE } from '../constants'

const route = useRoute()
const router = useRouter()
const $q = useQuasar()
const store = useStudentsStore()

const studentId = computed(() => Number(route.params.id))
const student = computed(() =>
  store.students.find(s => s.id === studentId.value) || null)

onMounted(() => {
  if (!store.loaded && !store.loading) {
    store.loadStudents()
  }
})

const TABS = ['info', 'history']
const tab = ref(TABS.includes(route.query.tab) ? route.query.tab : 'info')

watch(
  () => route.query.tab,
  (q) => {
    if (TABS.includes(q)) tab.value = q
    else if (!q) tab.value = 'info'
  }
)

watch(tab, (value) => {
  if (route.query.tab === value) return
  const query = { ...route.query }
  if (value === 'info') delete query.tab
  else query.tab = value
  router.replace({ query })
})

const history = [
  { date: '2024-09-01', text: 'Студент добавлен в систему' },
  { date: '2024-12-15', text: 'Оценка изменена' },
  { date: '2025-02-10', text: 'Изменён статус обучения' },
]

function enrollmentLabel(status) {
  return {
    active: 'Активен',
    leave: 'Академический отпуск',
    expelled: 'Отчислен',
  }[status] || '—'
}

function enrollmentColor(status) {
  return {
    active: 'positive',
    leave: 'orange',
    expelled: 'negative',
  }[status] || 'blue-grey'
}
</script>

<template>
  <q-page padding>
    <q-btn flat icon="arrow_back" label="Назад к списку"
      :to="{ name: 'students' }" class="q-mb-md" />
    <q-spinner v-if="store.loading || !store.loaded"
      :color="$q.dark.isActive ? 'white' : 'primary'" size="40px" />
    <q-card v-else-if="student" flat bordered>
      <q-card-section>
        <div class="text-h5 q-mb-sm">{{ student.name }}</div>
        <q-tabs v-model="tab" align="justify" active-color="primary"
          indicator-color="primary" class="text-grey-7">
          <q-tab name="info" icon="info" label="Информация" />
          <q-tab name="history" icon="history" label="История изменений" />
        </q-tabs>
        <q-separator />
        <q-tab-panels v-model="tab" animated>
          <q-tab-panel name="info" class="q-pa-md">
            <p>ID: {{ student.id }}</p>
            <p>Оценка: {{ student.grade }}</p>
            <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'" text-color="black">
              {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
            </q-badge>
            <div class="text-subtitle1">Группа: {{ student.group }}</div>
            <div class="text-subtitle1">Дата поступления: {{ student.enrollmentDate }}</div>
            <q-badge :color="enrollmentColor(student.status)" text-color="black">
              {{ enrollmentLabel(student.status) }}
            </q-badge>
            <div v-if="student.status === 'expelled'" class="text-caption text-negative">
              Причина отчисления: {{ student.expelledReason }}
            </div>
          </q-tab-panel>
          <q-tab-panel name="history" class="q-pa-md">
            <q-list separator>
              <q-item v-for="(h, i) in history" :key="i">
                <q-item-section avatar>
                  <q-icon name="event" color="grey" />
                </q-item-section>
                <q-item-section>
                  <q-item-label>{{ h.text }}</q-item-label>
                  <q-item-label caption>{{ h.date }}</q-item-label>
                </q-item-section>
              </q-item>
            </q-list>
          </q-tab-panel>
        </q-tab-panels>
      </q-card-section>
    </q-card>
    <q-banner v-else class="bg-red-10 text-white">
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>