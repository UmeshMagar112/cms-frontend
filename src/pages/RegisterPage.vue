<template>
  <q-page class="register-page flex flex-center">
    <q-card class="register-card q-pa-lg">

      <div class="text-center q-mb-lg">
        <q-icon name="person_add" size="42px" color="primary" />
        <div class="text-h6 q-mt-sm">Create Account</div>
        <div class="text-caption text-grey">
          Register to continue
        </div>
      </div>

      <q-banner
        v-if="error"
        class="bg-red-1 text-red q-mb-md"
        dense
        rounded
      >
        {{ error }}
      </q-banner>

      <q-form @submit.prevent="submit" class="q-gutter-md">

        <q-input
          v-model="form.name"
          label="Full Name"
          outlined
          dense
        />


        
        <q-input
          v-model="form.email"
          label="Email"
          type="email"
          outlined
          dense
        />

        <q-input
          v-model="form.phone"
          label="Phone"
          type="tel"
          outlined
          dense
          maxlength="10"
        />

        <q-input
          v-model="form.address"
          label="Address"
          outlined
          dense
        />

        <q-select
          v-model="form.role"
          label="Role"
          outlined
          dense
          :options="roles"
          emit-value
          map-options
        />

        <q-input
          v-model="form.password"
          label="Password"
          :type="showPassword ? 'text' : 'password'"
          outlined
          dense
        >
          <template #append>
            <q-icon
              :name="showPassword ? 'visibility' : 'visibility_off'"
              class="cursor-pointer"
              @click="showPassword = !showPassword"
            />
          </template>
        </q-input>

        <q-input
          v-model="form.password_confirmation"
          label="Confirm Password"
          :type="showPassword ? 'text' : 'password'"
          outlined
          dense
        />

        <q-btn
          label="Register"
          color="primary"
          unelevated
          class="full-width q-mt-sm"
          type="submit"
          :loading="loading"
        />

      </q-form>

        <div class="text-center q-mt-sm">
        <q-btn
          flat
          color="primary"
          label="Login to existing account"
          @click="goLogin"
        />
      </div>

      

    </q-card>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { api } from 'boot/axios'

const router = useRouter()

const showPassword = ref(false)
const loading = ref(false)
const error = ref(null)

const roles = [
  { label: 'Company', value: 'company' },
  { label: 'Job Seeker', value: 'jobseeker' }
]

const goLogin = () => {
  router.push({ name: 'Login' }) 
}


const form = ref({
  name: '',
  email: '',
  phone: '',
  address: '',
  role: '',
  password: '',
  password_confirmation: ''
})

const submit = async () => {
  error.value = null

  if (
    !form.value.name ||
    !form.value.email ||
    !form.value.phone ||
    !form.value.address ||
    !form.value.role ||
    !form.value.password ||
    !form.value.password_confirmation
  ) {
    error.value = 'All fields are required'
    return
  }

  if (form.value.password !== form.value.password_confirmation) {
    error.value = 'Passwords do not match'
    return
  }

  loading.value = true

  try {
    await api.post('/register', form.value)

    router.push({ name: 'Login' })
  } catch (err) {
    error.value =
      err?.response?.data?.message ||
      Object.values(err?.response?.data?.errors || {})[0]?.[0] ||
      'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.register-page {
  background: linear-gradient(135deg, #f4f6f9, #e9eef6);
}

.register-card {
  width: 100%;
  max-width: 420px;
  border-radius: 14px;
}
</style>
