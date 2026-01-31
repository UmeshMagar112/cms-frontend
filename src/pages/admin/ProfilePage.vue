<template>
  <q-page padding>
    <q-card flat bordered class="q-pa-md" style="max-width: 600px; margin: auto;">
      <div class="text-h6 text-weight-bold q-mb-md">My Profile</div>

      <q-form @submit="updateProfile" class="q-gutter-md">
        <q-input
          v-model="profile.name"
          label="Full Name"
          outlined
          dense
          :rules="[val => !!val || 'Name is required']"
        />

        <q-input
          v-model="profile.email"
          label="Email"
          type="email"
          outlined
          dense
          :rules="[val => !!val || 'Email is required', val => /.+@.+\..+/.test(val) || 'Invalid email']"
        />

        <q-input
          v-model="profile.phone"
          label="Phone"
          outlined
          dense
        />

        <q-input
          v-model="profile.address"
          label="Address"
          type="textarea"
          outlined
          dense
          rows="3"
        />

        <div class="row justify-end q-gutter-sm q-mt-md">
          <q-btn flat label="Cancel" @click="loadProfile" />
          <q-btn 
            color="primary" 
            type="submit" 
            label="Update Profile" 
            :loading="loading"
          />
        </div>
      </q-form>

      <q-separator class="q-my-md" />

      <div class="text-h6 text-weight-bold q-mb-md">Change Password</div>

      <q-form @submit="changePassword" class="q-gutter-md">
        <q-input
          v-model="passwordForm.current_password"
          label="Current Password"
          type="password"
          outlined
          dense
          :rules="[val => !!val || 'Current password is required']"
        />

        <q-input
          v-model="passwordForm.new_password"
          label="New Password"
          type="password"
          outlined
          dense
          :rules="[val => !!val || 'New password is required', val => val.length >= 6 || 'Password must be at least 6 characters']"
        />

        <q-input
          v-model="passwordForm.new_password_confirmation"
          label="Confirm New Password"
          type="password"
          outlined
          dense
          :rules="[
            val => !!val || 'Please confirm password',
            val => val === passwordForm.new_password || 'Passwords do not match'
          ]"
        />

        <div class="row justify-end q-gutter-sm q-mt-md">
          <q-btn 
            color="primary" 
            type="submit" 
            label="Change Password" 
            :loading="changingPassword"
          />
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'
import { useAuthStore } from 'stores/auth'

const $q = useQuasar()
const auth = useAuthStore()

const loading = ref(false)
const changingPassword = ref(false)

const profile = ref({
  name: '',
  email: '',
  phone: '',
  address: ''
})

const passwordForm = ref({
  current_password: '',
  new_password: '',
  new_password_confirmation: ''
})

const loadProfile = async () => {
  loading.value = true
  try {
    const { data } = await api.get('/admin/profile')
    profile.value = {
      name: data.name || '',
      email: data.email || '',
      phone: data.phone || '',
      address: data.address || ''
    }
  } catch (err) {
    console.error('Failed to load profile:', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to load profile',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

const updateProfile = async () => {
  loading.value = true
  try {
    const { data } = await api.put('/admin/profile', profile.value)
    auth.user = data.user
    $q.notify({
      type: 'positive',
      message: 'Profile updated successfully',
      position: 'top'
    })
  } catch (err) {
    console.error('Failed to update profile:', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to update profile',
      position: 'top'
    })
  } finally {
    loading.value = false
  }
}

const changePassword = async () => {
  changingPassword.value = true
  try {
    await api.post('/admin/change-password', passwordForm.value)
    $q.notify({
      type: 'positive',
      message: 'Password changed successfully',
      position: 'top'
    })
    passwordForm.value = {
      current_password: '',
      new_password: '',
      new_password_confirmation: ''
    }
  } catch (err) {
    console.error('Failed to change password:', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to change password',
      position: 'top'
    })
  } finally {
    changingPassword.value = false
  }
}

onMounted(loadProfile)
</script>
