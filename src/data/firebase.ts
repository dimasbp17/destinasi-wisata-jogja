import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore'
import { bersihkan, type Awan } from './rencana'

// Bukan rahasia: konfigurasi web Firebase memang terlihat publik. Yang melindungi datanya adalah aturan Firestore di README.
const app = initializeApp({
  apiKey: 'AIzaSyCf3j_ey9d5oATkeXJwTB1cUVOIaeGtnH0',
  authDomain: 'wisata-jogja-982de.firebaseapp.com',
  projectId: 'wisata-jogja-982de',
  storageBucket: 'wisata-jogja-982de.firebasestorage.app',
  messagingSenderId: '1074117144284',
  appId: '1:1074117144284:web:e3f3934c015de795880e19',
})
const auth = getAuth(app)
const db = getFirestore(app)
auth.languageCode = 'id'

const dokumen = (uid: string) => doc(db, 'pengguna', uid, 'rencana', 'utama')

export type Akun = { uid: string; nama: string }

export const masuk = () => signInWithPopup(auth, new GoogleAuthProvider())
export const keluar = () => signOut(auth)
export const pantauAkun = (saat: (akun: Akun | null) => void) =>
  onAuthStateChanged(auth, (u) => saat(u && { uid: u.uid, nama: u.displayName ?? u.email ?? 'akunmu' }))

/** Memanggil `saat` hanya dengan data dari server, bukan tebakan saat sinyal hilang. */
export const pantauRencana = (uid: string, saat: (awan: Awan | null) => void, gagal: () => void) =>
  onSnapshot(
    dokumen(uid),
    { includeMetadataChanges: true },
    (s) => {
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return
      const d = s.data()
      saat(d ? { isi: bersihkan(d.isi), diubah: Number(d.diubah) || 0 } : null)
    },
    gagal,
  )

export const kirimRencana = (uid: string, { isi, diubah }: Awan) => setDoc(dokumen(uid), { isi, diubah })
