import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import {
    Package,
    IndianRupee,
    AlertTriangle,
    Plus,
    RefreshCw,
    Pencil,
    Trash2,
    X,
    Save,
} from "lucide-react";

const API_URL = `${API_BASE_URL}/api/admin/products`;

const emptyForm = {
    name: "",
    description: "",
    price: "",
    category: "",
    imageUrl: "",
    stock: "0",
};

function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);

    const token = sessionStorage.getItem("trendora_admin_token");

    async function loadProducts() {
        try {
            setLoading(true);
            setError("");

            if (!token) {
                window.location.href = "/admin/login";
                return;
            }

            const response = await fetch(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Could not load products. Check admin permissions.");
            }

            const data = await response.json();
            setProducts(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProducts();
    }, []);

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    }

    function openAddForm() {
        setEditingId(null);
        setForm(emptyForm);
        setMessage("");
        setError("");
        setShowForm(true);
    }

    function openEditForm(product) {
        setEditingId(product.id);
        setForm({
            name: product.name || "",
            description: product.description || "",
            price: product.price ?? "",
            category: product.category || "",
            imageUrl: product.imageUrl || "",
            stock: product.stock ?? 0,
        });
        setMessage("");
        setError("");
        setShowForm(true);
    }

    function closeForm() {
        setShowForm(false);
        setEditingId(null);
        setForm(emptyForm);
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!token) {
            window.location.href = "/admin/login";
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const productData = {
                name: form.name.trim(),
                description: form.description.trim(),
                price: Number(form.price),
                category: form.category.trim(),
                imageUrl: form.imageUrl.trim(),
                stock: Number(form.stock),
            };

            if (
                !productData.name ||
                !productData.category ||
                !Number.isFinite(productData.price) ||
                productData.price <= 0 ||
                !Number.isInteger(productData.stock) ||
                productData.stock < 0
            ) {
                throw new Error("Enter valid product details and price.");
            }

            const url = editingId
                ? `${API_URL}/${editingId}`
                : API_URL;

            const response = await fetch(url, {
                method: editingId ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(productData),
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Unable to save product.");
            }

            setMessage(
                editingId
                    ? "Product updated successfully!"
                    : "Product added successfully!"
            );

            closeForm();
            await loadProducts();
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    async function deleteProduct(id) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error("Could not delete product.");
            }

            setMessage("Product deleted successfully!");
            await loadProducts();
        } catch (err) {
            setError(err.message);
        }
    }

    const totalValue = products.reduce(
        (total, product) =>
            total + Number(product.price || 0) * Number(product.stock || 0),
        0
    );

    const lowStock = products.filter(
        (product) => Number(product.stock) < 5
    ).length;

    return (
        <div style={ styles.page }>
            <header style={ styles.header }>
                <div>
                    <h1>Trendora Product Management</h1>
                    <p style={ styles.muted }>
                        Manage your product catalogue
                    </p>
                </div>

                <div style={ styles.actions }>
                    <button style={ styles.secondaryButton } onClick={ loadProducts }>
                        <RefreshCw size={ 16 } /> Refresh
                    </button>

                    <button style={ styles.dangerButton } onClick={ () => {
                        sessionStorage.removeItem("trendora_admin_token");
                        window.location.href = "/admin/login";
                    } }>
                        Logout
                    </button>
                </div>
            </header>

            { message && <p style={ styles.success }>{ message }</p> }
            { error && <p style={ styles.error }>{ error }</p> }

            <div style={ styles.stats }>
                <StatCard
                    icon={ <Package /> }
                    title="Total Products"
                    value={ products.length }
                />
                <StatCard
                    icon={ <IndianRupee /> }
                    title="Catalogue Value (legacy stock field)"
                    value={ `₹${totalValue.toLocaleString("en-IN")}` }
                />
                <StatCard
                    icon={ <AlertTriangle /> }
                    title="Low Stock Records"
                    value={ lowStock }
                />
            </div>

            <section style={ styles.section }>
                <div style={ styles.sectionHeader }>
                    <div>
                        <h2>Products</h2>
                        <p style={ styles.muted }>
                            { products.length } products in your catalogue
                        </p>
                    </div>

                    <button style={ styles.primaryButton } onClick={ openAddForm }>
                        <Plus size={ 17 } /> Add Product
                    </button>
                </div>

                { showForm && (
                    <form onSubmit={ handleSubmit } style={ styles.form }>
                        <div style={ styles.formHeader }>
                            <h3>{ editingId ? "Edit Product" : "Add New Product" }</h3>
                            <button
                                type="button"
                                style={ styles.closeButton }
                                onClick={ closeForm }
                            >
                                <X />
                            </button>
                        </div>

                        <label style={ styles.label }>Product Name *</label>
                        <input
                            style={ styles.input }
                            name="name"
                            value={ form.name }
                            onChange={ handleChange }
                            placeholder="Wireless Bluetooth Earbuds"
                            required
                        />

                        <label style={ styles.label }>Category *</label>
                        <input
                            style={ styles.input }
                            name="category"
                            value={ form.category }
                            onChange={ handleChange }
                            placeholder="Electronics"
                            required
                        />

                        <label style={ styles.label }>Description</label>
                        <textarea
                            style={ styles.input }
                            name="description"
                            value={ form.description }
                            onChange={ handleChange }
                            placeholder="Describe your product..."
                            rows="3"
                        />

                        <label style={ styles.label }>Selling Price (₹) *</label>
                        <input
                            style={ styles.input }
                            type="number"
                            name="price"
                            value={ form.price }
                            onChange={ handleChange }
                            min="0.01"
                            step="0.01"
                            required
                        />

                        <label style={ styles.label }>Product Image URL</label>
                        <input
                            style={ styles.input }
                            name="imageUrl"
                            value={ form.imageUrl }
                            onChange={ handleChange }
                            placeholder="https://example.com/product.jpg"
                        />

                        <label style={ styles.label }>
                            Legacy Stock Field (not supplier stock)
                        </label>
                        <input
                            style={ styles.input }
                            type="number"
                            name="stock"
                            value={ form.stock }
                            onChange={ handleChange }
                            min="0"
                            step="1"
                        />

                        <div style={ styles.formActions }>
                            <button
                                type="button"
                                style={ styles.secondaryButton }
                                onClick={ closeForm }
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                style={ styles.primaryButton }
                                disabled={ saving }
                            >
                                <Save size={ 16 } />
                                { saving ? "Saving..." : "Save Product" }
                            </button>
                        </div>
                    </form>
                ) }

                { loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products available. Click Add Product to create one.</p>
                ) : (
                    <div style={ { overflowX: "auto" } }>
                        <table style={ styles.table }>
                            <thead>
                                <tr>
                                    <th style={ styles.cell }>Product</th>
                                    <th style={ styles.cell }>Category</th>
                                    <th style={ styles.cell }>Price</th>
                                    <th style={ styles.cell }>Legacy Stock</th>
                                    <th style={ styles.cell }>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                { products.map((product) => (
                                    <tr key={ product.id }>
                                        <td style={ styles.cell }>
                                            <strong>{ product.name }</strong>
                                        </td>
                                        <td style={ styles.cell }>{ product.category }</td>
                                        <td style={ styles.cell }>
                                            ₹{ Number(product.price).toLocaleString("en-IN") }
                                        </td>
                                        <td style={ styles.cell }>{ product.stock }</td>
                                        <td style={ styles.cell }>
                                            <div style={ styles.actions }>
                                                <button
                                                    style={ styles.editButton }
                                                    onClick={ () => openEditForm(product) }
                                                >
                                                    <Pencil size={ 15 } /> Edit
                                                </button>
                                                <button
                                                    style={ styles.deleteButton }
                                                    onClick={ () => deleteProduct(product.id) }
                                                >
                                                    <Trash2 size={ 15 } /> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )) }
                            </tbody>
                        </table>
                    </div>
                ) }
            </section>
        </div>
    );
}

