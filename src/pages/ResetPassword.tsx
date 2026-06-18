import { FormEvent, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthAPI } from "../services/api";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await AuthAPI.reset(token, password);
      setDone(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Reset failed");
    }
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>Set a new password</h1>
        {done ? (
          <p className="sub">
            Password updated. <Link to="/login">Sign in</Link>
          </p>
        ) : (
          <>
            {!token && <div className="error">Missing reset token.</div>}
            <label>New password</label>
            <input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <div className="error">{error}</div>}
            <button style={{ marginTop: 18, width: "100%" }} disabled={!token}>
              Update password
            </button>
          </>
        )}
      </form>
    </div>
  );
}
