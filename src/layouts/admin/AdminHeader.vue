<template>
  <div class="row items-center q-mb-lg q-mt-md">
    <div class="text-h4 text-weight-bolder text-grey-9">
      {{ title }}
    </div>
    <q-space />
    <q-btn flat round icon="notifications" color="grey-7" />
  </div>
</template>

<script setup>
defineProps({ title: String })
</script>
