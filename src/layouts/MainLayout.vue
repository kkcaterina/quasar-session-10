<script setup>
import { ref } from 'vue'
import { onMounted } from 'vue'
import { useStudentsStore } from '../stores/students'
import { useAuthStore } from '../stores/auth'
import { useRouter } from 'vue-router'
import { useUiStore } from '../stores/ui'

const store = useStudentsStore()
const ui = useUiStore()
onMounted(() => store.loadStudents())

const leftDrawerOpen = ref(false)

const links = [
  { label: 'Главная', icon: 'home', to: '/', exact: true },
  { label: 'Студенты', icon: 'people', to: '/students' },
  { label: 'О курсе', icon: 'info', to: '/about' },
]

const auth = useAuthStore()
const router = useRouter()

function onLogout() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <q-layout view="hHh lpR fFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat round icon="menu" @click="leftDrawerOpen = !leftDrawerOpen" />
        <q-toolbar-title>Управление студентами</q-toolbar-title>
        <q-btn flat round icon="brightness_6">
          <q-menu>
            <q-list style="min-width: 160px">
              <q-item clickable v-close-popup @click="ui.setThemeMode('light')">
                <q-item-section avatar><q-icon name="light_mode" /></q-item-section>
                <q-item-section>Светлая</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'light'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="ui.setThemeMode('dark')">
                <q-item-section avatar><q-icon name="dark_mode" /></q-item-section>
                <q-item-section>Тёмная</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'dark'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
              <q-item clickable v-close-popup @click="ui.setThemeMode('auto')">
                <q-item-section avatar><q-icon name="brightness_auto" /></q-item-section>
                <q-item-section>Системная</q-item-section>
                <q-item-section side v-if="ui.themeMode === 'auto'">
                  <q-icon name="check" color="primary" />
                </q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </q-btn>
        <q-btn v-if="auth.isAuthenticated" flat label="Выйти" @click="onLogout" />
      </q-toolbar>
    </q-header>
    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item v-for="link in links" :key="link.label" clickable v-ripple :to="link.to" :exact="link.exact"
          active-class="text-primary">
          <q-item-section avatar>
            <q-icon :name="link.icon" />
          </q-item-section>
          <q-item-section>{{ link.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>
    <q-page-container>
      <q-banner v-if="store.error" class="bg-red-1 text-negative">
        {{ store.error }}
        <template #action>
          <q-btn flat label="Обновить данные" :disable="store.busy" @click="store.loadStudents()" />
        </template>
      </q-banner>
      <router-view />
    </q-page-container>
  </q-layout>
</template>