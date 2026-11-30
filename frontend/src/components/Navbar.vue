<script setup>
import { ref } from 'vue';
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
const isNavOpen = ref(false);

const goTo = (page) => {
  isNavOpen.value = false;
  auth.setPage(page);
};

const handleLogout = () => {
  isNavOpen.value = false;
  auth.logout();
};
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary px-3">
    <div class="container-fluid">
      <button
        type="button"
        class="btn btn-link navbar-brand fw-bold text-white text-decoration-none p-0"
        @click="goTo('home')"
      >
        KpopCebu
      </button>

      <button
        v-if="auth.isAuthenticated"
        class="navbar-toggler"
        type="button"
        aria-label="Toggle navigation"
        :aria-expanded="isNavOpen"
        @click="isNavOpen = !isNavOpen"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div
        v-if="auth.isAuthenticated"
        :class="['collapse navbar-collapse justify-content-end', { show: isNavOpen }]"
      >
        <div class="d-flex flex-column flex-lg-row align-items-lg-center gap-2 mt-2 mt-lg-0">
          <button
            type="button"
            class="btn btn-sm btn-outline-light"
            @click="goTo('home')"
          >
            Home
          </button>

          <!-- Admin Navigation -->
          <button
            v-if="auth.isAdmin"
            type="button"
            class="btn btn-sm btn-warning text-dark fw-semibold"
            @click="goTo('admin')"
          >
            Admin Users
          </button>

          <button
            type="button"
            class="btn btn-sm btn-outline-danger"
            @click="handleLogout"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>