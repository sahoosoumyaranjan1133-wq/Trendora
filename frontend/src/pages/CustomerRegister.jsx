import API_BASE_URL from "../api";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerAuth.css";

function CustomerRegister() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        phone: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    function handleChange(event) {
        setForm({
            ...form,
            [event.target.name]: event.target.value
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/customer/auth/register`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || data.error ||
                    "Registration failed. Please check your details."
                );
            }

            setMessage("Account created successfully! Redirecting to login...");

            setTimeout(() => {
                navigate("/customer/login");
            }, 1200);

        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="customer-auth">
            <section className="auth-visual">
                <img
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
                    alt="Elegant retail store"
                />

                <div className="auth-visual-content">
                    <span>THE TRENDORA EXPERIENCE</span>
                    <h2>Discover a little more.</h2>
                    <p>
                        Find your next favourite.
                        Make everyday shopping feel special.
                    </p>
                </div>
            </section>

            <section className="auth-panel">
                <div className="auth-content">
                    <Link to="/" className="auth-logo">
                        trendora<span>.</span>
                    </Link>

                    <span className="auth-eyebrow">
                        JOIN THE COMMUNITY
                    </span>

                    <h1>Create your account.</h1>

                    <p className="auth-description">
                        Sign up to manage your orders and enjoy
                        a simpler shopping experience.
                    </p>

                    <form className="auth-form" onSubmit={ handleSubmit }>
                        <div className="auth-field">
                            <label>FULL NAME</label>
                            <input
                                name="name"
                                placeholder="Enter your full name"
                                value={ form.name }
                                onChange={ handleChange }
                                maxLength={ 100 }
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>EMAIL ADDRESS</label>
                            <input
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                value={ form.email }
                                onChange={ handleChange }
                                maxLength={ 150 }
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>PHONE NUMBER</label>
                            <input
                                name="phone"
                                type="tel"
                                placeholder="Enter your phone number"
                                value={ form.phone }
                                onChange={ handleChange }
                                minLength={ 10 }
                                maxLength={ 20 }
                                required
                            />
                        </div>

                        <div className="auth-field">
                            <label>PASSWORD</label>
                            <input
                                name="password"
                                type="password"
                                placeholder="Minimum 8 characters"
                                value={ form.password }
                                onChange={ handleChange }
                                minLength={ 8 }
                                maxLength={ 72 }
                                required
                            />
                        </div>

                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={ loading }
                        >
                            { loading ? "Creating account..." : "Create account" }
                        </button>
                    </form>

                    { message && (
                        <p className="auth-message" role="status">
                            { message }
                        </p>
                    ) }

                    <p className="auth-switch">
                        Already have an account?{ " " }
                        <Link to="/customer/login">Log in</Link>
                    </p>

                    <Link to="/" className="auth-back">
                        ← Back to Trendora
                    </Link>
                </div>
            </section>
        </main>
    );
}

export default CustomerRegister;
