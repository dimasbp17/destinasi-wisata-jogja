import { initializeApp } from 'firebase/app'
import { deleteUser, getAuth, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from 'firebase/auth'
import { doc, getFirestore, onSnapshot, setDoc, writeBatch, type DocumentData } from 'firebase/firestore'
import { rapikanKunjungan, type SemuaKunjungan } from './kunjungan'
import { bacaAwan, type Awan } from './rencana'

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

const dokumen = (uid: string, jenis: 'rencana' | 'kunjungan') => doc(db, 'pengguna', uid, jenis, 'utama')

export type Akun = { uid: string; nama: string }

export const masuk = () => signInWithPopup(auth, new GoogleAuthProvider())
export const keluar = () => signOut(auth)
export const pantauAkun = (saat: (akun: Akun | null) => void) =>
  onAuthStateChanged(auth, (u) => saat(u && { uid: u.uid, nama: u.displayName ?? u.email ?? 'akunmu' }))

/** Google minta masuk ulang sebelum akun boleh dihapus. Panggil langsung dari klik, supaya jendelanya tidak diblokir. */
export async function pastikanPemilik() {
  if (!auth.currentUser) throw new Error('Belum masuk')
  await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider())
}

/** Datanya dihapus lebih dulu, karena setelah akunnya hilang aturan Firestore menolak. */
export async function hapusAkun() {
  const pengguna = auth.currentUser
  if (!pengguna) throw new Error('Belum masuk')
  const sekaligus = writeBatch(db)
  sekaligus.delete(dokumen(pengguna.uid, 'rencana'))
  sekaligus.delete(dokumen(pengguna.uid, 'kunjungan'))
  await sekaligus.commit()
  await deleteUser(pengguna)
}

/** Memanggil `saat` hanya dengan data dari server, bukan tebakan saat sinyal hilang. `dihapus` dipanggil kalau datanya hilang padahal tadinya ada. */
const pantau = (uid: string, jenis: 'rencana' | 'kunjungan', saat: (data: DocumentData | undefined) => void, gagal: () => void, dihapus: () => void) => {
  let pernahAda = false
  return onSnapshot(
    dokumen(uid, jenis),
    { includeMetadataChanges: true },
    (s) => {
      if (s.metadata.fromCache || s.metadata.hasPendingWrites) return
      if (!s.exists() && pernahAda) return dihapus()
      pernahAda = s.exists()
      saat(s.data())
    },
    gagal,
  )
}

export const pantauRencana = (uid: string, saat: (awan: Awan | null) => void, gagal: () => void, dihapus: () => void) =>
  pantau(uid, 'rencana', (d) => saat(d ? bacaAwan(d) : null), gagal, dihapus)

export const kirimRencana = (uid: string, { hari, singgah, biaya, diubah }: Awan) => setDoc(dokumen(uid, 'rencana'), { hari, singgah, biaya, diubah })

export const pantauKunjungan = (uid: string, saat: (awan: SemuaKunjungan) => void, gagal: () => void, dihapus: () => void) =>
  pantau(uid, 'kunjungan', (d) => saat(rapikanKunjungan(d?.tempat)), gagal, dihapus)

/** Hanya menulis tempat yang ada di `tempat`. Catatan lain di server tidak tersentuh. */
export const kirimKunjungan = (uid: string, tempat: SemuaKunjungan) => setDoc(dokumen(uid, 'kunjungan'), { tempat }, { merge: true })
