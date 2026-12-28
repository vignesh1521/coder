"use client";

import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth";
import { CodeWindow } from "@/components/topic";
import { firebase, isConfigured } from "@/lib/firebase";

const messages: Record<string, string> = {
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/email-already-in-use": "That email already has an account. Log in instead.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.",
  "auth/network-request-failed": "Can't reach the server. Check your internet connection.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/operation-not-allowed": "This way of logging in is not turned on in Firebase yet.",
  "auth/unauthorized-domain": "This website is not on Firebase's list of authorized domains yet.",
};

export default function LoginPage() {
  const user = useAuth();
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (user) router.replace("/");
  }, [user, router]);

  async function attempt(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      const code = e instanceof FirebaseError ? e.code : "";
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        setError(messages[code] ?? "Something went wrong. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <section className="pitch">
        <p className="brand">Coder</p>
        <h1>Learn Python one small question at a time.</h1>
        <CodeWindow code={`def greet(name):\n    return f"Hi, {name}!"`} />
      </section>

      <section className="panel">
        <h2>{creating ? "Create your account" : "Log in"}</h2>
        {!isConfigured && (
          <p className="message bad">
            Firebase is not connected yet. Follow the setup steps in README.md, then restart the app.
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void attempt(() =>
              creating
                ? createUserWithEmailAndPassword(firebase().auth, email, password)
                : signInWithEmailAndPassword(firebase().auth, email, password),
            );
          }}
        >
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" required minLength={6} value={password}
            autoComplete={creating ? "new-password" : "current-password"}
            onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="message bad" role="alert">{error}</p>}
          {notice && <p className="message good" role="status">{notice}</p>}
          <button className="primary" disabled={busy || !isConfigured}>
            {creating ? "Create account" : "Log in"}
          </button>
        </form>
        <button disabled={busy || !isConfigured}
          onClick={() => attempt(() => signInWithPopup(firebase().auth, new GoogleAuthProvider()))}>
          Continue with Google
        </button>
        <div className="links">
          <button className="quiet" onClick={() => { setCreating(!creating); setError(""); setNotice(""); }}>
            {creating ? "I already have an account" : "Create an account"}
          </button>
          {!creating && (
            <button className="quiet" disabled={busy || !isConfigured}
              onClick={() => {
                if (!email) return setError("Enter your email first, then choose Forgot password.");
                void attempt(async () => {
                  await sendPasswordResetEmail(firebase().auth, email);
                  setNotice("If that email has an account, a reset link is on its way.");
                });
              }}>
              Forgot password
            </button>
          )}
        </div>
      </section>
    </main>
  );
}
