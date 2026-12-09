<script setup>
import { computed } from 'vue'
import {
  Plus,
  Search,
  Pin,
  LogOut,
  Moon,
  Sun,
  BookOpen,
  X,
  FileText,
} from 'lucide-vue-next'

const props = defineProps({
  notes: {
    type: Array,
    default: () => [],
  },
  selectedNoteId: {
    type: String,
    default: null,
  },
  searchQuery: {
    type: String,
    default: '',
  },
  activeCategory: {
    type: String,
    default: 'All Notes',
  },
  user: {
    type: Object,
    default: null,
  },
  isDark: {
    type: Boolean,
    default: false,
  },
  isOpen: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits([
  'select-note',
  'create-note',
  'update:searchQuery',
  'update:activeCategory',
  'logout',
  'toggle-dark',
  'close-sidebar',
])

const categories = ['All Notes', 'Personal', 'Work', 'Ideas']

const filteredNotes = computed(() => {
  return props.notes.filter((note) => {
    const matchesCategory =
      props.activeCategory === 'All Notes' || note.category === props.activeCategory
    const q = props.searchQuery.trim().toLowerCase()
    const matchesSearch =
      !q ||
      (note.title || '').toLowerCase().includes(q) ||
      (note.content || '').toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })
})

function formatRelativeDate(timestamp) {
  if (!timestamp) return 'Just now'
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
  const diffMs = Date.now() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function truncatePreview(content) {
  if (!content) return 'No additional text'
  const clean = content.replace(/\s+/g, ' ').trim()
  return clean.length > 70 ? clean.slice(0, 70) + '…' : clean
}
</script>

<template>
  <!-- Mobile backdrop -->
  <div
    v-if="isOpen"
    @click="emit('close-sidebar')"
    class="fixed inset-0 z-30 bg-black/30 backdrop-blur-xs md:hidden"
  ></div>

  <aside
    :class="[
      'fixed md:static inset-y-0 left-0 z-40 w-80 shrink-0 flex flex-col bg-zinc-50 dark:bg-zinc-900/95 border-r border-zinc-200 dark:border-zinc-800 transition-transform duration-200 ease-out',
      isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
    ]"
  >
    <!-- Header -->
    <div class="p-4 flex items-center justify-between border-b border-zinc-200/70 dark:border-zinc-800/70">
      <div class="flex items-center gap-2.5">
        <div class="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
          <BookOpen class="w-4 h-4" />
        </div>
        <span class="font-semibold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">
          My Notebook
        </span>
      </div>
      <div class="flex items-center gap-1">
        <button
          @click="emit('create-note')"
          class="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors cursor-pointer shadow-xs"
          title="New Note"
        >
          <Plus class="w-4 h-4" />
        </button>
        <button
          @click="emit('close-sidebar')"
          class="p-2 rounded-xl text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 md:hidden cursor-pointer"
          title="Close Sidebar"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Search & Categories -->
    <div class="p-3 space-y-2.5 border-b border-zinc-200/70 dark:border-zinc-800/70">
      <div class="relative">
        <Search class="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          :value="searchQuery"
          @input="emit('update:searchQuery', $event.target.value)"
          type="text"
          placeholder="Search notes..."
          class="w-full pl-9 pr-3 py-1.5 text-sm rounded-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition-all"
        />
      </div>

      <div class="flex items-center gap-1 overflow-x-auto pb-0.5">
        <button
          v-for="cat in categories"
          :key="cat"
          @click="emit('update:activeCategory', cat)"
          :class="[
            'px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer',
            activeCategory === cat
              ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/70 dark:hover:bg-zinc-800',
          ]"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Notes List -->
    <div class="flex-1 overflow-y-auto p-2 space-y-1">
      <div
        v-if="filteredNotes.length === 0"
        class="flex flex-col items-center justify-center text-center py-12 px-4 text-zinc-400 dark:text-zinc-500"
      >
        <FileText class="w-8 h-8 mb-2 opacity-50" />
        <p class="text-sm font-medium">No notes found</p>
        <p class="text-xs mt-0.5">Create a new note or adjust your filter</p>
      </div>

      <button
        v-for="note in filteredNotes"
        :key="note.id"
        @click="emit('select-note', note.id)"
        :class="[
          'w-full text-left p-3 rounded-xl transition-all cursor-pointer group',
          selectedNoteId === note.id
            ? 'bg-white dark:bg-zinc-800/90 shadow-sm ring-1 ring-zinc-200 dark:ring-zinc-700'
            : 'hover:bg-zinc-200/50 dark:hover:bg-zinc-800/40',
        ]"
      >
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
            {{ note.title || 'Untitled Note' }}
          </h3>
          <Pin
            v-if="note.isPinned"
            class="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5 fill-indigo-500"
          />
        </div>
        <p class="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">
          {{ truncatePreview(note.content) }}
        </p>
        <div class="flex items-center justify-between mt-2">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            {{ note.category || 'Personal' }}
          </span>
          <span class="text-[11px] text-zinc-400 dark:text-zinc-500">
            {{ formatRelativeDate(note.updatedAt) }}
          </span>
        </div>
      </button>
    </div>

    <!-- User Profile Footer -->
    <div class="p-3 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <img
          v-if="user?.photoURL"
          :src="user.photoURL"
          alt="Avatar"
          class="w-8 h-8 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
        />
        <div
          v-else
          class="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-xs font-semibold shrink-0"
        >
          {{ (user?.email || 'U')[0].toUpperCase() }}
        </div>
        <div class="min-w-0">
          <p class="text-xs font-medium text-zinc-900 dark:text-zinc-100 truncate">
            {{ user?.displayName || user?.email || 'User' }}
          </p>
          <p class="text-[11px] text-zinc-400 truncate">
            {{ user?.email }}
          </p>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <button
          @click="emit('toggle-dark')"
          class="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Toggle Dark Mode"
        >
          <Sun v-if="isDark" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>
        <button
          @click="emit('logout')"
          class="p-2 rounded-lg text-zinc-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
          title="Sign Out"
        >
          <LogOut class="w-4 h-4" />
        </button>
      </div>
    </div>
  </aside>
</template>
