// Visitor wall storage. Firestore when configured, otherwise a private per-browser preview.
import { firebaseConfig } from './firebaseConfig'

export const isLive = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)
const KEY = 'ah-wall'

const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}

let fsPromise
// Firebase is only downloaded when the wall is about to be seen.
const firestore = () =>
  (fsPromise ||= Promise.all([import('firebase/app'), import('firebase/firestore')]).then(
    ([{ initializeApp }, fs]) => ({ db: fs.getFirestore(initializeApp(firebaseConfig)), fs }),
  ))

export function watchNotes(onNotes, onError) {
  if (!isLive) {
    onNotes(readLocal())
    return () => {}
  }
  let stop = () => {}
  let cancelled = false
  firestore()
    .then(({ db, fs }) => {
      if (cancelled) return
      const q = fs.query(fs.collection(db, 'wall'), fs.where('approved', '==', true), fs.limit(60))
      stop = fs.onSnapshot(q, (snap) => {
        const notes = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        notes.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
        onNotes(notes)
      }, onError)
    })
    .catch(onError)
  return () => {
    cancelled = true
    stop()
  }
}

export async function addNote({ name, message, color }) {
  if (!isLive) {
    const note = { id: String(Date.now()), name, message, color }
    try { localStorage.setItem(KEY, JSON.stringify([note, ...readLocal()].slice(0, 30))) } catch { /* storage may be blocked */ }
    return note
  }
  const { db, fs } = await firestore()
  const ref = await fs.addDoc(fs.collection(db, 'wall'), { name, message, color, approved: true, createdAt: fs.serverTimestamp() })
  return { id: ref.id, name, message, color, pending: false }
}
