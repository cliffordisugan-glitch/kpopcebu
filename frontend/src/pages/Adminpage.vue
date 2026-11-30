<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import axios from 'axios'
import { BrowserMultiFormatReader } from '@zxing/browser'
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

// Search bar barcode & camera scanner state
const searchInputRef = ref(null)
const searchVideoRef = ref(null)
const isSearchCameraOpen = ref(false)
const searchScannerMessage = ref('')
const searchScanError = ref('')
let searchCodeReader = null
let searchControls = null

// Edit form barcode & camera scanner state
const ticketInputRef = ref(null)
const videoRef = ref(null)
const isCameraOpen = ref(false)
const scannerMessage = ref('')
const scanError = ref('')
let codeReader = null
let controls = null

const showForm = ref(false)
const form = ref({
  _id: '',
  firstName: '',
  lastName: '',
  email: '',
  group: '',
  memberStatus: 'inactive',
  ticketNumber: ''
})

const authHeaders = () => {
  const token =
    auth.token ||
    auth.accessToken ||
    localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    ''
  return {
    headers: { Authorization: `Bearer ${token}` }
  }
}

const filteredUsers = computed(() => {
  return users.value.filter((u) => {
    if (u.userType === 'admin') return false
    const matchesText = `${u.firstName} ${u.lastName} ${u.email} ${u.group || ''} ${u.ticketNumber || ''}`
      .toLowerCase()
      .includes(search.value.trim().toLowerCase())
    const matchesStatus = statusFilter.value === 'all' || u.memberStatus === statusFilter.value
    return matchesText && matchesStatus
  })
})

