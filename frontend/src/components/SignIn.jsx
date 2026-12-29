import { useEffect, useState } from "react";
import { problemOf, server } from "../services/api";
import { saveToken } from "../services/session";
import Field from "./Field";

export default function SignIn({ onSignIn }) {
  const [setup, setSetup] = useState(false);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    server
      .get("/auth/setup")
      .then(({ data }) => setSetup(data.needed))
      .catch((error) => setProblem(problemOf(error)));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      const form = Object.fromEntries(new FormData(event.target));
      const { data } = await server.post(setup ? "/auth/setup" : "/auth/login", form);
      saveToken(data.token);
      onSignIn(data.user);
    } catch (error) {
      setProblem(problemOf(error));
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form onSubmit={submit} className="bg-slate-900 p-6 rounded-xl w-96 max-w-full space-y-3">
        <h1 className="text-white text-2xl font-bold">{setup ? "Create the first admin" : "Sign in"}</h1>
        {setup && <p className="text-gray-300">Nobody has an account yet. This one can add people and logins.</p>}
        {setup && <Field label="Name" name="name" autoComplete="name" required maxLength={100} />}
        <Field label="Email" name="email" type="email" autoComplete="username" required />
        <Field
          label={setup ? "Password (at least 10 characters)" : "Password"}
          name="password"
          type="password"
          autoComplete={setup ? "new-password" : "current-password"}
          minLength={setup ? 10 : undefined}
          required
        />
        {problem && <p role="alert" className="text-red-300">{problem}</p>}
        <button className="btn-primary w-full disabled:opacity-50" disabled={busy}>
          {setup ? "Create account" : "Sign in"}
        </button>
        {!setup && <p className="text-sm text-gray-400">No login or password lost? Ask your admin.</p>}
      </form>
    </main>
  );
}
