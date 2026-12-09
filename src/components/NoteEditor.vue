<script setup>
import { ref, watch, computed, nextTick } from 'vue'
import {
  Pin,
  Trash2,
  Menu,
  Check,
  CloudOff,
  Loader2,
  Plus,
  FileText,
} from 'lucide-vue-next'

const props = defineProps({
  note: {
    type: Object,
    default: null,
  },
  isOnline: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['update-note', 'delete-note', 'toggle-pin', 'open-sidebar', 'create-note'])

const localTitle = ref('')
const localContent = ref('')
const localCategory = ref('Personal')
const saveStatus = ref('Saved') // 'Saved' | 'Saving...' | 'Offline'
const titleInputRef = ref(null)

let debounceTimer = null

watch(
  () => props.note?.id,
  (newId) => {
    clearTimeout(debounceTimer)
    if (props.note) {
      localTitle.value = props.note.title || ''
      localContent.value = props.note.content || ''
      localCategory.value = props.note.category || 'Personal'
      saveStatus.value = props.isOnline ? 'Saved' : 'Offline'

      if (!props.note.title && !props.note.content) {
        nextTick(() => {
          titleInputRef.value?.focus()
        })
      }
    }
  },
  { immediate: true }
)

function scheduleSave() {
  if (!props.note) return
  saveStatus.value = props.isOnline ? 'Saving...' : 'Offline'
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    emit('update-note', props.note.id, {
      title: localTitle.value,
      content: localContent.value,
      category: localCategory.value,
    })
    saveStatus.value = props.isOnline ? 'Saved' : 'Offline'
  }, 900)
}

function handleCategoryChange(e) {
  localCategory.value = e.target.value
  scheduleSave()
}

const wordCount = computed(() => {
  const text = localContent.value.trim()
  if (!text) return 0
  return text.split(/\s+/).length
})

const charCount = computed(() => localContent.value.length)
</script>

<template>
  <main class="flex-1 flex flex-col h-screen bg-white dark:bg-zinc-950 min-w-0">
    <!-- Top Toolbar -->
    <header class="h-14 px-4 md:px-6 border-b border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between gap-3 shrink-0">
      <div class="flex items-center gap-2">
        <button
          @click="emit('open-sidebar')"
          class="p-2 -ml-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900 md:hidden cursor-pointer"
          title="Open Sidebar"
        >
          <Menu class="w-5 h-5" />
        </button>

        <template v-if="note">
          <select
            :value="localCategory"
            @change="handleCategoryChange"
            class="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-zinc-100 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200/70 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
          >
            <option value="Personal">Personal</option>
            <option value="Work">Work</option>
            <option value="Ideas">Ideas</option>
          </select>

          <span class="inline-flex items-center gap-1.5 text-xs text-zinc-400 dark:text-zinc-500 ml-2">
            <Loader2 v-if="saveStatus === 'Saving...'" class="w-3.5 h-3.5 animate-spin" />
            <CloudOff v-else-if="saveStatus === 'Offline'" class="w-3.5 h-3.5 text-amber-500" />
            <Check v-else class="w-3.5 h-3.5 text-emerald-500" />
            {{ saveStatus }}
          </span>
        </template>
      </div>

      <div v-if="note" class="flex items-center gap-1">
        <button
          @click="emit('toggle-pin', note.id, note.isPinned)"
          :class="[
            'p-2 rounded-xl transition-colors cursor-pointer',
            note.isPinned
              ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900',
          ]"
          :title="note.isPinned ? 'Unpin Note' : 'Pin Note'"
        >
          <Pin class="w-4 h-4" :class="{ 'fill-current': note.isPinned }" />
        </button>
        <button
          @click="emit('delete-note', note.id)"
          class="p-2 rounded-xl text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
          title="Delete Note"
        >
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </header>

    <!-- Editor Area -->
    <div v-if="note" class="flex-1 flex flex-col overflow-y-auto">
      <div class="max-w-3xl w-full mx-auto flex-1 flex flex-col px-6 md:px-12 py-8">
        <input
          ref="titleInputRef"
          v-model="localTitle"
          @input="scheduleSave"
          type="text"
          placeholder="Untitled Note"
          class="w-full text-3xl md:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-300 dark:placeholder:text-zinc-700 bg-transparent border-none focus:outline-none mb-6"
        />
        <textarea
          v-model="localContent"
          @input="scheduleSave"
          placeholder="Start writing your thoughts..."
          class="w-full flex-1 resize-none text-base leading-relaxed text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-300 dark:placeholder:text-zinc-700 bg-transparent border-none focus:outline-none"
        ></textarea>
      </div>

      <!-- Footer Word/Char Count -->
      <footer class="px-6 py-2.5 border-t border-zinc-100 dark:border-zinc-900 flex items-center justify-end gap-4 text-xs text-zinc-400 dark:text-zinc-500 shrink-0">
        <span>{{ wordCount }} {{ wordCount === 1 ? 'word' : 'words' }}</span>
        <span>{{ charCount }} {{ charCount === 1 ? 'character' : 'characters' }}</span>
      </footer>
    </div>

    <!-- Empty State -->
    <div v-else class="flex-1 flex flex-col items-center justify-center text-center px-6 text-zinc-400 dark:text-zinc-500">
      <div class="w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center mb-4">
        <FileText class="w-7 h-7 opacity-60" />
      </div>
      <h2 class="text-lg font-semibold text-zinc-700 dark:text-zinc-300">
        No note selected
      </h2>
      <p class="text-sm mt-1 max-w-xs">
        Select a note from the sidebar or create a new one to start writing.
      </p>
      <button
        @click="emit('create-note')"
        class="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer shadow-xs"
      >
        <Plus class="w-4 h-4" />
        New Note
      </button>
    </div>
  </main>
</template>
