<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from './stores/auth'
import Navbar from './components/Navbar.vue'
import Homepage from './pages/Homepage.vue'
import Loginpage from './pages/Loginpage.vue'
import Signuppage from './pages/Signuppage.vue'
import Adminpage from './pages/Adminpage.vue'

const authStore = useAuthStore()

onMounted(() => {
  authStore.restoreSession()
})
</script>

<template>
  <Transition name="fade">
    <div
      v-if="authStore.isLoading"
      class="position-fixed top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center bg-dark bg-opacity-75 text-white"
      style="z-index: 9999; backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);"
    >
      <div class="spinner-border text-info mb-3" style="width: 3rem; height: 3rem;" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>
      <h5 class="fw-bold mb-1 tracking-wide">KpopCebu</h5>
      <p class="text-white-50 small mb-0">Loading, please wait...</p>
    </div>
  </Transition>

  <Navbar />

  <Adminpage
    v-if="authStore.currentPage === 'admin' && authStore.isAdmin"
  />
  <Homepage
    v-else-if="authStore.currentPage === 'home'"
    @go-to-login="authStore.setPage('login')"
    @go-to-signup="authStore.setPage('signup')"
    @logout="authStore.logout()"
  />
  <Loginpage
    v-else-if="authStore.currentPage === 'login'"
    @go-to-signup="authStore.setPage('signup')"
    @login-success="authStore.setPage('home')"
  />
  <Signuppage
    v-else
    @go-to-login="authStore.setPage('login')"
  />
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>