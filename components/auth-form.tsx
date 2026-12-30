// components/auth-form.tsx
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignUp = mode === "signup";
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setPending(true);

    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    const { error } = isSignUp
      ? await authClient.signUp.email({ name: String(form.get("name")), email, password })
      : await authClient.signIn.email({ email, password });

    setPending(false);
    if (error) setError(error.message ?? "Something went wrong");
    else router.push("/account");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1>{isSignUp ? "Create account" : "Log in"}</h1>
      {isSignUp && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={8} required />
      <button disabled={pending}>{isSignUp ? "Sign up" : "Log in"}</button>
      {error && <p role="alert">{error}</p>}
      {isSignUp ? (
        <Link href="/login">I already have an account</Link>
      ) : (
        <Link href="/signup">Create an account</Link>
      )}
    </form>
  );
}