<template>
  <q-page padding>
    <q-card
      flat
      bordered
      class="q-pa-lg"
      style="max-width: 800px; margin: auto;"
    >
      <div class="text-h6 q-mb-md">
        {{ isEdit ? 'Edit Article' : 'Create Article' }}
      </div>

      <q-form @submit="submit">
        <q-input
          v-model="form.title"
          label="Title"
          outlined
          required
          class="q-mb-md"
        />

        <q-input
          v-model="form.excerpt"
          label="Excerpt"
          type="textarea"
          outlined
          class="q-mb-md"
        />

        <q-input
          v-model="form.content"
          label="Content"
          type="textarea"
          outlined
          rows="6"
          required
          class="q-mb-md"
        />

        <q-file
          v-model="image"
          label="Featured Image"
          outlined
          accept="image/*"
          class="q-mb-md"
        />

        <q-select
          v-model="form.status"
          :options="statusOptions"
          label="Status"
          outlined
          emit-value
          map-options
          class="q-mb-md"
        />

        <q-input
          v-if="form.status === true"
          v-model="form.published_at"
          type="datetime-local"
          label="Publish Date"
          outlined
          required
          class="q-mb-md"
        />

        <div class="row justify-end q-gutter-sm">
          <q-btn flat label="Cancel" @click="back" :disable="saving" />
          <q-btn 
            color="primary" 
            type="submit" 
            label="Save" 
            :loading="saving"
            :disable="saving"
          />
        </div>
      </q-form>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'

const $q = useQuasar()

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => Boolean(route.params.id))

const form = ref({
  title: '',
  excerpt: '',
  content: '',
  status: false,
  published_at: null
})

const image = ref(null)
const saving = ref(false)

const statusOptions = [
  { label: 'Draft', value: false },
  { label: 'Published', value: true }
]

const loadArticle = async () => {
  try {
    const response = await api.get(`/admin/articles/${route.params.id}`)
    const data = response.data
    
    form.value = {
      title: data.title || '',
      excerpt: data.excerpt || '',
      content: data.content || '',
      status: data.status ?? false, 
      published_at: data.published_at ? formatDateForInput(data.published_at) : null
    }
  } catch (err) {
    console.error('Failed to load article:', err)
    
    let errorMessage = 'Failed to load article. Please try again.'
    if (err.response?.data?.message) {
      errorMessage = err.response.data.message
    }
    
    if ($q && $q.notify) {
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top'
      })
    }
    router.push('/admin/articles')
  }
}

const formatDateForInput = (dateString) => {
  if (!dateString) return null
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

const submit = async () => {
  if (!form.value.title || !form.value.content) {
    if ($q && $q.notify) {
      $q.notify({
        type: 'warning',
        message: 'Title and content are required',
        position: 'top'
      })
    }
    return
  }

  // Validate published_at if status is true
  if (form.value.status && !form.value.published_at) {
    if ($q && $q.notify) {
      $q.notify({
        type: 'warning',
        message: 'Published date is required when status is Published',
        position: 'top'
      })
    }
    return
  }

  saving.value = true

  try {
    const formData = new FormData()

    // Append text fields
    formData.append('title', form.value.title)
    formData.append('content', form.value.content)
    formData.append('status', form.value.status ? '1' : '0')
    
    if (form.value.excerpt) {
      formData.append('excerpt', form.value.excerpt)
    }

    if (form.value.status && form.value.published_at) {
      const publishedDate = new Date(form.value.published_at).toISOString()
      formData.append('published_at', publishedDate)
    }

    if (image.value) {
      formData.append('featured_image', image.value)
    }

    if (isEdit.value) {
      await api.put(`/admin/articles/${route.params.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if ($q && $q.notify) {
        $q.notify({
          type: 'positive',
          message: 'Article updated successfully',
          position: 'top'
        })
      }
    } else {
      await api.post('/admin/articles', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      if ($q && $q.notify) {
        $q.notify({
          type: 'positive',
          message: 'Article created successfully',
          position: 'top'
        })
      }
    }
    
    router.push('/admin/articles')
  } catch (err) {
    console.error('Failed to save article:', err)
    console.error('Error details:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    
    let errorMessage = 'Failed to save article. Please try again.'
    if (err.response?.status === 422) {
      // Validation errors
      const errors = err.response.data.errors
      if (errors) {
        const firstError = Object.values(errors)[0]
        errorMessage = Array.isArray(firstError) ? firstError[0] : firstError
      } else {
        errorMessage = err.response.data.message || 'Validation failed'
      }
    } else if (err.response?.data?.message) {
      errorMessage = err.response.data.message
    }
    
    if ($q && $q.notify) {
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
        timeout: 5000
      })
    } else {
      alert(errorMessage)
    }
  } finally {
    saving.value = false
  }
}

const back = () => router.push('/admin/articles')

onMounted(() => {
  if (isEdit.value) {
    loadArticle()
  }
})
</script>
