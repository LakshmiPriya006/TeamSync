
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { AppUser } from '@/types';
import { usePathname, useRouter } from 'next/navigation';

interface AuthContextType {
  user: FirebaseUser | null;
  appUser: AppUser | null;
  loading: boolean;
  isAdmin: boolean;
  isManager: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  appUser: null,
  loading: true,
  isAdmin: false,
  isManager: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setAppUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
        if (doc.exists()) {
          const userData = doc.data() as AppUser;
          
          if (userData.status === 'pending') {
            setAppUser(userData);
            if (pathname !== '/pending-approval') {
              router.replace('/pending-approval');
            }
          } else if (userData.status === 'rejected') {
            setAppUser(userData);
            if (pathname !== '/rejected') {
                router.replace('/rejected');
            }
          } else if (userData.status === 'active') {
            setAppUser(userData);
          } else {
            // Handle inactive user, sign them out
            setAppUser(null);
            auth.signOut();
          }
        } else {
          // User exists in Auth but not in Firestore, might be mid-signup or an admin without a user doc
          if (user.email === 'admin123@nxtwave.co.in') {
            setAppUser({
                uid: user.uid,
                email: user.email,
                name: 'Admin',
                role: 'admin',
                status: 'active',
                skills: [],
            });
          } else {
             setAppUser(null);
          }
        }
        setLoading(false);
      });
      return () => unsub();
    }
  }, [user, router, pathname]);

  useEffect(() => {
    if (!loading) {
      const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/signup');
      const isAdminLogin = pathname.startsWith('/admin/login');
      const isAdminPage = pathname.startsWith('/admin');
      const isPublicPage = isAuthPage || isAdminLogin || pathname === '/' || pathname === '/pending-approval' || pathname === '/rejected';

      const isAppPage = !isPublicPage;
      
      const isAdminUser = appUser?.role === 'admin' || appUser?.role === 'hm';

      if (!user && (isAppPage || (isAdminPage && !isAdminLogin))) {
          if (isAdminPage) {
              router.replace('/admin/login');
          } else {
              router.replace('/login');
          }
      }

      if (user && appUser) {
          if (isAdminUser && (isAuthPage || pathname === '/')) {
              router.replace('/admin');
          }
          if (appUser.status === 'active' && !isAdminUser && (isAuthPage || pathname === '/')) {
              router.replace('/dashboard');
          }
      }
    }
  }, [user, appUser, loading, pathname, router]);

  const value = {
    user,
    appUser,
    loading,
    isAdmin: appUser?.role === 'admin' || appUser?.role === 'hm',
    isManager: 
        appUser?.role === 'manager' || 
        appUser?.role === 'admin' || 
        appUser?.role === 'hm' || 
        appUser?.role === 'specialist' ||
        appUser?.role === 'executive' ||
        appUser?.role === 'sr-associate',
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 animate-spin text-primary"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            <p className="text-muted-foreground">Loading TeamSync Lite...</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
