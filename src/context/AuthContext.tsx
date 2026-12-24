import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase.ts';
import { PROPRIETOR_BOOTSTRAP_EMAIL } from '../config/business.ts';
import type { UserProfile } from '../types/models.ts';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        const isBootstrappedAdmin =
          nextUser.email?.toLowerCase() === PROPRIETOR_BOOTSTRAP_EMAIL &&
          nextUser.emailVerified;

        let adminFlag = isBootstrappedAdmin;
        if (!adminFlag) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
            adminFlag = adminDoc.exists();
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);

        const userRef = doc(db, 'users', nextUser.uid);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          setProfile(snap.data() as UserProfile);
        } else if (nextUser.emailVerified) {
          const newProfile = {
            uid: nextUser.uid,
            email: nextUser.email || '',
            displayName: (nextUser.displayName || nextUser.email || 'Customer').slice(0, 120),
            role: 'customer' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setProfile({
            uid: nextUser.uid,
            email: newProfile.email,
            displayName: newProfile.displayName,
            role: 'customer',
          });
        }
      } catch (err) {
        console.error('Auth profile sync warning:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      setAuthError(msg);
      throw err;
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const getIdToken = async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authReady,
        authError,
        signInWithGoogle,
        logout,
        getIdToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
