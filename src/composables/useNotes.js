import { ref } from 'vue'
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const notes = ref([])
const notesLoading = ref(false)
const notesError = ref('')

let unsubscribe = null

export function useNotes() {
  function subscribeNotes(userId) {
    unsubscribeNotes()
    if (!userId) {
      notes.value = []
      return
    }

    notesLoading.value = true
    notesError.value = ''

    const q = query(
      collection(db, 'notes'),
      where('userId', '==', userId),
      orderBy('isPinned', 'desc'),
      orderBy('updatedAt', 'desc')
    )

    unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        notes.value = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }))
        notesLoading.value = false
      },
      (err) => {
        notesError.value = err?.message || 'Failed to load notes.'
        notesLoading.value = false
      }
    )
  }

  function unsubscribeNotes() {
    if (unsubscribe) {
      unsubscribe()
      unsubscribe = null
    }
  }

  async function createNote(userId, category = 'Personal') {
    const docRef = await addDoc(collection(db, 'notes'), {
      title: '',
      content: '',
      category: category === 'All Notes' ? 'Personal' : category,
      isPinned: false,
      userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    return docRef.id
  }

  async function updateNote(id, payload) {
    const noteRef = doc(db, 'notes', id)
    await updateDoc(noteRef, {
      ...payload,
      updatedAt: serverTimestamp(),
    })
  }

  async function deleteNote(id) {
    const noteRef = doc(db, 'notes', id)
    await deleteDoc(noteRef)
  }

  async function togglePin(id, currentState) {
    const noteRef = doc(db, 'notes', id)
    await updateDoc(noteRef, {
      isPinned: !currentState,
      updatedAt: serverTimestamp(),
    })
  }

  return {
    notes,
    notesLoading,
    notesError,
    subscribeNotes,
    unsubscribeNotes,
    createNote,
    updateNote,
    deleteNote,
    togglePin,
  }
}
