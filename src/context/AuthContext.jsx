import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { createUserProfile, listenUser } from '../services/firestore';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setProfile(null);
      if (!user) {
        setLoading(false);
        return;
      }
      const unsubProfile = listenUser(user.uid, (data) => {
        setProfile(data);
        setLoading(false);
      });
      return unsubProfile;
    });
    return () => unsubAuth();
  }, []);

  async function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function register({ name, email, password, role }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await createUserProfile(cred.user.uid, { name, email, role });
    return cred;
  }

  async function logout() {
    return signOut(auth);
  }

  const value = useMemo(() => ({ firebaseUser, profile, loading, login, register, logout }), [firebaseUser, profile, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
