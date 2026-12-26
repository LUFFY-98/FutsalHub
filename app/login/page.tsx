"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/helpers";
import { passwordRules } from "@/lib/validate";

export default function Login() {
  const router = useRouter();
  const [action, setAction] = useState("login"); // "login" or "register"
  const [form, setForm] = useState<any>({ role: "player", password: "" });
  const [error, setError] = useState("");

  async function submit(e: any) {
    e.preventDefault();
    const result = await api("POST", "/api/auth", { ...form, action });
    if (result.error) setError(result.error);
    else router.push(result.role === "owner" ? "/owner" : "/");
  }

  // One input box. "field" is its name inside the form data
  const input = (field: string, label: string, type = "text") => (
    <label className="block">
      {label}
      <input type={type} value={form[field] || ""} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
    </label>
  );

  return (
    <form onSubmit={submit} className="card mx-auto max-w-md space-y-3">
      <h1>{action === "login" ? "Log in" : "Register"}</h1>

      {action === "register" && (
        <>
          <label className="block">
            I am a
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="player">Player</option>
              <option value="owner">Futsal owner</option>
            </select>
          </label>
          {input("name", "Full name")}
        </>
      )}

      {input("email", "Email", "email")}
      {input("password", "Password", "password")}

      {action === "register" && passwordRules.map((rule) => (
        <p key={rule.text} className="muted">{rule.test(form.password) ? "✓" : "✗"} {rule.text}</p>
      ))}

      {action === "register" && form.role === "owner" && (
        <>
          {input("futsalName", "Futsal name")}
          {input("address", "Address")}
          {input("lat", "Latitude (example 27.7172)")}
          {input("lng", "Longitude (example 85.3240)")}
        </>
      )}

      {error && <p className="message">{error}</p>}
      <button className="btn w-full">{action === "login" ? "Log in" : "Create account"}</button>
      <button type="button" className="cursor-pointer underline" onClick={() => { setAction(action === "login" ? "register" : "login"); setError(""); }}>
        {action === "login" ? "New here? Register" : "Already registered? Log in"}
      </button>
    </form>
  );
}
