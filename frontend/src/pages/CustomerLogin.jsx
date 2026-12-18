import API_BASE_URL from "../api";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerAuth.css";

export default function CustomerLogin() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/customer/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(form),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Invalid email or password.");
            }

            sessionStorage.setItem("trendora_customer_token", data.token);

            setMessage("Login successful! Redirecting...");

            setTimeout(() => {
                navigate("/customer/orders");
            }, 800);
        } catch (error) {
            setMessage(error.message || "Unable to login. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="customer-auth">
            <section className="auth-visual">
                <div className="auth-visual-overlay">
                    <Link to="/" className="auth-logo">
                        TRENDORA<span>.</span>
                    </Link>

                    <div className="auth-visual-copy">
                        <p className="auth-eyebrow">WELCOME BACK</p>
                        <h1>Your style journey continues here.</h1>
                        <p>
                            Sign in to explore your orders and keep discovering
                            something special.
                        </p>
                    </div>
                </div>
            </section>

            <section className="auth-panel">
                <div className="auth-content">
                    <Link to="/" className="auth-back">
                        ← Back to store
                    </Link>

                    <p className="auth-eyebrow">YOUR TRENDORA ACCOUNT</p>
                    <h2>Welcome back.</h2>
                    <p className="auth-description">
                        Enter your details to access your account.
                    </p>

                    <form className="auth-form" onSubmit={ handleSubmit }>
                        <div className="auth-field">
                            <label htmlFor="email">Email address</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                value={ form.email }
                                onChange={ handleChange }
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Enter your password"
                                value={ form.password }
                                onChange={ handleChange }
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={ loading }
                        >
                            { loading ? "SIGNING IN..." : "SIGN IN" }
                        </button>

                        { message && (
                            <p className="auth-message" role="status">
                                { message }
                            </p>
                        ) }
                    </form>

                    <p className="auth-switch">
                        Don't have an account?{ " " }
                        <Link to="/customer/register">Create account</Link>
                    </p>
                </div>
            </section>
        </main>
    );
}
