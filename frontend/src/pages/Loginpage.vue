<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import loginBgVideo from '../media/videos/login.mp4'

const emit = defineEmits(['go-to-signup', 'login-success'])
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter both your email and password.'
    return
  }

  isSubmitting.value = true

  try {
    const data = await authStore.login({
      email: email.value,
      password: password.value,
      rememberMe: rememberMe.value
    })

    const displayName = data.user?.firstName || email.value
    successMessage.value = `Welcome back, ${displayName}! Redirecting...`

    setTimeout(() => {
      emit('login-success', data.user)
    }, 800)
  } catch (err) {
    console.error('Login request failed:', err)
    errorMessage.value =
      err.response?.data?.message ||
      'Unable to connect to the server. Make sure the API is running.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="position-relative min-vh-100 d-flex align-items-center justify-content-center px-3 overflow-hidden">
    <!-- Fullscreen Background Video -->
    <video
      :src="loginBgVideo"
      autoplay
      loop
      muted
      playsinline
      class="position-fixed top-0 start-0 w-100 h-100 object-fit-cover"
      style="z-index: -1;"
    ></video>

    <!-- Semi-Transparent Black Frosted Glass Card -->
    <div
      class="card shadow-lg border border-light border-opacity-25 bg-dark bg-opacity-50 text-white"
      style="max-width: 420px; width: 100%; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
    >
      <div class="card-body p-4 p-md-5">
        <!-- Brand / Header -->
        <div class="text-center mb-4">
          <h3 class="fw-bold mb-1 text-white">KpopCebu</h3>
          <p class="text-white-50 small mb-0">Sign in to your account</p>
        </div>

        <!-- Alert Messages -->
        <div v-if="errorMessage" class="alert alert-danger py-2 small" role="alert">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="alert alert-success py-2 small" role="alert">
          {{ successMessage }}
        </div>

        <!-- Login Form -->
        <form @submit.prevent="handleLogin" novalidate>
          <!-- Email -->
          <div class="mb-3">
            <label for="email" class="form-label fw-semibold">Email address</label>
            <input
              id="email"
              v-model.trim="email"
              type="email"
              class="form-control bg-dark bg-opacity-50 text-white border-secondary"
              placeholder="name@example.com"
              required
            />
          </div>

          <!-- Password -->
          <div class="mb-3">
            <div class="d-flex justify-content-between align-items-center">
              <label for="password" class="form-label fw-semibold mb-1">Password</label>
              <a href="#" class="text-info text-decoration-none small" @click.prevent>Forgot password?</a>
            </div>
            <div class="input-group">
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-control bg-dark bg-opacity-50 text-white border-secondary"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                class="btn btn-outline-light border-secondary"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </div>
          </div>

          <!-- Remember Me -->
          <div class="form-check mb-4">
            <input
              id="rememberMe"
              v-model="rememberMe"
              class="form-check-input bg-dark border-secondary"
              type="checkbox"
            />
            <label class="form-check-label text-white-50 small" for="rememberMe">
              Remember me
            </label>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn btn-primary w-100 py-2 fw-semibold"
            :disabled="isSubmitting"
          >
            {{ isSubmitting ? 'Logging In...' : 'Log In' }}
          </button>
        </form>

        <!-- Sign Up Link -->
        <p class="text-center text-white-50 small mt-4 mb-0">
          Don't have an account?
          <a
            href="#"
            class="text-info text-decoration-none fw-semibold"
            @click.prevent="emit('go-to-signup')"
          >
            Sign up
          </a>
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-control::placeholder {
  color: rgba(255, 255, 255, 0.5);
}
.form-control:focus {
  background-color: rgba(0, 0, 0, 0.65);
  color: #fff;
  box-shadow: 0 0 0 0.2rem rgba(13, 202, 240, 0.25);
}
</style>