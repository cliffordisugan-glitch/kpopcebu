<script setup>
import { ref } from 'vue'
import { useAuthStore } from '../stores/auth'
import loginBgVideo from '../media/videos/login.mp4'

const emit = defineEmits(['go-to-login'])
const authStore = useAuthStore()

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const agreeTerms = ref(false)
const isSubmitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const handleSignup = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!firstName.value || !lastName.value || !email.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Please fill in all fields.'
    return
  }

  if (password.value.length < 6) {
    errorMessage.value = 'Password must be at least 6 characters.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  if (!agreeTerms.value) {
    errorMessage.value = 'Please agree to the Terms & Conditions.'
    return
  }

  isSubmitting.value = true

  try {
    await authStore.register({
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      password: password.value
    })

    successMessage.value = `Account created for ${firstName.value} ${lastName.value}! Redirecting to login...`

    setTimeout(() => {
      emit('go-to-login')
    }, 1500)
  } catch (err) {
    console.error('Signup request failed:', err)
    errorMessage.value =
      err.response?.data?.message ||
      'Unable to connect to the server. Make sure the API is running.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="position-relative min-vh-100 d-flex align-items-center justify-content-center px-3 py-4 overflow-hidden">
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
      style="max-width: 440px; width: 100%; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);"
    >
      <div class="card-body p-4 p-md-5">
        <!-- Brand / Header -->
        <div class="text-center mb-4">
          <h3 class="fw-bold mb-1 text-white">KpopCebu</h3>
          <p class="text-white-50 small mb-0">Create your account</p>
        </div>

        <!-- Alert Messages -->
        <div v-if="errorMessage" class="alert alert-danger py-2 small" role="alert">
          {{ errorMessage }}
        </div>
        <div v-if="successMessage" class="alert alert-success py-2 small" role="alert">
          {{ successMessage }}
        </div>

        <!-- Sign Up Form -->
        <form @submit.prevent="handleSignup" novalidate>
          <!-- Name & Last Name -->
          <div class="row g-2 mb-3">
            <div class="col-12 col-sm-6">
              <label for="firstName" class="form-label fw-semibold">Name</label>
              <input
                id="firstName"
                v-model.trim="firstName"
                type="text"
                class="form-control bg-dark bg-opacity-50 text-white border-secondary"
                placeholder="Juan"
                required
              />
            </div>

            <div class="col-12 col-sm-6">
              <label for="lastName" class="form-label fw-semibold">Last Name</label>
              <input
                id="lastName"
                v-model.trim="lastName"
                type="text"
                class="form-control bg-dark bg-opacity-50 text-white border-secondary"
                placeholder="Dela Cruz"
                required
              />
            </div>
          </div>

          <!-- Email -->
          <div class="mb-3">
            <label for="signupEmail" class="form-label fw-semibold">Email address</label>
            <input
              id="signupEmail"
              v-model.trim="email"
              type="email"
              class="form-control bg-dark bg-opacity-50 text-white border-secondary"
              placeholder="name@example.com"
              required
            />
          </div>

          <!-- Password -->
          <div class="mb-3">
            <label for="signupPassword" class="form-label fw-semibold">Password</label>
            <div class="input-group">
              <input
                id="signupPassword"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="form-control bg-dark bg-opacity-50 text-white border-secondary"
                placeholder="At least 6 characters"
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

          <!-- Confirm Password -->
          <div class="mb-3">
            <label for="confirmPassword" class="form-label fw-semibold">Confirm Password</label>
            <input
              id="confirmPassword"
              v-model="confirmPassword"
              :type="showPassword ? 'text' : 'password'"
              class="form-control bg-dark bg-opacity-50 text-white border-secondary"
              placeholder="Re-enter your password"
              required
            />
          </div>

          <!-- Terms Checkbox -->
          <div class="form-check mb-4">
            <input
              id="agreeTerms"
              v-model="agreeTerms"
              class="form-check-input bg-dark border-secondary"
              type="checkbox"
            />
            <label class="form-check-label text-white-50 small" for="agreeTerms">
              I agree to the Terms & Conditions
            </label>
          </div>

          <!-- Submit Button -->
          <button
            type="submit"
            class="btn btn-primary w-100 py-2 fw-semibold"
            :disabled="isSubmitting"
          >
            {{ isSubmitting ? 'Signing Up...' : 'Sign Up' }}
          </button>
        </form>

        <!-- Back to Login Link -->
        <p class="text-center text-white-50 small mt-4 mb-0">
          Already have an account?
          <a
            href="#"
            class="text-info text-decoration-none fw-semibold"
            @click.prevent="emit('go-to-login')"
          >
            Log in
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