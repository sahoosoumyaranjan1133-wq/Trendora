import API_BASE_URL from "../api";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, ArrowRight } from "lucide-react";
import "./AdminLogin.css";

const API_URL = `${API_BASE_URL}/api/auth/login`;

function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                throw new Error("Invalid email or password.");
            }

            const data = await response.json();

            if (!data.token || data.role !== "ADMIN") {
                throw new Error("Admin authentication failed.");
            }

            sessionStorage.setItem("trendora_admin_token", data.token);
            navigate("/admin", { replace: true });
        } catch (err) {
            setError(err.message || "Unable to connect to server.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="admin-login-page">
            <div className="admin-login-card">
                <a href="/" className="admin-login-logo">
                    trendora<span>.</span>
                </a>

                <div className="admin-login-icon">
                    <LockKeyhole size={ 25 } />
                </div>

                <h1>Welcome back.</h1>
                <p>Sign in to your Trendora admin account.</p>

                <form onSubmit={ handleLogin }>
                    <label>Email address</label>
                    <div className="admin-input">
                        <Mail size={ 18 } />
                        <input
                            type="email"
                            placeholder="admin@example.com"
                            value={ email }
                            onChange={ (e) => setEmail(e.target.value) }
                            required
                        />
                    </div>

                    <label>Password</label>
                    <div className="admin-input">
                        <LockKeyhole size={ 18 } />
                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={ password }
                            onChange={ (e) => setPassword(e.target.value) }
                            required
                        />
                    </div>

                    { error && <div className="admin-login-error">{ error }</div> }

                    <button type="submit" disabled={ loading }>
                        { loading ? "Signing in..." : "Sign in to dashboard" }
                        { !loading && <ArrowRight size={ 18 } /> }
                    </button>
                </form>

                <a href="/" className="back-to-store">
                    ← Back to storefront
                </a>
            </div>
        </div>
    );
}

export default AdminLogin;
