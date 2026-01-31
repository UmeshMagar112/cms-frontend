<template>
  <q-page padding>
    <div class="row items-center q-mb-lg">
      <div class="text-h4 text-weight-bolder">
        Admin Dashboard
      </div>
      <q-space />
      <q-btn flat round icon="notifications" />
    </div>

    <div class="row q-col-gutter-lg q-mb-lg">
      <div
        class="col-12 col-sm-6 col-md-3"
        v-for="stat in stats"
        :key="stat.label"
      >
        <q-card flat bordered>
          <q-card-section>
            <div class="text-grey-7 text-uppercase text-subtitle2">
              {{ stat.label }}
            </div>
            <div :class="`text-h4 text-weight-bold text-${stat.color}`">
              {{ stat.value }}
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-card flat bordered>
      <q-card-section>
        <div class="text-h6">Recent User Activity</div>
      </q-card-section>

      <q-separator />

      <q-table
        :rows="users"
        :columns="columns"
        row-key="id"
        flat
        :loading="loading"
        :pagination="{ rowsPerPage: 10 }"
        no-data-label="No users found"
      />
    </q-card>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { api } from 'boot/axios'

const $q = useQuasar()

const loading = ref(false)
const users = ref([])

const stats = ref([
  { label: 'Total Users', value: 0, color: 'primary' },
  { label: 'Total Jobs', value: 0, color: 'secondary' },
  { label: 'Pending Companies', value: 0, color: 'warning' },
  { label: 'Active Articles', value: 0, color: 'info' }
])

const columns = [
  { name: 'id', label: 'ID', field: 'id', sortable: true },
  { name: 'name', label: 'Name', field: 'name', sortable: true },
  { name: 'email', label: 'Email', field: 'email', sortable: true },
  { name: 'role', label: 'Role', field: row => {
    // Handle different role formats
    if (row.role?.name) return row.role.name
    if (row.roles && row.roles.length > 0) return row.roles[0].name
    return 'N/A'
  }}
]

const fetchDashboard = async () => {
  loading.value = true
  try {
    // Fetch all data in parallel - handle errors gracefully for endpoints that might not exist
    const [companiesRes, articlesRes, usersRes, jobsRes] = await Promise.allSettled([
      api.get('/admin/companies'),
      api.get('/admin/articles'),
      api.get('/admin/users').catch(() => null),
      api.get('/admin/jobs').catch(() => null)   
    ])

    // Handle Companies - Calculate pending companies
    if (companiesRes.status === 'fulfilled') {
      const companiesData = Array.isArray(companiesRes.value.data) 
        ? companiesRes.value.data 
        : (companiesRes.value.data?.data || [])
      
      const pendingCompanies = companiesData.filter(c => !c.is_verified)
      stats.value[2].value = pendingCompanies.length
      
      console.log('Companies loaded:', companiesData.length, 'Pending:', pendingCompanies.length)
    } else {
      console.warn('Failed to fetch companies:', companiesRes.reason)
      stats.value[2].value = 0
    }

    // Handle Articles - Calculate active articles
    if (articlesRes.status === 'fulfilled') {
      const articlesData = Array.isArray(articlesRes.value.data)
        ? articlesRes.value.data
        : (articlesRes.value.data?.data || [])
      
      const activeArticles = articlesData.filter(a => a.status === true)
      stats.value[3].value = activeArticles.length
      
      console.log('Articles loaded:', articlesData.length, 'Active:', activeArticles.length)
    } else {
      console.warn('Failed to fetch articles:', articlesRes.reason)
      stats.value[3].value = 0
    }

    // Handle Users - Optional endpoint
    if (usersRes.status === 'fulfilled' && usersRes.value) {
      const usersData = Array.isArray(usersRes.value.data)
        ? usersRes.value.data
        : (usersRes.value.data?.data || [])
      
      users.value = usersData.slice(0, 10) // Show latest 10 users
      stats.value[0].value = usersData.length
      
      console.log('Users loaded:', usersData.length)
    } else {
      // If users endpoint doesn't exist, try to get from companies and calculate
      // This is a fallback - you might want to create a users endpoint
      if (companiesRes.status === 'fulfilled') {
        const companiesData = Array.isArray(companiesRes.value.data)
          ? companiesRes.value.data
          : (companiesRes.value.data?.data || [])
        
        // Use companies as a sample (you should create a proper users endpoint)
        users.value = companiesData.slice(0, 5).map(c => ({
          id: c.id,
          name: c.name,
          email: c.email,
          roles: [{ name: 'Company' }]
        }))
        stats.value[0].value = companiesData.length
      } else {
        users.value = []
        stats.value[0].value = 0
      }
    }

    // Handle Jobs - Optional endpoint
    if (jobsRes.status === 'fulfilled' && jobsRes.value) {
      const jobsData = Array.isArray(jobsRes.value.data)
        ? jobsRes.value.data
        : (jobsRes.value.data?.data || [])
      
      stats.value[1].value = jobsData.length
      console.log('Jobs loaded:', jobsData.length)
    } else {
      // Jobs endpoint might not exist yet
      stats.value[1].value = 0
      console.log('Jobs endpoint not available')
    }

  } catch (err) {
    console.error('Failed to fetch dashboard data:', err)
    console.error('Error details:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    
    // Reset all values on error
    users.value = []
    stats.value[0].value = 0
    stats.value[1].value = 0
    stats.value[2].value = 0
    stats.value[3].value = 0
    
    let errorMessage = 'Failed to load dashboard data. Please try again.'
    if (err.response?.status === 401) {
      errorMessage = 'Authentication failed. Please login again.'
    } else if (err.response?.status === 500) {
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

onMounted(fetchDashboard)
</script>
