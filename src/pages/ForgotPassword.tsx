import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { AuthAPI } from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    await AuthAPI.forgot(email);
    setSent(true);
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>Reset password</h1>
        {sent ? (
          <p className="sub">If that email exists, a reset link has been sent. Check your inbox.</p>
        ) : (
          <>
            <p className="sub">Enter your email to receive a reset link.</p>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <button style={{ marginTop: 18, width: "100%" }}>Send reset link</button>
          </>
        )}
        <div style={{ marginTop: 14 }}>
          <Link to="/login">Back to sign in</Link>
        </div>
      </form>
    </div>
  );
}
