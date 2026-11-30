<script setup>
import { useAuthStore } from '../stores/auth';

const auth = useAuthStore();
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark border-bottom border-secondary px-3">
    <div class="container-fluid">
      <button
        class="btn btn-link navbar-brand fw-bold text-white text-decoration-none p-0"
        @click="auth.setPage('home')"
      >
        KpopCebu
      </button>

      <div class="d-flex align-items-center gap-2" v-if="auth.isAuthenticated">
        <button class="btn btn-sm btn-outline-light" @click="auth.setPage('home')">
          Home
        </button>

        <!-- Admin Navigation -->
        <button
          v-if="auth.isAdmin"
          class="btn btn-sm btn-warning text-dark fw-semibold"
          @click="auth.setPage('admin')"
        >
          Admin Users
        </button>

        <button class="btn btn-sm btn-outline-danger" @click="auth.logout()">
          Logout
        </button>
      </div>
    </div>
  </nav>
</template>