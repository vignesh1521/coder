"use client";

import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { firebase, isConfigured } from "@/lib/firebase";

// undefined while Firebase is still checking for a saved session.
const AuthContext = createContext<User | null | undefined>(undefined);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(isConfigured ? undefined : null);
  useEffect(() => {
    if (isConfigured) return onAuthStateChanged(firebase().auth, setUser);
  }, []);
  return <AuthContext value={user}>{children}</AuthContext>;
}

/** Page frame for signed-in learners. Sends everyone else to the login page. */
export function SignedIn({ children }: { children: (user: User) => ReactNode }) {
  const user = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (user === null) router.replace("/login");
  }, [user, router]);

  if (!user) return <p className="loading" role="status">Loading…</p>;
  return (
    <>
      <header className="bar">
        <Link href="/" className="brand">Coder</Link>
        <span className="who">{user.displayName || user.email}</span>
        <button className="quiet" onClick={() => signOut(firebase().auth)}>Log out</button>
      </header>
      {children(user)}
    </>
  );
}
