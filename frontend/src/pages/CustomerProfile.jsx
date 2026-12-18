import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerProfile.css";

function CustomerProfile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
        createdAt: ""
    });

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const token = sessionStorage.getItem("trendora_customer_token");

    useEffect(() => {
        if (!token) {
            navigate("/customer/login");
            return;
        }

        async function loadProfile() {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/api/customer/profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                if (response.status === 401 || response.status === 403) {
                    sessionStorage.removeItem("trendora_customer_token");
                    navigate("/customer/login");
                    return;
                }

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Unable to load profile.");
                }

                setProfile(data);
            } catch (error) {
                setMessage(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadProfile();
    }, [token, navigate]);

    function handleChange(event) {
        setProfile({
            ...profile,
            [event.target.name]: event.target.value
        });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setSaving(true);
        setMessage("");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/customer/profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: profile.name,
                        phone: profile.phone
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed.");
            }

            setProfile(data);
            setMessage("Profile updated successfully!");
        } catch (error) {
            setMessage(error.message);
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <main className="customer-profile">
            <div className="profile-container">

                <Link to="/" className="profile-logo">
                    trendora<span>.</span>
                </Link>

                <div className="profile-heading">
                    <span>YOUR ACCOUNT</span>
                    <h1>Personal profile</h1>
                    <p>Manage your personal information.</p>
                </div>

                <form className="profile-card" onSubmit={handleSubmit}>

                    <div className="profile-field">
                        <label>FULL NAME</label>
                        <input
                            type="text"
                            name="name"
                            value={profile.name}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label>EMAIL ADDRESS</label>
                        <input
                            type="email"
                            value={profile.email}
                            disabled
                        />
                        <small>Email address cannot be changed here.</small>
                    </div>

                    <div className="profile-field">
                        <label>PHONE NUMBER</label>
                        <input
                            type="tel"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            minLength={10}
                            maxLength={20}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="profile-save"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save changes"}
                    </button>

                    {message && (
                        <p className="profile-message" role="status">
                            {message}
                        </p>
                    )}

                </form>

                <Link to="/customer/orders" className="profile-back">
                    ← Back to My Orders
                </Link>

            </div>
        </main>
    );
}

export default CustomerProfile;
