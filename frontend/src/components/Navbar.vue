<script setup>
import { computed } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const isLoggedIn = computed(() => Boolean(auth.token))
const isAdmin = computed(() => auth.user?.userType === 'admin')
const displayName = computed(() => {
  const first = auth.user?.firstName || ''
  const last = auth.user?.lastName || ''
  const full = `${first} ${last}`.trim()
  return full || auth.user?.email || 'Member'
})

const goTo = (page) => {
  if (typeof auth.setPage === 'function') {
    auth.setPage(page)
  } else {
    auth.currentPage = page
  }
}

const handleLogout = () => {
  if (typeof auth.logout === 'function') {
    auth.logout()
  } else {
    auth.token = ''
    auth.user = null
    localStorage.removeItem('token')
  }
  goTo('home')
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary sticky-top">
    <div class="container">
      <a
        class="navbar-brand fw-bold"
        href="#"
        @click.prevent="goTo('home')"
      >
        KpopCebu
      </a>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#kpopCebuNavbar"
        aria-controls="kpopCebuNavbar"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div id="kpopCebuNavbar" class="collapse navbar-collapse">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <a
              class="nav-link"
              href="#"
              @click.prevent="goTo('home')"
            >
              Home
            </a>
          </li>

          <li v-if="isLoggedIn" class="nav-item">
            <a
              class="nav-link"
              href="#"
              @click.prevent="goTo('profile')"
            >
              My Pass
            </a>
          </li>

          <li v-if="isAdmin" class="nav-item">
            <a
              class="nav-link text-warning fw-semibold"
              href="#"
              @click.prevent="goTo('admin')"
            >
              Admin Panel
            </a>
          </li>
        </ul>

        <div class="d-flex align-items-center gap-2">
          <template v-if="isLoggedIn">
            <span class="navbar-text text-light small me-1">
              {{ displayName }}
            </span>
            <button
              type="button"
              class="btn btn-outline-light btn-sm"
              @click="handleLogout"
            >
              Log Out
            </button>
          </template>

          <template v-else>
            <button
              type="button"
              class="btn btn-outline-light btn-sm"
              @click="goTo('login')"
            >
              Log In
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              @click="goTo('register')"
            >
              Register
            </button>
          </template>
        </div>
      </div>
    </div>
  </nav>
</template>