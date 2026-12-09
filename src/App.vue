<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import { useAuth } from './composables/useAuth'
import { useNotes } from './composables/useNotes'
import LoginScreen from './components/LoginScreen.vue'
import Sidebar from './components/Sidebar.vue'
import NoteEditor from './components/NoteEditor.vue'
import ConfirmModal from './components/ConfirmModal.vue'

const {
  user,
  authLoading,
  authError,
  loginWithGoogle,
  loginWithEmail,
  registerWithEmail,
  logout,
} = useAuth()

const {
  notes,
  subscribeNotes,
  unsubscribeNotes,
  createNote,
  updateNote,
  deleteNote,
  togglePin,
} = useNotes()

const selectedNoteId = ref(null)
const searchQuery = ref('')
const activeCategory = ref('All Notes')
const sidebarOpen = ref(false)
const noteToDelete = ref(null)
const isOnline = ref(navigator.onLine)

// Dark mode persisted in localStorage
const isDark = ref(localStorage.getItem('theme') === 'dark')

function applyTheme(dark) {
  if (dark) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }
}

function toggleDark() {
  isDark.value = !isDark.value
  localStorage.setItem('theme', isDark.value ? 'dark' : 'light')
  applyTheme(isDark.value)
}

function updateOnlineStatus() {
  isOnline.value = navigator.onLine
}

onMounted(() => {
  applyTheme(isDark.value)
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
})

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
  unsubscribeNotes()
})

watch(
  user,
  (newUser) => {
    if (newUser) {
      subscribeNotes(newUser.uid)
    } else {
      unsubscribeNotes()
      selectedNoteId.value = null
    }
  },
  { immediate: true }
)

const selectedNote = computed(() => {
  return notes.value.find((n) => n.id === selectedNoteId.value) || null
})

async function handleCreateNote() {
  if (!user.value) return
  const newId = await createNote(user.value.uid, activeCategory.value)
  selectedNoteId.value = newId
  sidebarOpen.value = false
}

function handleSelectNote(id) {
  selectedNoteId.value = id
  sidebarOpen.value = false
}

function promptDeleteNote(id) {
  noteToDelete.value = id
}

async function confirmDeleteNote() {
  if (!noteToDelete.value) return
  const id = noteToDelete.value
  noteToDelete.value = null
  if (selectedNoteId.value === id) {
    selectedNoteId.value = null
  }
  await deleteNote(id)
}
</script>

<template>
  <!-- Loading State -->
  <div
    v-if="authLoading"
    class="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950"
  >
    <Loader2 class="w-7 h-7 animate-spin text-indigo-600" />
  </div>

  <!-- Login Screen -->
  <LoginScreen
    v-else-if="!user"
    :auth-error="authError"
    :is-dark="isDark"
    @google-login="loginWithGoogle"
    @email-login="loginWithEmail"
    @email-register="registerWithEmail"
    @toggle-dark="toggleDark"
  />

  <!-- Main Workspace -->
  <div v-else class="flex h-screen overflow-hidden bg-white dark:bg-zinc-950">
    <Sidebar
      :notes="notes"
      :selected-note-id="selectedNoteId"
      v-model:search-query="searchQuery"
      v-model:active-category="activeCategory"
      :user="user"
      :is-dark="isDark"
      :is-open="sidebarOpen"
      @select-note="handleSelectNote"
      @create-note="handleCreateNote"
      @logout="logout"
      @toggle-dark="toggleDark"
      @close-sidebar="sidebarOpen = false"
    />

    <NoteEditor
      :note="selectedNote"
      :is-online="isOnline"
      @update-note="updateNote"
      @delete-note="promptDeleteNote"
      @toggle-pin="togglePin"
      @open-sidebar="sidebarOpen = true"
      @create-note="handleCreateNote"
    />

    <ConfirmModal
      :show="!!noteToDelete"
      @confirm="confirmDeleteNote"
      @cancel="noteToDelete = null"
    />
  </div>
</template>
