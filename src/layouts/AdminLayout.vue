<template>
  <q-layout view="lHh Lpr lFf" class="bg-grey-1">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          @click="drawer = !drawer"
          class="lt-lg"
          aria-label="Menu"
        />
        <q-toolbar-title>
          CMS Admin Dashboard
        </q-toolbar-title>
        <q-space />
      </q-toolbar>
    </q-header>

    <AdminSidebar v-model="drawer" />

    <q-page-container>
      <q-page class="q-pa-md">
        <router-view />
      </q-page>
      <AdminFooter />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import AdminSidebar from './admin/AdminSidebar.vue'
import AdminFooter from './admin/AdminFooter.vue'

const $q = useQuasar()

// Drawer open by default on desktop (lg and above), closed on mobile
const drawer = ref($q.screen.gt.md)
</script>