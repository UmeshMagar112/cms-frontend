<template>
  <q-page class="flex flex-center">
    <q-form @submit.prevent="submit" class="q-gutter-md" style="width: 320px">
      <q-input
        v-model="email"
        label="Email"
        type="email"
        outlined
        dense
        required
      />
      <q-input
        v-model="phone"
        label="Phone"
        type="text"
        outlined
        dense
      />
      <q-input
        v-model="password"
        label="Password"
        type="password"
        outlined
        dense
        required
      />
      <q-btn
        label="Login"
        color="primary"
        unelevated
        class="full-width"
        @click="submit"
      />
    </q-form>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from 'stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

// Form fields
const email = ref('')
const phone = ref('')
const password = ref('')

// Submit function
const submit = async () => {
  if (!email.value && !phone.value) {
    alert('Please enter email or phone')
    return
  }
  if (!password.value) {
    alert('Please enter password')
    return
  }

  try {
    const success = await auth.login({
      email: email.value,
      phone: phone.value,
      password: password.value
    })

    if (success) {
      // Redirect based on role or to dashboard
      const redirect = router.currentRoute.value.query.redirect
      if (redirect) {
        router.push(redirect)
      } else if (auth.role === 'admin') {
        router.push({ name: 'Dashboard' })
      } else if (auth.role === 'company') {
        router.push('/company/dashboard')
      } else if (auth.role === 'jobseeker') {
        router.push('/jobseeker/dashboard')
      } else {
        router.push({ name: 'Dashboard' })
      }
    } else {
      alert('Login failed. Please check your credentials.')
    }
  } catch (err) {
    console.error(err)
    alert(err?.response?.data?.message || err?.response?.data?.error || 'Login failed')
  }
}
</script>

<style scoped>
.q-page {
  background: #f5f5f5;
}
</style>
