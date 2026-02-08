<template>
  <q-layout view="lHh Lpr lFf">

   
   

    <!-- Page Container -->
    <q-page-container class="bg-grey-1 q-pa-md">
      <router-view />
    </q-page-container>

  </q-layout>
</template>

<script setup>
</script>

<style scoped>
/* Smooth background gradient for header */
.q-header {
  background: linear-gradient(90deg, #1976d2, #42a5f5);
}

/* Page container with subtle shadow and rounded corners */
.q-page-container {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  min-height: calc(100vh - 64px); /* Adjust for header height */
}

/* Toolbar title styling */
.q-toolbar-title {
  letter-spacing: 1px;
}
</style>
