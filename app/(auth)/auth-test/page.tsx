"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

export default function AuthTestPage() {
  const [log, setLog] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addLog = (msg: string) => {
    const ts = new Date().toLocaleTimeString();
    setLog((prev) => [...prev, `[${ts}] ${msg}`]);
  };

  const testRegister = async () => {
    setLoading(true);
    const email = `authtest-${Date.now()}@example.com`;
    addLog(`Testing register with email: ${email}`);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Auth Test",
          email,
          password: "testpass123",
        }),
      });

      const data = await res.json();
      addLog(`Register response: ${res.status} ${JSON.stringify(data)}`);

      if (res.ok) {
        addLog("Register OK. Now testing signIn...");
        const result = await signIn("credentials", {
          email,
          password: "testpass123",
          redirect: false,
        });
        addLog(`signIn result: ${JSON.stringify(result)}`);

        if (result?.ok) {
          addLog("LOGIN SUCCESS! Checking session...");
          const sessionRes = await fetch("/api/auth/session");
          const session = await sessionRes.json();
          addLog(`Session: ${JSON.stringify(session)}`);
        } else {
          addLog(`LOGIN FAILED: error=${result?.error}, status=${result?.status}`);
        }
      }
    } catch (err: unknown) {
      addLog(`ERROR: ${(err as Error).message}`);
    }
    setLoading(false);
  };

  const testLogin = async () => {
    setLoading(true);
    addLog("Testing login with prodfinal-test-001@example.com");

    try {
      const result = await signIn("credentials", {
        email: "prodfinal-test-001@example.com",
        password: "testpass123",
        redirect: false,
      });
      addLog(`signIn result: ${JSON.stringify(result)}`);

      if (result?.ok) {
        addLog("LOGIN SUCCESS! Checking session...");
        const sessionRes = await fetch("/api/auth/session");
        const session = await sessionRes.json();
        addLog(`Session: ${JSON.stringify(session)}`);
      } else {
        addLog(`LOGIN FAILED: error=${result?.error}, status=${result?.status}, url=${result?.url}`);
      }
    } catch (err: unknown) {
      addLog(`ERROR: ${(err as Error).message}`);
    }
    setLoading(false);
  };

  const testForgotPassword = async () => {
    setLoading(true);
    addLog("Testing forgot password...");
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "prodfinal-test-001@example.com" }),
      });
      const data = await res.json();
      addLog(`Forgot password: ${res.status} ${JSON.stringify(data)}`);
    } catch (err: unknown) {
      addLog(`ERROR: ${(err as Error).message}`);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-bg p-4 max-w-lg mx-auto" dir="ltr">
      <h1 className="text-xl font-bold text-accent-primary mb-4">Auth Flow Test</h1>

      <div className="space-y-2 mb-4">
        <button
          onClick={testRegister}
          disabled={loading}
          className="w-full bg-accent-primary text-white rounded-xl p-3 font-bold disabled:opacity-50"
        >
          Test Register + Auto Login
        </button>
        <button
          onClick={testLogin}
          disabled={loading}
          className="w-full bg-accent-secondary text-white rounded-xl p-3 font-bold disabled:opacity-50"
        >
          Test Login (existing user)
        </button>
        <button
          onClick={testForgotPassword}
          disabled={loading}
          className="w-full bg-purple-600 text-white rounded-xl p-3 font-bold disabled:opacity-50"
        >
          Test Forgot Password
        </button>
        <button
          onClick={() => setLog([])}
          className="w-full bg-gray-600 text-white rounded-xl p-3 font-bold"
        >
          Clear Log
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl p-3 space-y-1 font-mono text-xs overflow-auto max-h-[60vh]">
        {log.length === 0 && <p className="text-muted">Click a button to test...</p>}
        {log.map((l, i) => (
          <p key={i} className={l.includes("ERROR") || l.includes("FAILED") ? "text-red-400" : l.includes("SUCCESS") ? "text-green-400" : "text-text-primary"}>
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}
