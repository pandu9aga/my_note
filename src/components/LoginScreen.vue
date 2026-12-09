<script setup>
import { ref } from 'vue'
import { BookOpen, Mail, Lock, AlertCircle, Moon, Sun } from 'lucide-vue-next'

defineProps({
  authError: {
    type: String,
    default: '',
  },
  isDark: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['google-login', 'email-login', 'email-register', 'toggle-dark'])

const showEmailForm = ref(false)
const isRegisterMode = ref(false)
const email = ref('')
const password = ref('')

function handleEmailSubmit() {
  if (!email.value.trim() || !password.value) return
  if (isRegisterMode.value) {
    emit('email-register', email.value.trim(), password.value)
  } else {
    emit('email-login', email.value.trim(), password.value)
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 px-4 transition-colors duration-200">
    <button
      @click="emit('toggle-dark')"
      class="fixed top-5 right-5 p-2.5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 shadow-sm transition-colors"
      title="Toggle Dark Mode"
    >
      <Sun v-if="isDark" class="w-4 h-4" />
      <Moon v-else class="w-4 h-4" />
    </button>

    <div class="w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xl shadow-zinc-200/40 dark:shadow-none p-8">
      <div class="flex flex-col items-center text-center mb-8">
        <div class="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 mb-4">
          <BookOpen class="w-6 h-6" />
        </div>
        <h1 class="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Personal Notebook
        </h1>
        <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Your distraction-free cloud workspace
        </p>
      </div>

      <div
        v-if="authError"
        class="mb-5 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300"
      >
        <AlertCircle class="w-4 h-4 shrink-0 mt-0.5" />
        <span>{{ authError }}</span>
      </div>

      <button
        @click="emit('google-login')"
        class="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-medium text-sm hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-colors cursor-pointer shadow-sm"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="currentColor"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="currentColor"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="currentColor"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        Continue with Google
      </button>

      <div class="my-5 flex items-center gap-3">
        <div class="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"></div>
        <button
          @click="showEmailForm = !showEmailForm"
          class="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-pointer"
        >
          {{ showEmailForm ? 'Hide email login' : 'Or use email' }}
        </button>
        <div class="h-px flex-1 bg-zinc-200 dark:bg-zinc-800"></div>
      </div>

      <form v-if="showEmailForm" @submit.prevent="handleEmailSubmit" class="space-y-3">
        <div class="relative">
          <Mail class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="email"
            type="email"
            required
            placeholder="Email address"
            class="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
          />
        </div>
        <div class="relative">
          <Lock class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            placeholder="Password"
            class="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all"
          />
        </div>
        <button
          type="submit"
          class="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          {{ isRegisterMode ? 'Create Account' : 'Sign In' }}
        </button>
        <p class="text-center text-xs text-zinc-500 dark:text-zinc-400">
          {{ isRegisterMode ? 'Already have an account?' : 'Need an account?' }}
          <button
            type="button"
            @click="isRegisterMode = !isRegisterMode"
            class="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
          >
            {{ isRegisterMode ? 'Sign in' : 'Register' }}
          </button>
        </p>
      </form>
    </div>
  </div>
</template>
