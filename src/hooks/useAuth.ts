import { useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export function useAuth() {
  const [user, setUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('mastercode_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const basicUser = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          photoURL: firebaseUser.photoURL,
          role: 'Builder',
          xp: 0,
          level: 1,
          createdAt: new Date().toISOString()
        };

        setUser((prev: any) => {
          const updated = {
            ...basicUser,
            ...(prev || {})
          };
          localStorage.setItem('mastercode_user', JSON.stringify(updated));
          return updated;
        });
        setLoading(false);

        // Fetch / set additional user data from Firestore in the background
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            setUser((prev: any) => {
              const merged = {
                ...prev,
                ...userDoc.data(),
                uid: firebaseUser.uid,
                name: userDoc.data().displayName || userDoc.data().name || prev?.name
              };
              localStorage.setItem('mastercode_user', JSON.stringify(merged));
              return merged;
            });
          } else {
            const newUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
              name: firebaseUser.displayName || firebaseUser.email?.split('@')[0],
              photoURL: firebaseUser.photoURL,
              role: 'Builder',
              createdAt: new Date().toISOString(),
              xp: 0,
              level: 1
            };
            try {
              await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
            } catch (writeErr) {
              console.error("Firestore setDoc failed:", writeErr);
            }
            setUser(newUser);
            localStorage.setItem('mastercode_user', JSON.stringify(newUser));
          }
        } catch (error) {
          console.error("Error in background Firestore user fetching:", error);
        }
      } else {
        // If not in Firebase Auth, check if a local demo session exists in localStorage
        try {
          const saved = localStorage.getItem('mastercode_user');
          if (saved) {
            setUser(JSON.parse(saved));
          } else {
            setUser(null);
          }
        } catch {
          setUser(null);
        }
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, pass: string) => {
    // 1. Try Firebase Auth first
    try {
      const result = await signInWithEmailAndPassword(auth, email, pass);
      return { user: result.user };
    } catch (fbError: any) {
      console.warn("Firebase Auth login failed, attempting local/backend login:", fbError.code || fbError.message);
      
      // 2. Try Backend / Local API login (covers neo@mastercode.io / redpill and architect@mastercode.io / matrix)
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password: pass })
        });

        if (response.ok) {
          const data = await response.json();
          const localUser = {
            uid: `local-${data.user.id}`,
            id: data.user.id,
            email: data.user.email,
            name: data.user.name,
            displayName: data.user.name,
            role: data.user.role,
            xp: data.user.xp || 0,
            level: data.user.level || 1,
            streak: data.user.streak || 0,
            subscription: data.user.subscription || 'standard',
            status: data.user.status || 'active'
          };
          localStorage.setItem('mastercode_user', JSON.stringify(localUser));
          localStorage.setItem('mastercode_token', data.token);
          setUser(localUser);
          return { user: localUser };
        } else {
          const errData = await response.json().catch(() => ({}));
          // Format helpful Portuguese error
          let msg = "Credenciais inválidas. Verifique seu e-mail e senha.";
          if (fbError.code === 'auth/invalid-credential' || fbError.code === 'auth/wrong-password' || fbError.code === 'auth/user-not-found') {
            msg = "E-mail ou senha incorretos. Utilize as credenciais demo ou redefina a senha.";
          }
          return { error: errData.error || msg };
        }
      } catch (backendErr) {
        return { error: fbError.message || "Erro ao conectar com o serviço de autenticação." };
      }
    }
  };

  const loginAsDemo = async (type: 'student' | 'admin') => {
    const creds = type === 'admin' 
      ? { email: 'architect@mastercode.io', pass: 'matrix' }
      : { email: 'neo@mastercode.io', pass: 'redpill' };
    return await login(creds.email, creds.pass);
  };

  const register = async (name: string, email: string, pass: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, pass);
      await setDoc(doc(db, 'users', result.user.uid), {
        uid: result.user.uid,
        email: email,
        displayName: name,
        role: 'Builder',
        createdAt: new Date().toISOString(),
        xp: 0,
        level: 1
      });
      return { user: result.user };
    } catch (error: any) {
      console.warn("Firebase Auth registration failed, attempting local backend register:", error.message);
      // Fallback to local server register
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password: pass })
        });
        if (response.ok) {
          const data = await response.json();
          const localUser = {
            uid: `local-${data.user.id}`,
            id: data.user.id,
            email: data.user.email,
            name: data.user.name,
            displayName: data.user.name,
            role: data.user.role,
            xp: data.user.xp || 0,
            level: data.user.level || 1,
            subscription: data.user.subscription || 'free'
          };
          localStorage.setItem('mastercode_user', JSON.stringify(localUser));
          localStorage.setItem('mastercode_token', data.token);
          setUser(localUser);
          return { user: localUser };
        }
      } catch (localErr) {
        console.error("Local register failed:", localErr);
      }
      return { error: error.message };
    }
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      return { user: result.user };
    } catch (error: any) {
      console.error("Google Login failed:", error);
      return { error: error.message };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error: any) {
      console.error("Password reset failed:", error);
      return { error: error.message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
    localStorage.removeItem('mastercode_user');
    localStorage.removeItem('mastercode_token');
    setUser(null);
  };

  const gainXP = async (amount: number) => {
    if (!user || !user.uid) return;
    
    if (user.uid.startsWith('local-')) {
      const updatedXP = (user.xp || 0) + amount;
      const updatedLevel = Math.floor(updatedXP / 1000) + 1;
      const updated = { ...user, xp: updatedXP, level: updatedLevel };
      setUser(updated);
      localStorage.setItem('mastercode_user', JSON.stringify(updated));
      return;
    }

    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      const data = userSnap.data();
      const currentXP = (data.xp || 0) + amount;
      const currentLevel = Math.floor(currentXP / 1000) + 1;
      
      await setDoc(userRef, { 
        xp: currentXP, 
        level: currentLevel 
      }, { merge: true });
      
      setUser((prev: any) => ({ ...prev, xp: currentXP, level: currentLevel }));
    }
  };

  return { 
    user, 
    loading, 
    login,
    loginAsDemo,
    register,
    loginWithGoogle,
    resetPassword,
    logout, 
    gainXP 
  };
}
