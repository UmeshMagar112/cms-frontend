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
          aria-label="Menu"
        />
        <q-toolbar-title>
          CMS Admin Dashboard
        </q-toolbar-title>
        <q-space />
        <q-btn flat round dense icon="notifications" />
      </q-toolbar>
    </q-header>

    <AdminSidebar v-model="drawer" />

    <q-page-container>
      <router-view />
      <AdminFooter />
    </q-page-container>

  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import AdminSidebar from './admin/AdminSidebar.vue'
import AdminFooter from './admin/AdminFooter.vue'

const drawer = ref(true)
</script>
