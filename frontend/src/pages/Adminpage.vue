<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const users = ref([])
const loading = ref(false)
const saving = ref(false)
const search = ref('')
const statusFilter = ref('all')
const alertMsg = ref('')
const errorMsg = ref('')

const showForm = ref(false)
const isEditing = ref(false)
const form = ref({
  _id: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  userType: 'user',
  memberStatus: 'inactive',
  ticketNumber: ''
})

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${auth.token}` }
})

const filteredUsers = computed(() => {
  return users.value.filter((u) => {
    const matchesText = `${u.firstName} ${u.lastName} ${u.email} ${u.ticketNumber || ''}`
      .toLowerCase()
      .includes(search.value.toLowerCase())
    const matchesStatus = statusFilter.value === 'all' || u.memberStatus === statusFilter.value
    return matchesText && matchesStatus
  })
})

const loadUsers = async () => {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await axios.get(`${API_URL}/api/admin/users`, authHeaders())
    users.value = res.data
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Failed to load users.'
  } finally {
    loading.value = false
  }
}

const startCreate = () => {
  isEditing.value = false
  alertMsg.value = ''
  errorMsg.value = ''
  form.value = {
    _id: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    userType: 'user',
    memberStatus: 'inactive',
    ticketNumber: ''
  }
  showForm.value = true
}

const startEdit = (user) => {
  isEditing.value = true
  alertMsg.value = ''
  errorMsg.value = ''
  form.value = {
    _id: user._id,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    password: '',
    userType: user.userType || 'user',
    memberStatus: user.memberStatus || 'inactive',
    ticketNumber: user.ticketNumber || ''
  }
  showForm.value = true
}

const handleSubmit = async () => {
  saving.value = true
  alertMsg.value = ''
  errorMsg.value = ''

  try {
    if (isEditing.value) {
      const res = await axios.put(
        `${API_URL}/api/admin/users/${form.value._id}`,
        form.value,
        headersWithCheck()
      )
      const idx = users.value.findIndex((u) => u._id === form.value._id)
      if (idx !== -1) users.value[idx] = res.data

      if (res.data._id === auth.user?._id) {
        await auth.refreshUserProfile()
      }
      alertMsg.value = `Updated ${res.data.firstName} ${res.data.lastName}.`
    } else {
      const res = await axios.post(`${API_URL}/api/admin/users`, form.value, authHeaders())
      users.value.unshift(res.data)
      alertMsg.value = `Created ${res.data.firstName} ${res.data.lastName}.`
    }
    showForm.value = false
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Save failed.'
  } finally {
    saving.value = false
  }
}

const headersWithCheck = () => authHeaders()

const handleDelete = async (user) => {
  if (!confirm(`Delete ${user.email}?`)) return
  alertMsg.value = ''
  errorMsg.value = ''
  try {
    await axios.delete(`${API_URL}/api/admin/users/${user._id}`, authHeaders())
    users.value = users.value.filter((u) => u._id !== user._id)
    alertMsg.value = `Deleted ${user.email}.`
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Delete failed.'
  }
}

onMounted(loadUsers)
</script>

<template>
  <div class="container py-4">
    <!-- Top Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
      <div>
        <h3 class="mb-0">Admin - User Management</h3>
        <small class="text-muted">Manage users, roles, member status, and ticket numbers</small>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-outline-secondary btn-sm" @click="auth.setPage('home')">
          Back to Home
        </button>
        <button class="btn btn-primary btn-sm" @click="startCreate">
          + Add User
        </button>
      </div>
    </div>

    <!-- Alerts -->
    <div v-if="alertMsg" class="alert alert-success py-2">{{ alertMsg }}</div>
    <div v-if="errorMsg" class="alert alert-danger py-2">{{ errorMsg }}</div>

    <!-- Create / Edit Form -->
    <div v-if="showForm" class="card mb-4">
      <div class="card-header d-flex justify-content-between align-items-center">
        <strong>{{ isEditing ? 'Edit User' : 'Add New User' }}</strong>
        <button type="button" class="btn-close" @click="showForm = false"></button>
      </div>
      <div class="card-body">
        <form @submit.prevent="handleSubmit" class="row g-3">
          <div class="col-md-6">
            <label class="form-label">First Name</label>
            <input v-model="form.firstName" type="text" class="form-control" required />
          </div>
          <div class="col-md-6">
            <label class="form-label">Last Name</label>
            <input v-model="form.lastName" type="text" class="form-control" required />
          </div>
          <div class="col-md-6">
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="form-control" required />
          </div>
          <div class="col-md-6">
            <label class="form-label">
              Password <small class="text-muted">({{ isEditing ? 'leave blank to keep current' : 'required' }})</small>
            </label>
            <input
              v-model="form.password"
              type="password"
              class="form-control"
              :required="!isEditing"
            />
          </div>
          <div class="col-md-4">
            <label class="form-label">Role</label>
            <select v-model="form.userType" class="form-select">
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Member Status</label>
            <select v-model="form.memberStatus" class="form-select">
              <option value="inactive">inactive</option>
              <option value="active">active</option>
            </select>
          </div>
          <div class="col-md-4">
            <label class="form-label">Ticket Number</label>
            <input v-model="form.ticketNumber" type="text" class="form-control" />
          </div>
          <div class="col-12 d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-outline-secondary" @click="showForm = false">
              Cancel
            </button>
            <button type="submit" class="btn btn-success" :disabled="saving">
              {{ saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create User' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="row g-2 mb-3">
      <div class="col-md-8">
        <input
          v-model="search"
          type="text"
          class="form-control"
          placeholder="Search by name, email, or ticket number..."
        />
      </div>
      <div class="col-md-4">
        <select v-model="statusFilter" class="form-select">
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
    </div>

    <!-- Users Table -->
    <div class="table-responsive">
      <table class="table table-bordered table-hover align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th>Ticket #</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="6" class="text-center py-4 text-muted">Loading users...</td>
          </tr>
          <tr v-else-if="filteredUsers.length === 0">
            <td colspan="6" class="text-center py-4 text-muted">No users found.</td>
          </tr>
          <tr v-for="u in filteredUsers" :key="u._id">
            <td>{{ u.firstName }} {{ u.lastName }}</td>
            <td>{{ u.email }}</td>
            <td>
              <span :class="['badge', u.userType === 'admin' ? 'bg-warning text-dark' : 'bg-secondary']">
                {{ u.userType }}
              </span>
            </td>
            <td>
              <span :class="['badge', u.memberStatus === 'active' ? 'bg-success' : 'bg-danger']">
                {{ u.memberStatus }}
              </span>
            </td>
            <td>{{ u.ticketNumber || '-' }}</td>
            <td class="text-end">
              <button class="btn btn-sm btn-outline-primary me-2" @click="startEdit(u)">
                Edit
              </button>
              <button
                class="btn btn-sm btn-outline-danger"
                :disabled="u._id === auth.user?._id"
                @click="handleDelete(u)"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>