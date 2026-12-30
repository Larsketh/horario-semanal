import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  setPersistence,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCCsmCBWGw1nhAWn10X8OFrmxqXMSUjSNY',
  authDomain: 'horario-semanal-1a778.firebaseapp.com',
  projectId: 'horario-semanal-1a778',
  storageBucket: 'horario-semanal-1a778.firebasestorage.app',
  messagingSenderId: '149987565098',
  appId: '1:149987565098:web:58297c0a16dc19d3356d53',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
void setPersistence(auth, browserLocalPersistence);
export const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function loginWithGoogle(): Promise<User> {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user;
}

export async function sendPhoneSmsCode(
  phoneNumber: string,
  containerId: string,
): Promise<ConfirmationResult> {
  const verifier = new RecaptchaVerifier(auth, containerId, { size: 'invisible' });
  return await signInWithPhoneNumber(auth, phoneNumber, verifier);
}

export async function logoutCloud(): Promise<void> {
  await signOut(auth);
}

export async function pullUserProgressFromCloud(
  user: User,
  keys: readonly string[],
): Promise<boolean> {
  try {
    const ref = doc(db, 'horario_users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data()?.progress as Record<string, unknown> | undefined;
      if (data && typeof data === 'object') {
        for (const k of keys) {
          if (data[k] !== undefined && data[k] !== null) {
            window.localStorage.setItem(k, JSON.stringify(data[k]));
          }
        }
        return true;
      }
    } else {
      await pushAllLocalProgressToCloud(user, keys);
    }
  } catch (err) {
    console.warn('Error leyendo progreso de Firestore:', err);
  }
  return false;
}

export async function pushAllLocalProgressToCloud(
  user: User,
  keys: readonly string[],
): Promise<void> {
  try {
    const progress: Record<string, unknown> = {};
    for (const k of keys) {
      const raw = window.localStorage.getItem(k);
      if (raw) {
        try {
          progress[k] = JSON.parse(raw);
        } catch {}
      }
    }
    const ref = doc(db, 'horario_users', user.uid);
    await setDoc(
      ref,
      {
        uid: user.uid,
        email: user.email ?? null,
        phoneNumber: user.phoneNumber ?? null,
        displayName: user.displayName ?? null,
        updatedAt: Date.now(),
        progress,
      },
      { merge: true },
    );
  } catch (err) {
    console.warn('Error guardando progreso en Firestore:', err);
  }
}

export async function syncSingleKeyToCloud(key: string, value: unknown): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const ref = doc(db, 'horario_users', user.uid);
    await setDoc(
      ref,
      {
        uid: user.uid,
        email: user.email ?? null,
        phoneNumber: user.phoneNumber ?? null,
        updatedAt: Date.now(),
        progress: { [key]: value },
      },
      { merge: true },
    );
  } catch (err) {
    console.warn('Error sincronizando clave en Firestore:', err);
  }
}





export async function saveUserPhoneProfile(phoneNumber: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const clean = phoneNumber.trim();
  await setDoc(
    doc(db, 'horario_users', user.uid),
    { linkedPhone: clean, updatedAt: Date.now() },
    { merge: true },
  );
  window.localStorage.setItem('linked_phone_v1', clean);
}

export async function loadUserPhoneProfile(uid: string): Promise<string> {
  try {
    const snap = await getDoc(doc(db, 'horario_users', uid));
    const phone = (snap.data()?.linkedPhone as string) || '';
    if (phone) window.localStorage.setItem('linked_phone_v1', phone);
    return phone;
  } catch {
    return window.localStorage.getItem('linked_phone_v1') || '';
  }
}




