<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

async function onSubmit() {
  errorMessage.value = ''
  loading.value = true
  try {
    await auth.login(username.value, password.value)
    const redirectTo = route.query.redirect || '/students'
    router.push(redirectTo)
  } catch (err) {
    errorMessage.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <q-page class="flex flex-center">
    <q-card style="width: 320px">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
      </q-card-section>
      <q-form @submit="onSubmit" class="q-gutter-md q-pa-md">
        <q-input v-model="username" label="Логин" :rules="[(v) => !!v || 'Введите логин']" />
        <q-input v-model="password" label="Пароль" type="password" :rules="[(v) => !!v || 'Введите пароль']" />
        <div v-if="errorMessage" class="text-negative">{{ errorMessage }}</div>
        <q-btn label="Войти" type="submit" color="primary" :loading="loading" />
      </q-form>
    </q-card>
  </q-page>
</template>
