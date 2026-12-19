<script setup>
import { reactive, ref, watch } from 'vue'

const show = defineModel({ type: Boolean, default: false })

const props = defineProps({
  student: { type: Object, default: null },
  saving: { type: Boolean, default: false }
})

const emit = defineEmits(['save'])

const step = ref(1)

const form = reactive({
  name: '',
  grade: '',
  group: '',
  enrollmentDate: '',
  status: 'active',
  expelledReason: '',
})

watch(
  () => props.student,
  (student) => {
    Object.assign(form, {
      name: student?.name ?? '',
      grade: student?.grade ?? '',
      group: student?.group ?? '',
      enrollmentDate: student?.enrollmentDate ?? '',
      status: student?.status ?? 'active',
      expelledReason: student?.expelledReason ?? '',
    })
    step.value = 1
  },
  { immediate: true }
)

watch(show, (isOpen) => { if (isOpen) step.value = 1 })

const groupOptions = [
  { label: 'ИВТ-101', value: 'ИВТ-101' },
  { label: 'ИВТ-102', value: 'ИВТ-102' },
  { label: 'ПИ-201', value: 'ПИ-201' },
]

const nameRules = [
  (val) => (val && val.trim().length >= 2) || 'Минимум 2 символа'
]

const gradeRules = [
  (val) => (val !== '' && val !== null) || 'Введите оценку',
  (val) => (Number(val) >= 0 && Number(val) <= 100) || 'Оценка от 0 до 100'
]

const expelledReasonRules = [
  (val) => {
    if (form.status !== 'expelled') return true
    return (val && val.trim().length > 0) || 'Укажите причину отчисления'
  },
]

function onSubmit() {
  if (props.saving) return
  emit('save', {
    name: form.name.trim(),
    grade: Number(form.grade),
    group: form.group,
    enrollmentDate: form.enrollmentDate,
    status: form.status,
    expelledReason: form.expelledReason,
  })
}

function statusLabel(s) {
  return {
    active: 'Активен',
    leave: 'Академический отпуск',
    expelled: 'Отчислен',
  }[s] || s
}
</script>

<template>
  <q-dialog v-model="show" persistent>
    <q-card style="min-width: 380px; max-width: 560px">
      <q-card-section>
        <div class="text-h6">
          {{ student ? 'Редактирование' : 'Новый студент' }}
        </div>
      </q-card-section>
      <q-stepper v-model="step" vertical animated flat header-class="text-primary">
        <q-step :name="1" title="Личные данные" icon="person" :done="step > 1">
          <q-form @submit="step = 2" class="q-gutter-md">
            <q-input v-model="form.name" label="Имя" outlined autofocus :rules="nameRules" :disable="saving" />
            <q-stepper-navigation>
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
              <q-btn flat label="Отмена" v-close-popup :disable="saving" class="q-ml-sm" />
            </q-stepper-navigation>
          </q-form>
        </q-step>
        <q-step :name="2" title="Учебные данные" icon="school" :done="step > 2">
          <q-form @submit="step = 3" class="q-gutter-md">
            <q-input v-model="form.grade" label="Оценка (0-100)" type="number" outlined :rules="gradeRules"
              :disable="saving" />
            <q-select v-model="form.group" :options="groupOptions" label="Группа *" emit-value map-options outlined
              :rules="[(val) => !!val || 'Выберите группу']" :disable="saving" />
            <q-input v-model="form.enrollmentDate" label="Дата поступления *" outlined
              :rules="[(val) => !!val || 'Укажите дату']" :disable="saving">
              <template #append>
                <q-icon name="event" class="cursor-pointer">
                  <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                    <q-date v-model="form.enrollmentDate" mask="YYYY-MM-DD">
                      <div class="row items-center justify-end">
                        <q-btn v-close-popup label="Закрыть" color="primary" flat />
                      </div>
                    </q-date>
                  </q-popup-proxy>
                </q-icon>
              </template>
            </q-input>
            <q-option-group v-model="form.status" :options="[
              { label: 'Активен', value: 'active' },
              { label: 'Академический отпуск', value: 'leave' },
              { label: 'Отчислен', value: 'expelled' },
            ]" color="primary" inline />
            <q-input v-if="form.status === 'expelled'" v-model="form.expelledReason" label="Причина отчисления *"
              outlined :rules="expelledReasonRules" :disable="saving" />
            <q-stepper-navigation>
              <q-btn flat label="Назад" @click="step = 1" :disable="saving" class="q-mr-sm" />
              <q-btn color="primary" label="Далее" type="submit" :disable="saving" />
            </q-stepper-navigation>
          </q-form>
        </q-step>
        <q-step :name="3" title="Подтверждение" icon="check">
          <q-list bordered separator class="q-mb-md">
            <q-item>
              <q-item-section>Имя</q-item-section>
              <q-item-section side>{{ form.name }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Оценка</q-item-section>
              <q-item-section side>{{ form.grade }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Группа</q-item-section>
              <q-item-section side>{{ form.group }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Дата поступления</q-item-section>
              <q-item-section side>{{ form.enrollmentDate }}</q-item-section>
            </q-item>
            <q-item>
              <q-item-section>Статус обучения</q-item-section>
              <q-item-section side>{{ statusLabel(form.status) }}</q-item-section>
            </q-item>
            <q-item v-if="form.status === 'expelled'">
              <q-item-section>Причина отчисления</q-item-section>
              <q-item-section side>{{ form.expelledReason }}</q-item-section>
            </q-item>
          </q-list>
          <q-stepper-navigation>
            <q-btn flat label="Назад" @click="step = 2" :disable="saving" class="q-mr-sm" />
            <q-btn color="positive" label="Сохранить" @click="onSubmit" :loading="saving" :disable="saving" />
          </q-stepper-navigation>
        </q-step>
      </q-stepper>
    </q-card>
  </q-dialog>
</template>