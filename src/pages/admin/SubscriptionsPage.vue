<template>
  <q-page padding>
    <q-card flat bordered class="q-pa-md">
      <div class="row items-center justify-between q-mb-md">
        <div class="text-h6 text-weight-bold">Subscriptions</div>
        <q-btn
          v-if="canCreate"
          label="New Subscription"
          color="primary"
          icon="add"
          @click="showCreateModal = true"
        />
      </div>

      <q-table
        :rows="subscriptions"
        :columns="subscriptionColumns"
        row-key="id"
        flat
        bordered
        :loading="loading"
        no-data-label="No subscriptions found"
      >
        <template #body-cell-status="props">
          <q-td>
            <q-badge :color="props.row.status ? 'green' : 'grey'" outline>
              {{ props.row.status ? 'Active' : 'Inactive' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td align="right">
            <q-btn 
              v-if="canEdit"
              flat 
              dense 
              icon="edit" 
              color="primary" 
              @click="goEdit(props.row.id)" 
            />
            <q-btn 
              v-if="canDelete"
              flat 
              dense 
              icon="delete" 
              color="negative" 
              @click="remove(props.row.id)" 
            />
            <span v-if="!canEdit && !canDelete" class="text-grey-6 text-caption">View Only</span>
          </q-td>
        </template>
      </q-table>

      <q-dialog v-model="showCreateModal" persistent>
        <q-card style="min-width: 400px;">
          <q-card-section>
            <div class="text-h6">Create New Subscription</div>
          </q-card-section>

          <q-card-section>
            <q-input 
              filled 
              v-model="newSubscription.name" 
              label="Name" 
              dense 
              :rules="[val => !!val || 'Name is required']"
            />
            <q-input 
              filled 
              v-model.number="newSubscription.price" 
              label="Price" 
              type="number" 
              dense 
              class="q-mt-sm"
              :rules="[val => val > 0 || 'Price must be greater than 0']"
            />
            <q-input 
              filled 
              v-model.number="newSubscription.duration" 
              label="Duration (Days)" 
              type="number" 
              dense 
              class="q-mt-sm"
              :rules="[val => val > 0 || 'Duration must be greater than 0']"
            />
            <q-toggle v-model="newSubscription.status" label="Active?" class="q-mt-sm"/>
          </q-card-section>

          <q-card-actions align="right">
            <q-btn flat label="Cancel" color="negative" v-close-popup :disable="creating" />
            <q-btn 
              flat 
              label="Create" 
              color="primary" 
              @click="createSubscription"
              :loading="creating"
              :disable="creating"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'

const $q = useQuasar()

const loading = ref(false)

// Table columns
const subscriptionColumns = [
  { name: 'name', label: 'Name', field: 'name', align: 'left', sortable: true },
  { name: 'price', label: 'Price', field: 'price', align: 'left', sortable: true },
  { name: 'duration', label: 'Duration (Days)', field: 'duration', align: 'left', sortable: true },
  { name: 'status', label: 'Status', field: 'status', align: 'left' },
  { name: 'actions', label: 'Actions', align: 'right' }
]

// Subscriptions data
const subscriptions = ref([])

const canCreate = ref(true) 
const canEdit = ref(false)   
const canDelete = ref(false)  

// Modal & form state
const showCreateModal = ref(false)
const newSubscription = ref({ name: '', price: 0, duration: 30, status: true })
const creating = ref(false)

const fetchSubscriptions = async () => {
  loading.value = true
  try {
    const response = await api.get('/subscriptions')
    
    console.log('Subscriptions API Response:', response)
    console.log('Response Data:', response.data)
    
    if (Array.isArray(response.data)) {
      subscriptions.value = response.data
      console.log('Subscriptions loaded:', subscriptions.value.length)
    } else if (response.data && Array.isArray(response.data.data)) {
      subscriptions.value = response.data.data
    } else if (response.data && response.data.subscriptions && Array.isArray(response.data.subscriptions)) {
      subscriptions.value = response.data.subscriptions
    } else {
      subscriptions.value = []
      console.warn('Unexpected response format:', response.data)
      if ($q && $q.notify) {
        $q.notify({
          type: 'warning',
          message: 'Unexpected data format received from server',
          position: 'top'
        })
      }
    }
  } catch (err) {
    console.error('Failed to fetch subscriptions:', err)
    console.error('Error details:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    
    subscriptions.value = []
    
    let errorMessage = 'Failed to load subscriptions. Please try again.'
    if (err.response?.status === 500) {
      errorMessage = 'Server error. Please check your backend logs.'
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
    loading.value = false
  }
}

// Handlers
const createSubscription = async () => {
  if (!newSubscription.value.name || newSubscription.value.price <= 0 || newSubscription.value.duration <= 0) {
    if ($q && $q.notify) {
      $q.notify({
        type: 'warning',
        message: 'Please fill all required fields correctly',
        position: 'top'
      })
    }
    return
  }

  creating.value = true
  try {
    // Try admin endpoint first
    await api.post('/admin/subscriptions', newSubscription.value)
    
    if ($q && $q.notify) {
      $q.notify({
        type: 'positive',
        message: 'Subscription created successfully',
        position: 'top'
      })
    }
    
    newSubscription.value = { name: '', price: 0, duration: 30, status: true }
    showCreateModal.value = false
    await fetchSubscriptions()
  } catch (err) {
    console.error('Failed to create subscription:', err)
    
    let errorMessage = 'Failed to create subscription. Please try again.'
    
    // Handle 404 - route not found
    if (err.response?.status === 404) {
      errorMessage = 'Create subscription endpoint not found. Please add POST /admin/subscriptions route to your backend.'
    } else if (err.response?.status === 422) {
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
    } else if (err.response?.data?.error) {
      errorMessage = err.response.data.error
    }
    
    if ($q && $q.notify) {
      $q.notify({
        type: 'negative',
        message: errorMessage,
        position: 'top',
        timeout: 7000
      })
    } else {
      alert(errorMessage)
    }
  } finally {
    creating.value = false
  }
}

const remove = async (id) => {
  $q.dialog({
    title: 'Confirm Delete',
    message: 'Are you sure you want to delete this subscription? This action cannot be undone.',
    cancel: true,
    persistent: true
  }).onOk(async () => {
    try {
      await api.delete(`/admin/subscriptions/${id}`).catch(async () => {
        return await api.delete(`/subscriptions/${id}`)
      })
      
      if ($q && $q.notify) {
        $q.notify({
          type: 'positive',
          message: 'Subscription deleted successfully',
          position: 'top'
        })
      }
      
      await fetchSubscriptions()
    } catch (err) {
      console.error('Failed to delete subscription:', err)
      
      let errorMessage = 'Failed to delete subscription. Please try again.'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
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

const goEdit = (id) => {
  if ($q && $q.notify) {
    $q.notify({
      type: 'info',
      message: `Edit subscription ID: ${id} - Add PUT endpoint to enable editing`,
      position: 'top'
    })
  }
}

onMounted(fetchSubscriptions)
</script>
