import { FormEvent, useState } from "react";
import { AuthAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  // TradingView credentials
  const [tvUser, setTvUser] = useState("");
  const [tvPass, setTvPass] = useState("");
  const [tvMsg, setTvMsg] = useState("");

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    await AuthAPI.updateMe({ full_name: fullName, password: password || undefined });
    setPassword("");
    setMsg("Profile updated.");
  }

  async function saveTv(e: FormEvent) {
    e.preventDefault();
    await AuthAPI.setTvCreds(tvUser, tvPass);
    setTvUser("");
    setTvPass("");
    setTvMsg("TradingView credentials saved securely (encrypted).");
  }

  return (
    <div className="grid cols-2">
      <form className="card" onSubmit={saveProfile}>
        <h3 style={{ marginTop: 0 }}>Profile</h3>
        <label>Email</label>
        <input value={user?.email} disabled />
        <label>Role</label>
        <input value={user?.role} disabled />
        <label>Full name</label>
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} />
        <label>New password (optional)</label>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button style={{ marginTop: 16 }}>Save</button>
        {msg && <p className="muted">{msg}</p>}
      </form>

      <form className="card" onSubmit={saveTv}>
        <h3 style={{ marginTop: 0 }}>TradingView Connection</h3>
        <p className="muted">
          Optionally connect TradingView credentials so agents can log in for richer data.
          Stored encrypted (Fernet) — never returned by the API.
        </p>
        <label>TradingView username/email</label>
        <input value={tvUser} onChange={(e) => setTvUser(e.target.value)} />
        <label>TradingView password</label>
        <input type="password" value={tvPass} onChange={(e) => setTvPass(e.target.value)} />
        <button style={{ marginTop: 16 }}>Save securely</button>
        {tvMsg && <p className="muted">{tvMsg}</p>}
      </form>
    </div>
  );
}
