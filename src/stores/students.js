import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { PASS_GRADE } from '../constants'
import {
  getStudents, createStudent, patchStudent,
  deleteStudent, errorMessage
} from '../services/studentsApi'

export const useStudentsStore = defineStore('students', () => {
  const students = ref([])
  const loading = ref(false)
  const saving = ref(false)
  const loaded = ref(false)
  const error = ref('')

  const total = computed(() => students.value.length)
  const average = computed(() => total.value
    ? Math.round(students.value.reduce((sum, s) => sum + s.grade, 0)
        / total.value) : 0)
  const passedCount = computed(() =>
    students.value.filter(s => s.grade >= PASS_GRADE).length)
  const busy = computed(() => loading.value || saving.value)

  async function loadStudents() {
    if (busy.value) return false
    loading.value = true
    error.value = ''
    try {
      students.value = await getStudents()
      loaded.value = true
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      loading.value = false
    }
  }

  async function mutate(task) {
    if (busy.value || !loaded.value) return false
    saving.value = true
    error.value = ''
    try {
      await task()
      return true
    } catch (e) {
      error.value = errorMessage(e)
      return false
    } finally {
      saving.value = false
    }
  }

  function addStudent(student) {
    return mutate(async () => {
      const created = await createStudent(student)
      students.value.push(created)
    })
  }

  function updateStudent(id, student) {
    return mutate(async () => {
      const updated = await patchStudent(id, student)
      students.value = students.value.map(s => s.id === id ? updated : s)
    })
  }

  function removeStudent(id) {
    return removeStudents([id])
  }

  function removeStudents(ids) {
    return mutate(async () => {
      for (const id of ids) {
        await deleteStudent(id)
        students.value = students.value.filter(s => s.id !== id)
      }
    })
  }
  
  return {
    students, loading, saving, loaded, error, busy,
    total, average, passedCount,
    loadStudents, addStudent, updateStudent,
    removeStudent, removeStudents
  }
})