<script setup>
import { computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import loginBgVideo from '../media/videos/login.mp4'

const emit = defineEmits(['go-to-login', 'go-to-signup', 'logout'])
const authStore = useAuthStore()

const user = computed(() => authStore.user)
const fullName = computed(() => authStore.fullName)
const isAdmin = computed(() => user.value?.userType === 'admin')

const memberStatus = computed(() => {
  if (!user.value) return 'guest'
  return (user.value.memberStatus || 'inactive').toLowerCase()
})

const isMemberActive = computed(() => Boolean(user.value) && memberStatus.value === 'active')

const memberStatusBadgeText = computed(() => {
  if (!user.value) return 'Guest'
  return isMemberActive.value ? 'Active' : 'Inactive'
})

const memberStatusBadgeClass = computed(() => {
  if (!user.value) return 'bg-secondary'
  return isMemberActive.value ? 'bg-success' : 'bg-warning text-dark'
})

const handleLogout = () => {
  authStore.logout()
  emit('logout')
}

onMounted(() => {
  if (!authStore.user) {
    authStore.restoreSession()
  }
})
</script>

<template>
  <div class="position-relative min-vh-100 d-flex flex-column text-white overflow-hidden">
    <!-- Fullscreen Background Video -->
    <video
      :src="loginBgVideo"
      autoplay
      loop
      muted
      playsinline
      class="position-fixed top-0 start-0 w-100 h-100 object-fit-cover"
      style="z-index: -2;"
    ></video>

    <!-- Dark Overlay for Readability -->
    <div
      class="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-50"
      style="z-index: -1;"
    ></div>

    <!-- Top Navigation Bar -->
    <nav
      class="navbar navbar-expand-lg navbar-dark bg-dark bg-opacity-75 border-bottom border-light border-opacity-25 px-3 px-md-5 py-3"
      style="backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
    >
      <div class="container-fluid">
        <a class="navbar-brand fw-bold fs-4 text-white" href="#" @click.prevent>
          KpopCebu
        </a>

        <div class="d-flex align-items-center gap-2">
          <template v-if="user">
            <span class="badge bg-info text-dark d-none d-sm-inline-block px-3 py-2">
              {{ fullName }}
            </span>
            <button
              type="button"
              class="btn btn-outline-light btn-sm px-3"
              @click="handleLogout"
            >
              Log Out
            </button>
          </template>
          <template v-else>
            <button
              type="button"
              class="btn btn-outline-light btn-sm px-3"
              @click="emit('go-to-login')"
            >
              Log In
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm px-3"
              @click="emit('go-to-signup')"
            >
              Sign Up
            </button>
          </template>
        </div>
      </div>
    </nav>

    <!-- Main Hero & Member Pass Section -->
    <main class="container my-auto py-5 px-3">
      <div class="row g-4 align-items-center">
        <!-- Hero Intro -->
        <div class="col-12 col-lg-7">
          <span class="badge rounded-pill bg-primary bg-opacity-75 mb-3 px-3 py-2">
            Cebu K-Pop Community & Events
          </span>
          <h1 class="display-5 fw-bold mb-3">
            Welcome to KpopCebu<span v-if="user">, {{ user.firstName }}</span>!
          </h1>
          <p class="lead text-white-75 mb-4">
            Connect with fellow fans in Cebu, stay updated on cupsleeve events, dance showcases, and community gatherings, and keep your event pass ready.
          </p>

          <div v-if="!user" class="d-flex flex-wrap gap-3">
            <button
              type="button"
              class="btn btn-primary btn-lg px-4 fw-semibold"
              @click="emit('go-to-signup')"
            >
              Get Started
            </button>
            <button
              type="button"
              class="btn btn-outline-light btn-lg px-4"
              @click="emit('go-to-login')"
            >
              Sign In
            </button>
          </div>
        </div>

        <!-- Member Pass / Status Card -->
        <div class="col-12 col-lg-5">
          <div
            class="card shadow-lg border border-light border-opacity-25 bg-dark bg-opacity-50 text-white"
            style="backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
          >
            <div class="card-body p-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0">Member Pass</h5>
                <span class="badge" :class="memberStatusBadgeClass">
                  {{ memberStatusBadgeText }}
                </span>
              </div>

              <template v-if="user">
                <p class="text-white-50 small mb-1">Member Name</p>
                <p class="fw-semibold mb-3">{{ fullName }}</p>

                <p class="text-white-50 small mb-1">Email</p>
                <p class="mb-3">{{ user.email }}</p>

                <p class="text-white-50 small mb-1">Assigned Ticket Number</p>
                <p class="fw-bold text-info fs-5 mb-0">
                  {{ user.ticketNumber || 'none assigned' }}
                </p>

                <div
                  v-if="!isMemberActive"
                  class="alert alert-warning mt-3 mb-0 py-2 small text-dark"
                >
                  Pass status is currently <strong>inactive</strong>. An admin must activate your membership before event check-in.
                </div>

                <div v-if="isAdmin" class="alert alert-info mt-3 mb-0 py-2 small text-dark">
                  Admin role detected — admin tools can be mounted here later.
                </div>
              </template>

              <template v-else>
                <p class="text-white-50 mb-3">
                  Log in or register to view your account details and assigned ticket number.
                </p>
                <button
                  type="button"
                  class="btn btn-outline-info w-100"
                  @click="emit('go-to-login')"
                >
                  Go to Login
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>

      <!-- Community Highlights -->
      <div class="row g-4 mt-4">
        <div class="col-12 col-md-4">
          <div
            class="card h-100 border border-light border-opacity-25 bg-dark bg-opacity-50 text-white"
            style="backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
          >
            <div class="card-body p-4">
              <h5 class="fw-bold mb-2">Cupsleeve & Fan Meets</h5>
              <p class="text-white-50 small mb-0">
                Discover birthday cafes, fan projects, and meetups around Cebu City and Mandaue.
              </p>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div
            class="card h-100 border border-light border-opacity-25 bg-dark bg-opacity-50 text-white"
            style="backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
          >
            <div class="card-body p-4">
              <h5 class="fw-bold mb-2">Random Play & Showcases</h5>
              <p class="text-white-50 small mb-0">
                Join local cover crews, open dance sessions, and live community performances.
              </p>
            </div>
          </div>
        </div>

        <div class="col-12 col-md-4">
          <div
            class="card h-100 border border-light border-opacity-25 bg-dark bg-opacity-50 text-white"
            style="backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
          >
            <div class="card-body p-4">
              <h5 class="fw-bold mb-2">Event Pass Ready</h5>
              <p class="text-white-50 small mb-0">
                Your account automatically receives a unique ticket code for future event check-ins.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.text-white-75 {
  color: rgba(255, 255, 255, 0.78);
}
</style>