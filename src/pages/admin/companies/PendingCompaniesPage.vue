<template>
  <q-page padding>
    <q-card flat bordered class="q-pa-md">
      <div class="row items-center justify-between q-mb-md">
        <div class="text-h6 text-weight-bold">
          Pending Company Approvals
        </div>
      </div>

      <q-table
        :rows="pendingCompanies"
        :columns="columns"
        row-key="id"
        flat
        bordered
        :loading="loading"
        no-data-label="No pending companies found"
      >
        <template #body-cell-actions="props">
          <q-td align="center">
            <q-btn
              label="Approve"
              color="green"
              size="sm"
              @click="approveCompany(props.row.id)"
              :loading="approvingId === props.row.id"
            />
          </q-td>
        </template>
      </q-table>
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'

const $q = useQuasar()

const pendingCompanies = ref([])
const loading = ref(false)
const approvingId = ref(null)

const columns = [
  { name: 'id', label: 'ID', field: 'id', sortable: true, align: 'left' },
  { name: 'name', label: 'Name', field: 'name', sortable: true, align: 'left' },
  { name: 'email', label: 'Email', field: 'email', align: 'left' },
  { name: 'phone', label: 'Phone', field: 'phone', align: 'left' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' }
]

const fetchPending = async () => {
  loading.value = true

  try {
    const response = await api.get('/admin/companies/pending')
    
    console.log('Pending Companies API Response:', response)
    console.log('Response Data:', response.data)
    
    if (Array.isArray(response.data)) {
      pendingCompanies.value = response.data
      console.log('Pending companies loaded:', pendingCompanies.value.length)
    } else {
      pendingCompanies.value = []
      console.warn('Unexpected response format:', response.data)
      $q.notify({
        type: 'warning',
        message: 'Unexpected data format received from server',
        position: 'top'
      })
    }
  } catch (err) {
    console.error('Failed to fetch pending companies:', err)
    console.error('Error details:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    pendingCompanies.value = []
    
    let errorMessage = 'Failed to load pending companies. Please try again.'
    if (err.response?.status === 401) {
      errorMessage = 'Authentication failed. Please login again.'
    } else if (err.response?.status === 403) {
      errorMessage = 'You do not have permission to view pending companies.'
    } else if (err.response?.status === 500) {
      errorMessage = 'Server error. Please check your backend logs. ' + (err.response?.data?.message || '')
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
        timeout: 5000
      })
    } else {
      alert(errorMessage)
    }
  } finally {
    loading.value = false
  }
}

const approveCompany = async (id) => {
  approvingId.value = id

  try {
    await api.post(`/admin/companies/${id}/approve`)
    $q.notify({
      type: 'positive',
      message: 'Company approved successfully',
      position: 'top'
    })
    await fetchPending()
  } catch (err) {
    console.error('Approval failed:', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to approve company. Please try again.',
      position: 'top'
    })
  } finally {
    approvingId.value = null
  }
}

onMounted(() => {
  fetchPending()
})
</script>
