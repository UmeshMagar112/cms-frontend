<template>
  <q-page padding>
    <q-card flat bordered class="q-pa-md">
      <div class="row items-center justify-between q-mb-md">
        <div class="text-h6 text-weight-bold">
          All Companies
        </div>
      </div>

      <q-table
        :rows="companies"
        :columns="columns"
        row-key="id"
        flat
        bordered
        :loading="loading"
        no-data-label="No companies found"
      >
        <template #body-cell-is_verified="props">
          <q-td>
            <q-badge
              :color="props.row.is_verified ? 'green' : 'orange'"
              outline
            >
              {{ props.row.is_verified ? 'Verified' : 'Pending' }}
            </q-badge>
          </q-td>
        </template>

        <template #body-cell-actions="props">
          <q-td align="center">
            <q-btn
              v-if="!props.row.is_verified"
              label="Approve"
              color="green"
              size="sm"
              @click="approveCompany(props.row.id)"
              :loading="approvingId === props.row.id"
            />
            <q-chip
              v-else
              label="Verified"
              color="blue"
              dense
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

const companies = ref([])
const loading = ref(false)
const approvingId = ref(null)

const columns = [
  { name: 'id', label: 'ID', field: 'id', sortable: true, align: 'left' },
  { name: 'name', label: 'Name', field: 'name', sortable: true, align: 'left' },
  { name: 'email', label: 'Email', field: 'email', align: 'left' },
  { name: 'phone', label: 'Phone', field: 'phone', align: 'left' },
  { name: 'is_verified', label: 'Status', field: 'is_verified', sortable: true, align: 'left' },
  { name: 'actions', label: 'Actions', field: 'actions', align: 'center' }
]

const fetchCompanies = async () => {
  loading.value = true
  try {
    const response = await api.get('/admin/companies')
    
    console.log('Companies API Response:', response)
    console.log('Response Data:', response.data)
    
    if (Array.isArray(response.data)) {
      companies.value = response.data
      console.log('Companies loaded:', companies.value.length)
    } else {
      companies.value = []
      console.warn('Unexpected response format:', response.data)
      $q.notify({
        type: 'warning',
        message: 'Unexpected data format received from server',
        position: 'top'
      })
    }
  } catch (err) {
    console.error('Failed to fetch companies:', err)
    console.error('Error details:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    companies.value = []
    
    let errorMessage = 'Failed to load companies. Please try again.'
    if (err.response?.status === 401) {
      errorMessage = 'Authentication failed. Please login again.'
    } else if (err.response?.status === 403) {
      errorMessage = 'You do not have permission to view companies.'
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
    await fetchCompanies()
  } catch (err) {
    console.error('Failed to approve company:', err)
    $q.notify({
      type: 'negative',
      message: err.response?.data?.message || 'Failed to approve company. Please try again.',
      position: 'top'
    })
  } finally {
    approvingId.value = null
  }
}

onMounted(fetchCompanies)
</script>
