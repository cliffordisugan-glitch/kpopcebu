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

// Barcode & camera scanner state
const ticketInputRef = ref(null)
const videoRef = ref(null)
const isCameraOpen = ref(false)
const scannerMessage = ref('')
const scanError = ref('')
let codeReader = null
let controls = null

const showForm = ref(false)
const isEditing = ref(false)
const form = ref({
  _id: '',
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  userType: 'user',
  group: '',
  memberStatus: 'inactive',
  ticketNumber: ''
})

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${auth.token}` }
})

const filteredUsers = computed(() => {
  return users.value.filter((u) => {
    const matchesText = `${u.firstName} ${u.lastName} ${u.email} ${u.group || ''} ${u.ticketNumber || ''}`
      .toLowerCase()
      .includes(search.value.toLowerCase())
    const matchesStatus = statusFilter.value === 'all' || u.memberStatus === statusFilter.value
    return matchesText && matchesStatus
  })
})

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

const startCreate = () => {
  stopCameraScanner()
  isEditing.value = false
  alertMsg.value = ''
  errorMsg.value = ''
  scannerMessage.value = ''
  scanError.value = ''
  form.value = {
    _id: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    userType: 'user',
    group: '',
    memberStatus: 'inactive',
    ticketNumber: ''
  }
  showForm.value = true
}

const startEdit = (user) => {
  stopCameraScanner()
  isEditing.value = true
  alertMsg.value = ''
  errorMsg.value = ''
  scannerMessage.value = ''
  scanError.value = ''
  form.value = {
    _id: user._id,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    email: user.email || '',
    password: '',
    userType: user.userType || 'user',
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
    alertMsg.value =