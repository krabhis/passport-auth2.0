import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4080"
const ORIGIN = API_BASE;

function App() {
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [me, setMe] = useState(null);
  const [msg, setMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fetchMe = async () => {
    const res = await fetch(`${ORIGIN}/api/v1/auth/me`, {
      credentials: "include",
    });
    const data = await res.json();
    setMe(data.user || null);
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const register = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(`${ORIGIN}/api/v1/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(data.message);
      fetchMe();
    } else {
      setMsg(data.message || "Error");
    }
  };

  const login = async (e) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch(`${ORIGIN}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email: form.email, password: form.password }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(data.message);
      fetchMe();
    } else {
      setMsg(data.message || "Error");
    }
  };

  const logout = async () => {
    setMsg("");
    const res = await fetch(`${ORIGIN}/api/v1/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
    const data = await res.json();
    setMsg(data.message || "");
    fetchMe();
  };

  const callProtected = async () => {
    setMsg("");
    const res = await fetch(`${ORIGIN}/api/v1/auth/protected`, {
      credentials: "include",
    });
    const data = await res.json();
    if (res.ok) setMsg(data.message);
    else setMsg(data.message || "Unauthorized");
  };

  const googleLogin = () => {
    window.location.href = `${ORIGIN}/api/v1/auth/google`;
  };

  return (
    <div>
      <div className="app-header">
        <div className="brand">
          <div className="brand-badge" />
          <div>
            <div className="brand-title">Passport Auth Demo</div>
            <div className="subtitle">Backend: {ORIGIN}</div>
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="panel span-6">
          <h3>Register</h3>
          <form className="form" onSubmit={register}>
            <input className="input" name="username" placeholder="Username" value={form.username} onChange={handleChange} />
            <input className="input" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <input className="input" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
            <div className="btn-row">
              <button className="btn btn-primary" type="submit">Register</button>
            </div>
          </form>
        </div>

        <div className="panel span-6">
          <h3>Login</h3>
          <form className="form" onSubmit={login}>
            <input className="input" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <input className="input" type="password" name="password" placeholder="Password" value={form.password} onChange={handleChange} />
            <div className="btn-row">
              <button className="btn btn-primary" type="submit">Login</button>
              <button className="btn btn-accent" type="button" onClick={googleLogin}>Continue with Google</button>
            </div>
          </form>
        </div>

        <div className="panel">
          <h3>Session</h3>
          <div className="btn-row" style={{ marginBottom: 8 }}>
            <button className="btn" onClick={fetchMe}>Refresh Me</button>
            <button className="btn" onClick={callProtected}>Call Protected</button>
            <button className="btn btn-danger" onClick={logout}>Logout</button>
          </div>
          <div className="me-box"><pre>{JSON.stringify(me, null, 2)}</pre></div>
        </div>
      </div>

      {msg && <div className="alert">{msg}</div>}
    </div>
  );
}

export default App;