const escapeCsvCell = (value) => {
  const str = String(value ?? '')
  const escaped = str.replace(/"/g, '""')
  return /[",\n\r]/.test(escaped) ? `"${escaped}"` : escaped
}

const exportToExcel = () => {
  errorMsg.value = ''
  if (filteredUsers.value.length === 0) {
    errorMsg.value = 'No user rows available to export.'
    return
  }

  const headers = [
    'First Name',
    'Last Name',
    'Email',
    'Role',
    'Group',
    'Member Status',
    'Ticket Number'
  ]

  const rows = filteredUsers.value.map((u) => [
    u.firstName || '',
    u.lastName || '',
    u.email || '',
    u.userType || 'user',
    u.group || '',
    u.memberStatus || 'inactive',
    u.ticketNumber || ''
  ])

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(','))
  ].join('\r\n')

  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStamp = new Date().toISOString().slice(0, 10)

  link.href = url
  link.setAttribute('download', `kpopcebu-users-${dateStamp}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  alertMsg.value = `Exported ${filteredUsers.value.length} user(s) to Excel (.csv).`
}

// --- Search scanner helpers ---
const stopSearchCameraScanner = () => {
  if (searchControls) {
    searchControls.stop()
    searchControls = null
  }
  searchCodeReader = null
  isSearchCameraOpen.value = false
}

const focusSearchGunScanner = async () => {
  searchScanError.value = ''
  await nextTick()
  searchInputRef.value?.focus()
  searchInputRef.value?.select()
  searchScannerMessage.value = 'Ready to scan into search.'
}

const onSearchEnter = () => {
  search.value = String(search.value || '').trim()
  if (search.value) {
    searchScannerMessage.value = `Searching for: ${search.value}`
  }
}

const clearSearch = () => {
  search.value = ''
  searchScannerMessage.value = ''
  searchScanError.value = ''
  searchInputRef.value?.focus()
}

const toggleSearchCameraScanner = async () => {
  searchScanError.value = ''
  searchScannerMessage.value = ''

  if (isSearchCameraOpen.value) {
    stopSearchCameraScanner()
    return
  }

  stopCameraScanner()
  isSearchCameraOpen.value = true
  await nextTick()

  try {
    searchCodeReader = new BrowserMultiFormatReader()
    searchControls = await searchCodeReader.decodeFromConstraints(
      { video: { facingMode: { ideal: 'environment' } } },
      searchVideoRef.value,
      (result, err) => {
        if (result) {
          const code = result.getText().trim()
          search.value = code
          searchScannerMessage.value = `Scanned into search: ${code}`
          stopSearchCameraScanner()
        } else if (err && err.name !== 'NotFoundException') {
          searchScanError.value = 'Could not read barcode clearly. Adjust lighting or distance.'
        }
      }
    )
  } catch (err) {
    searchScanError.value = 'Camera unavailable. Allow camera permission and ensure HTTPS or localhost is used.'
    isSearchCameraOpen.value = false
  }
}

// --- Edit ticket scanner helpers ---
const stopCameraScanner = () => {
  if (controls) {
    controls.stop()
    controls = null
  }
  codeReader = null
  isCameraOpen.value = false
}

const closeForm = () => {
  stopCameraScanner()
  scannerMessage.value = ''
  scanError.value = ''
  showForm.value = false
}

const focusGunScanner = async () => {
  scanError.value = ''
  await nextTick()
  ticketInputRef.value?.focus()
  ticketInputRef.value?.select()
  scannerMessage.value = 'Ready for barcode scanner input.'
}

const onTicketEnter = () => {
  if (form.value.ticketNumber) {
    form.value.ticketNumber = String(form.value.ticketNumber).trim()
    scannerMessage.value = `Scanned ticket: ${form.value.ticketNumber}`
  }
}

const toggleCameraScanner = async () => {
  scanError.value = ''
  scannerMessage.value = ''

  if (isCameraOpen.value) {
    stopCameraScanner()
    return
  }

  stopSearchCameraScanner()
  isCameraOpen.value = true
  await nextTick()

  try {
    codeReader = new BrowserMultiFormatReader()
    controls = await codeReader.decodeFromConstraints(
      { video: { facingMode: { ideal: 'environment' } } },
      videoRef.value,
      (result, err) => {
        if (result) {
          form.value.ticketNumber = result.getText().trim()
          scannerMessage.value = `Camera scanned ticket: ${form.value.ticketNumber}`
          stopCameraScanner()
        } else if (err && err.name !== 'NotFoundException') {
          scanError.value = 'Could not read barcode clearly. Adjust lighting or distance.'
        }
      }
    )
  } catch (err) {
    scanError.value = 'Camera unavailable. Allow camera permission and ensure HTTPS or localhost is used.'
    isCameraOpen.value = false
  }
}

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

const startEdit = (user) => {
  stopCameraScanner()
  stopSearchCameraScanner()
  alertMsg.value = ''
  errorMsg.value = ''
  scannerMessage.value = ''
  scanError.value = ''
  form.value = {
    _id: user._id,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    group: user.group || '',
    memberStatus: user.memberStatus || 'inactive',
    ticketNumber: user.ticketNumber || ''
  }
  showForm.value = true
}

const handleSubmit = async () => {
  stopCameraScanner()
  saving.value = true
  alertMsg.value = ''
  errorMsg.value = ''

  try {
    const payload = {
      firstName: form.value.firstName,
      lastName: form.value.lastName,
      email: form.value.email,
      group: form.value.group,
      memberStatus: form.value.memberStatus,
      ticketNumber: form.value.ticketNumber
    }

    const res = await axios.put(
      `${API_URL}/api/admin/users/${form.value._id}`,
      payload,
      authHeaders()
    )

    const idx = users.value.findIndex((u) => u._id === form.value._id)
    if (idx !== -1) users.value[idx] = res.data

    if (res.data._id === auth.user?._id && typeof auth.refreshUserProfile === 'function') {
      await auth.refreshUserProfile()
    }

    alertMsg.value = `Updated ${res.data.firstName} ${res.data.lastName}.`
    showForm.value = false
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Save failed.'
  } finally {
    saving.value = false
  }
}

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
onBeforeUnmount(() => {
  stopCameraScanner()
  stopSearchCameraScanner()
})
</script>

<template>
  <div class="container py-4">
    <!-- Top Header -->
    <div class="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
      <div>
        <h3 class="mb-0">Admin - User Management</h3>
        <small class="text-muted">Manage users, groups, member status, and ticket numbers</small>
      </div>
      <div class="d-flex gap-2">
        <button
          type="button"
          class="btn btn-success btn-sm"
          :disabled="loading || filteredUsers.length === 0"
          @click="exportToExcel"
        >
          Export Data
        </button>
        <button class="btn btn-outline-secondary btn-sm" @click="auth.setPage('home')">
          Back to Home
        </button>
      </div>
    </div>

    <!-- Alerts -->
    <div v-if="alertMsg" class="alert alert-success py-2">{{ alertMsg }}</div>
    <div v-if="errorMsg" class="alert alert-danger py-2">{{ errorMsg }}</div>

    <!-- Edit User Form -->
    <div v-if="showForm" class="card mb-4">
      <div class="card-header d-flex justify-content-between align-items-center">
        <strong>Edit User</strong>
        <button type="button" class="btn-close" @click="closeForm"></button>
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
          <div class="col-md-12">
            <label class="form-label">Email</label>
            <input v-model="form.email" type="email" class="form-control" required />
          </div>
          <div class="col-md-4">
            <label class="form-label">Group</label>
            <select v-model="form.group" class="form-select">
              <option value="">-- None --</option>
              <option value="Red">Red</option>
              <option value="Yellow">Yellow</option>
              <option value="Red Guest">Red Guest</option>
              <option value="Yellow Guest">Yellow Guest</option>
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
            <div class="input-group">
              <input
                ref="ticketInputRef"
                v-model="form.ticketNumber"
                type="text"
                class="form-control"
                placeholder="Leave blank or scan"
                @keydown.enter.prevent="onTicketEnter"
              />
              <button
                type="button"
                class="btn btn-outline-secondary"
                title="Focus input for handheld barcode scanner"
                @click="focusGunScanner"
              >
                Gun
              </button>
              <button
                type="button"
                class="btn btn-outline-primary"
                title="Scan barcode using camera"
                @click="toggleCameraScanner"
              >
                {{ isCameraOpen ? 'Stop' : 'Camera' }}
              </button>
            </div>

            <div v-if="scannerMessage" class="form-text text-success">{{ scannerMessage }}</div>
            <div v-if="scanError" class="form-text text-danger">{{ scanError }}</div>

            <div v-if="isCameraOpen" class="mt-2 border rounded p-2 bg-light">
              <video ref="videoRef" class="w-100 rounded" style="max-height: 200px; object-fit: cover;"></video>
              <div class="d-flex justify-content-between align-items-center mt-2">
                <small class="text-muted">Hold barcode or QR code in view</small>
                <button type="button" class="btn btn-sm btn-outline-danger" @click="stopCameraScanner">
                  Close
                </button>
              </div>
            </div>
          </div>
          <div class="col-12 d-flex justify-content-end gap-2">
            <button type="button" class="btn btn-outline-secondary" @click="closeForm">
              Cancel
            </button>
            <button type="submit" class="btn btn-success" :disabled="saving">
              {{ saving ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="row g-2 mb-3">
      <div class="col-md-8">
        <div class="input-group">
          <input
            ref="searchInputRef"
            v-model="search"
            type="text"
            class="form-control"
            placeholder="Search or scan barcode by name, email, group, or ticket #..."
            @keydown.enter.prevent="onSearchEnter"
          />
          <button
            v-if="search"
            type="button"
            class="btn btn-outline-secondary"
            title="Clear search"
            @click="clearSearch"
          >
            Clear
          </button>
          <button
            type="button"
            class="btn btn-outline-secondary"
            title="Focus search input for handheld barcode scanner"
            @click="focusSearchGunScanner"
          >
            Gun
          </button>
          <button
            type="button"
            class="btn btn-outline-primary"
            title="Scan barcode using camera to search"
            @click="toggleSearchCameraScanner"
          >
            {{ isSearchCameraOpen ? 'Stop' : 'Camera' }}
          </button>
        </div>

        <div v-if="searchScannerMessage" class="form-text text-success">{{ searchScannerMessage }}</div>
        <div v-if="searchScanError" class="form-text text-danger">{{ searchScanError }}</div>

        <div v-if="isSearchCameraOpen" class="mt-2 border rounded p-2 bg-light">
          <video ref="searchVideoRef" class="w-100 rounded" style="max-height: 200px; object-fit: cover;"></video>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <small class="text-muted">Hold barcode or QR code in view to filter users</small>
            <button type="button" class="btn btn-sm btn-outline-danger" @click="stopSearchCameraScanner">
              Close
            </button>
          </div>
        </div>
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
            <th>Group</th>
            <th>Status</th>
            <th>Ticket #</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="loading">
            <td colspan="7" class="text-center py-4 text-muted">Loading users...</td>
          </tr>
          <tr v-else-if="filteredUsers.length === 0">
            <td colspan="7" class="text-center py-4 text-muted">No users found.</td>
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
              <span
                v-if="u.group"
                :class="[
                  'badge',
                  u.group.startsWith('Red') ? 'bg-danger' : 'bg-warning text-dark'
                ]"
              >
                {{ u.group }}
              </span>
              <span v-else class="text-muted">-</span>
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