function StatCard({ icon, title, value }) {
    return (
        <div style={ styles.statCard }>
            <div style={ { color: "#a36b42" } }>{ icon }</div>
            <p style={ styles.muted }>{ title }</p>
            <h2>{ value }</h2>
        </div>
    );
}

const styles = {
    page: {
        minHeight: "100vh",
        background: "#f7f7f5",
        padding: "30px",
        color: "#222",
        fontFamily: "Arial, sans-serif",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "30px",
    },
    muted: { color: "#777" },
    actions: {
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "8px",
    },
    stats: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "18px",
        marginBottom: "28px",
    },
    statCard: {
        background: "#fff",
        borderRadius: "12px",
        padding: "22px",
    },
    section: {
        background: "#fff",
        borderRadius: "14px",
        padding: "24px",
        overflow: "hidden",
    },
    sectionHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        marginBottom: "22px",
    },
    form: {
        background: "#faf9f6",
        border: "1px solid #eee",
        borderRadius: "12px",
        padding: "22px",
        marginBottom: "25px",
        maxWidth: "650px",
    },
    formHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "15px",
    },
    label: {
        display: "block",
        fontWeight: "600",
        marginTop: "13px",
        marginBottom: "6px",
    },
    input: {
        width: "100%",
        boxSizing: "border-box",
        padding: "12px",
        border: "1px solid #ddd",
        borderRadius: "7px",
        fontSize: "14px",
        background: "#fff",
    },
    formActions: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "10px",
        marginTop: "20px",
    },
    primaryButton: {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        border: "none",
        borderRadius: "7px",
        padding: "12px 17px",
        background: "#222",
        color: "#fff",
        cursor: "pointer",
    },
    secondaryButton: {
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        border: "1px solid #ddd",
        borderRadius: "7px",
        padding: "11px 15px",
        background: "#fff",
        color: "#222",
        cursor: "pointer",
    },
    dangerButton: {
        border: "none",
        borderRadius: "7px",
        padding: "12px 16px",
        background: "#a83232",
        color: "#fff",
        cursor: "pointer",
    },
    editButton: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        border: "none",
        borderRadius: "6px",
        padding: "8px 10px",
        background: "#eee8df",
        cursor: "pointer",
    },
    deleteButton: {
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        border: "none",
        borderRadius: "6px",
        padding: "8px 10px",
        background: "#f8e5e5",
        color: "#a83232",
        cursor: "pointer",
    },
    closeButton: {
        border: "none",
        background: "transparent",
        cursor: "pointer",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        minWidth: "650px",
        textAlign: "left",
    },
    cell: {
        padding: "14px 12px",
        borderBottom: "1px solid #eee",
    },
    success: {
        padding: "12px",
        background: "#e7f6e9",
        color: "#176b2c",
        borderRadius: "7px",
    },
    error: {
        padding: "12px",
        background: "#fbe9e9",
        color: "#a83232",
        borderRadius: "7px",
    },
};

export default AdminDashboard;
