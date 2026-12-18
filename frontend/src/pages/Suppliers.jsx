import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    RefreshCw,
    Trash2,
    CheckCircle,
    XCircle,
    Truck,
    Pencil,
    X,
} from "lucide-react";

import "./Suppliers.css";

const API_URL = `${API_BASE_URL}/api/admin/suppliers`;

const emptyForm = {
    name: "",
    email: "",
    phone: "",
    address: "",
    website: "",
    shippingFee: "",
    estimatedDeliveryDays: "",
    returnPolicy: "",
    blindShippingSupported: false,
};

function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    const token = sessionStorage.getItem("trendora_admin_token");

    async function loadSuppliers() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.status === 401 || response.status === 403) {
                sessionStorage.removeItem("trendora_admin_token");
                window.location.href = "/admin/login";
                return;
            }

            if (!response.ok) {
                throw new Error("Unable to load suppliers");
            }

            setSuppliers(await response.json());
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSuppliers();
    }, []);

    function handleChange(e) {
        const { name, value, type, checked } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    }

    function openAddForm() {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
    }

    function openEditForm(supplier) {
        setEditingId(supplier.id);
        setForm({
            name: supplier.name || "",
            email: supplier.email || "",
            phone: supplier.phone || "",
            address: supplier.address || "",
            website: supplier.website || "",
            shippingFee: supplier.shippingFee ?? "",
            estimatedDeliveryDays: supplier.estimatedDeliveryDays ?? "",
            returnPolicy: supplier.returnPolicy || "",
            blindShippingSupported: supplier.blindShippingSupported ?? false,
        });
        setShowForm(true);
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const payload = {
                ...form,
                shippingFee: form.shippingFee === ""
                    ? null : Number(form.shippingFee),
                estimatedDeliveryDays: form.estimatedDeliveryDays === ""
                    ? null : Number(form.estimatedDeliveryDays),
            };

            const response = await fetch(
                editingId ? `${API_URL}/${editingId}` : API_URL,
                {
                    method: editingId ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (response.status === 401 || response.status === 403) {
                sessionStorage.removeItem("trendora_admin_token");
                window.location.href = "/admin/login";
                return;
            }

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "Could not save supplier");
            }

            setShowForm(false);
            setForm(emptyForm);
            setEditingId(null);
            await loadSuppliers();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function updateStatus(id, status) {
        try {
            const response = await fetch(
                `${API_URL}/${id}/status?status=${status}`,
                {
                    method: "PATCH",
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (!response.ok) {
                throw new Error("Could not update supplier status");
            }

            await loadSuppliers();
        } catch (err) {
            setError(err.message);
        }
    }

    async function deleteSupplier(id) {
        if (!window.confirm("Delete this supplier?")) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            });

            if (!response.ok) {
                throw new Error("Could not delete supplier");
            }

            await loadSuppliers();
        } catch (err) {
            setError(err.message);
        }
    }

    const filteredSuppliers = suppliers.filter((supplier) =>
        supplier.name?.toLowerCase().includes(search.toLowerCase()) ||
        supplier.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="suppliers-page">
            <div className="suppliers-header">
                <div>
                    <h1>Supplier Management</h1>
                    <p>Manage your dropshipping partners.</p>
                </div>

                <div className="supplier-actions">
                    <button onClick={ loadSuppliers }>
                        <RefreshCw size={ 16 } /> Refresh
                    </button>

                    <button className="add-supplier-btn" onClick={ openAddForm }>
                        <Plus size={ 17 } /> Add Supplier
                    </button>
                </div>
            </div>

            <div className="supplier-stats">
                <div>
                    <span>Total Suppliers</span>
                    <h2>{ suppliers.length }</h2>
                </div>
                <div>
                    <span>Verified</span>
                    <h2>{ suppliers.filter(s => s.status === "VERIFIED").length }</h2>
                </div>
                <div>
                    <span>Pending</span>
                    <h2>{ suppliers.filter(s => s.status === "PENDING").length }</h2>
                </div>
                <div>
                    <span>Rejected</span>
                    <h2>{ suppliers.filter(s => s.status === "REJECTED").length }</h2>
                </div>
            </div>

            <div className="supplier-toolbar">
                <Search size={ 18 } />
                <input
                    placeholder="Search suppliers..."
                    value={ search }
                    onChange={ (e) => setSearch(e.target.value) }
                />
            </div>

            { error && <p className="supplier-error">{ error }</p> }

            { loading ? (
                <p>Loading suppliers...</p>
            ) : filteredSuppliers.length === 0 ? (
                <div className="empty-suppliers">
                    <Truck size={ 36 } />
                    <h3>No suppliers found</h3>
                    <p>Add your first dropshipping supplier.</p>
                </div>
            ) : (
                <div className="supplier-list">
                    { filteredSuppliers.map((supplier) => (
                        <div className="supplier-card" key={ supplier.id }>
                            <div>
                                <h3>{ supplier.name }</h3>
                                <p>{ supplier.email || "No email" }</p>
                                <p>{ supplier.phone || "No phone" }</p>
                                <p>Shipping: ₹{ supplier.shippingFee ?? 0 }</p>
                                <p>
                                    Delivery: { supplier.estimatedDeliveryDays ?? "Not set" } days
                                </p>
                                <p>
                                    Blind shipping: { supplier.blindShippingSupported ? "Yes" : "No" }
                                </p>
                            </div>

                            <span className={ `status ${supplier.status?.toLowerCase()}` }>
                                { supplier.status }
                            </span>

                            <div className="supplier-card-actions">
                                <button onClick={ () => openEditForm(supplier) }>
                                    <Pencil size={ 15 } /> Edit
                                </button>

                                { supplier.status !== "VERIFIED" && (
                                    <button onClick={ () => updateStatus(supplier.id, "VERIFIED") }>
                                        <CheckCircle size={ 15 } /> Verify
                                    </button>
                                ) }

                                { supplier.status !== "REJECTED" && (
                                    <button onClick={ () => updateStatus(supplier.id, "REJECTED") }>
                                        <XCircle size={ 15 } /> Reject
                                    </button>
                                ) }

                                <button onClick={ () => deleteSupplier(supplier.id) }>
                                    <Trash2 size={ 15 } /> Delete
                                </button>
                            </div>
                        </div>
                    )) }
                </div>
            ) }

            { showForm && (
                <div className="supplier-modal-overlay">
                    <form className="supplier-modal" onSubmit={ handleSubmit }>
                        <div className="supplier-modal-header">
                            <div>
                                <h2>{ editingId ? "Edit Supplier" : "Add Supplier" }</h2>
                                <p>Enter supplier business information.</p>
                            </div>
                            <button type="button" onClick={ () => setShowForm(false) }>
                                <X />
                            </button>
                        </div>

                        <label>Supplier Name *</label>
                        <input name="name" value={ form.name } onChange={ handleChange } required />

                        <label>Email</label>
                        <input name="email" type="email" value={ form.email } onChange={ handleChange } />

                        <label>Phone</label>
                        <input name="phone" value={ form.phone } onChange={ handleChange } />

                        <label>Address</label>
                        <input name="address" value={ form.address } onChange={ handleChange } />

                        <label>Website</label>
                        <input name="website" type="url" value={ form.website } onChange={ handleChange } />

                        <div className="supplier-form-grid">
                            <div>
                                <label>Shipping Fee (₹)</label>
                                <input name="shippingFee" type="number" min="0" step="0.01"
                                    value={ form.shippingFee } onChange={ handleChange } />
                            </div>
                            <div>
                                <label>Delivery Days</label>
                                <input name="estimatedDeliveryDays" type="number" min="1"
                                    value={ form.estimatedDeliveryDays } onChange={ handleChange } />
                            </div>
                        </div>

                        <label>Return Policy</label>
                        <textarea name="returnPolicy" value={ form.returnPolicy }
                            onChange={ handleChange } rows="3" />

                        <label className="blind-shipping-label">
                            <input
                                type="checkbox"
                                name="blindShippingSupported"
                                checked={ form.blindShippingSupported }
                                onChange={ handleChange }
                            />
                            Supplier supports blind shipping
                        </label>

                        <div className="supplier-modal-actions">
                            <button type="button" onClick={ () => setShowForm(false) }>
                                Cancel
                            </button>
                            <button type="submit" disabled={ saving }>
                                { saving ? "Saving..." : editingId ? "Update Supplier" : "Save Supplier" }
                            </button>
                        </div>
                    </form>
                </div>
            ) }
        </div>
    );
}

export default Suppliers;
