import { useState } from "react";
import toast from "react-hot-toast";
import { problemOf, server } from "../services/api";
import Field from "./Field";

export default function Password({ forced, onDone }) {
  const [problem, setProblem] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const form = event.target;
    const { current, next, again } = Object.fromEntries(new FormData(form));
    if (next !== again) return setProblem("The new passwords are not the same");
    try {
      await server.put("/auth/password", { current, next });
      setProblem("");
      form.reset();
      toast.success("Password changed");
      onDone?.();
    } catch (error) {
      setProblem(problemOf(error));
    }
  };

  return (
    <form onSubmit={submit} className="bg-slate-900 p-6 rounded-xl max-w-md space-y-3">
      {forced && <p className="text-white">Your admin knows the temporary password. Choose your own one to go on.</p>}
      <Field label={forced ? "Temporary password" : "Current password"} name="current" type="password" autoComplete="current-password" required />
      <Field label="New password (at least 10 characters)" name="next" type="password" autoComplete="new-password" minLength={10} required />
      <Field label="New password again" name="again" type="password" autoComplete="new-password" required />
      {problem && <p role="alert" className="text-red-300">{problem}</p>}
      <button className="btn-primary">Change password</button>
    </form>
  );
}
