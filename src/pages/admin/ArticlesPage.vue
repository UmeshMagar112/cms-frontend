<template>
  <q-page padding>
    <q-card flat bordered class="q-pa-md">

      <div class="row items-center justify-between q-mb-md">
        <div class="text-h6 text-weight-bold">
          Articles
        </div>

        <q-btn
          color="primary"
          icon="add"
          label="New Article"
          to="/admin/articles/create"
        />
      </div>

      <q-table
        :rows="articles"
        :columns="columns"
        row-key="id"
        :loading="loading"
        flat
        bordered
      >
        <template #body-cell-status="props">
          <q-td>
            <q-badge
              :color="props.row.status ? 'green' : 'grey'"
              outline
            >
              {{ props.row.status ? 'Published' : 'Draft' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td align="right">
            <q-btn
              flat
              dense
              round
              icon="edit"
              color="primary"
              @click="editArticle(props.row.id)"
            />
            <q-btn
              flat
              dense
              round
              icon="delete"
              color="negative"
              @click="deleteArticle(props.row.id)"
            />
          </q-td>
        </template>

      </q-table>

    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'

const router = useRouter()
const $q = useQuasar()

const loading = ref(false)
const articles = ref([])

const columns = [
  {
    name: 'title',
    label: 'Title',
    field: 'title',
    align: 'left',
    sortable: true
  },
  {
    name: 'status',
    label: 'Status',
    field: 'status',
    align: 'left'
  },
  {
    name: 'published_at',
    label: 'Published At',
    field: 'published_at',
    align: 'left',
    format: (val) => val ? new Date(val).toLocaleDateString() : 'N/A'
  },
  {
    name: 'actions',
    label: 'Actions',
    align: 'right'
  }
]

const fetchArticles = async () => {
  loading.value = true
  try {
    const response = await api.get('/admin/articles')
    
    if (Array.isArray(response.data)) {
      articles.value = response.data
      console.log('Articles loaded:', articles.value.length)
    } else {
      articles.value = []
      console.warn('Unexpected response format:', response.data)
      if ($q && $q.notify) {
        $q.notify({
          type: 'warning',
          message: 'Unexpected data format received from server',
          position: 'top'
        })
      }
    }
  } catch (error) {
    console.error('Failed to fetch articles:', error)
    console.error('Error details:', {
      message: error.message,
      response: error.response,
      status: error.response?.status,
      data: error.response?.data
    })
    articles.value = []
    
    let errorMessage = 'Failed to load articles. Please try again.'
    if (error.response?.status === 401) {
      errorMessage = 'Authentication failed. Please login again.'
    } else if (error.response?.status === 403) {
      errorMessage = 'You do not have permission to view articles.'
    } else if (error.response?.status === 500) {
      errorMessage = 'Server error. Please check your backend logs.'
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message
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
    loading.value = false
  }
}


const editArticle = id => {
  router.push(`/admin/articles/${id}/edit`)
}


const deleteArticle = async id => {
  $q.dialog({
    title: 'Confirm Delete',
    message: 'Are you sure you want to delete this article? This action cannot be undone.',
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await api.delete(`/admin/articles/${id}`)
      
      // Remove from list
      articles.value = articles.value.filter(article => article.id !== id)
      
      if ($q && $q.notify) {
        $q.notify({
          type: 'positive',
          message: 'Article deleted successfully',
          position: 'top'
        })
      }
    } catch (error) {
      console.error('Failed to delete article:', error)
      
      let errorMessage = 'Failed to delete article. Please try again.'
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      }
      
      if ($q && $q.notify) {
        $q.notify({
          type: 'negative',
          message: errorMessage,
          position: 'top'
        })
      } else {
        alert(errorMessage)
      }
    }
  })
}

onMounted(fetchArticles)
</script>
