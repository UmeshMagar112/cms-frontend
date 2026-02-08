<template>
  <q-drawer
    v-model="drawerModel"
    show-if-above
    bordered
    class="bg-white"
    :width="280"
    :breakpoint="1024"
  >
    <q-scroll-area class="fit">
      <q-list>
        <q-item-label header class="text-weight-bold">Admin Menu</q-item-label>

        <q-item clickable v-ripple to="/admin/dashboard" exact>
          <q-item-section avatar><q-icon name="dashboard" /></q-item-section>
          <q-item-section>Dashboard</q-item-section>
        </q-item>

        <q-expansion-item icon="business" label="Companies" default-opened>
          <q-item clickable v-ripple class="q-ml-md" to="/admin/companies/pending">
            <q-item-section avatar>
              <q-icon name="pending_actions" color="warning" />
            </q-item-section>
            <q-item-section>Pending Approval</q-item-section>
          </q-item>

          <q-item clickable v-ripple class="q-ml-md" to="/admin/companies/list">
            <q-item-section avatar><q-icon name="list" /></q-item-section>
            <q-item-section>All Companies</q-item-section>
          </q-item>
        </q-expansion-item>

        <q-item clickable v-ripple to="/admin/articles">
          <q-item-section avatar><q-icon name="article" /></q-item-section>
          <q-item-section>Articles</q-item-section>
        </q-item>

        <q-item clickable v-ripple to="/admin/subscriptions">
          <q-item-section avatar><q-icon name="card_membership" /></q-item-section>
          <q-item-section>Subscriptions</q-item-section>
        </q-item>

        <q-separator class="q-my-md" />

        <q-item clickable v-ripple to="/admin/profile">
          <q-item-section avatar><q-icon name="person" /></q-item-section>
          <q-item-section>My Profile</q-item-section>
        </q-item>

        <q-item clickable v-ripple class="text-negative" @click="handleLogout">
          <q-item-section avatar><q-icon name="logout" /></q-item-section>
          <q-item-section>Logout</q-item-section>
        </q-item>
      </q-list>
    </q-scroll-area>
  </q-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from 'stores/auth'
import { useRouter } from 'vue-router'

const props = defineProps({
  modelValue: Boolean
})

const emit = defineEmits(['update:modelValue'])

const auth = useAuthStore()
const router = useRouter()

const drawerModel = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const handleLogout = async () => {
  await auth.logout()
  router.push('/login')
}
</script>