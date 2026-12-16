import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    IndianRupee,
    AlertTriangle,
    Plus,
    RefreshCw,
    Store,
} from "lucide-react";

const API_URL = "http://localhost:8080/api/admin/products";

function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadProducts() {
        try {
            setLoading(true);
            setError("");

            const token = sessionStorage.getItem("trendora_admin_token");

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
                throw new Error("Could not load products");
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

    const totalValue = products.reduce(
        (total, product) =>
            total + Number(product.price) * Number(product.stock),
        0
    );

    const lowStock = products.filter(
        (product) => Number(product.stock) < 5
    ).length;

    return (
        <div style={ {
            minHeight: "100vh",
            background: "#f7f7f5",
            padding: "30px",
            color: "#222",
            fontFamily: "Arial, sans-serif"
        } }>
            <header style={ {
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "15px",
                marginBottom: "35px"
            } }>
                <div>
                    <h1 style={ { margin: 0 } }>Trendora Admin</h1>
                    <p style={ { color: "#777" } }>
                        Manage your online store
                    </p>
                </div>

                <div style={ { display: "flex", gap: "10px" } }>
                    <button
                        onClick={ loadProducts }
                        style={ buttonStyle }
                    >
                        <RefreshCw size={ 16 } /> Refresh
                    </button>

                    <button
                        onClick={ () => {
                            sessionStorage.removeItem("trendora_admin_token");
                            window.location.href = "/admin/login";
                        } }
                        style={ {
                            ...buttonStyle,
                            background: "#a83232",
                        } }
                    >
                        Logout
                    </button>
                </div>
            </header>

            <div style={ {
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "20px",
                marginBottom: "35px"
            } }>
                <StatCard
                    icon={ <Package /> }
                    title="Total Products"
                    value={ products.length }
                />

                <StatCard
                    icon={ <IndianRupee /> }
                    title="Inventory Value"
                    value={ `₹${totalValue.toLocaleString("en-IN")}` }
                />

                <StatCard
                    icon={ <AlertTriangle /> }
                    title="Low Stock Products"
                    value={ lowStock }
                />
            </div>

            <section style={ {
                background: "#fff",
                borderRadius: "14px",
                padding: "24px",
                overflowX: "auto"
            } }>
                <div style={ {
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "15px",
                    marginBottom: "20px"
                } }>
                    <h2>Product Inventory</h2>
                    <span>{ products.length } products</span>
                </div>

                { loading && <p>Loading products...</p> }
                { error && <p style={ { color: "red" } }>{ error }</p> }

                { !loading && !error && (
                    <table style={ {
                        width: "100%",
                        borderCollapse: "collapse",
                        minWidth: "600px"
                    } }>
                        <thead>
                            <tr style={ { textAlign: "left", background: "#f5f5f5" } }>
                                <th style={ cellStyle }>Product</th>
                                <th style={ cellStyle }>Category</th>
                                <th style={ cellStyle }>Price</th>
                                <th style={ cellStyle }>Stock</th>
                            </tr>
                        </thead>

                        <tbody>
                            { products.map((product) => (
                                <tr key={ product.id }>
                                    <td style={ cellStyle }>{ product.name }</td>
                                    <td style={ cellStyle }>{ product.category }</td>
                                    <td style={ cellStyle }>
                                        ₹{ Number(product.price).toLocaleString("en-IN") }
                                    </td>
                                    <td style={ cellStyle }>{ product.stock }</td>
                                </tr>
                            )) }
                        </tbody>
                    </table>
                ) }

                { !loading && !error && products.length === 0 && (
                    <p>No products available.</p>
                ) }
            </section>
        </div>
    );
}

function StatCard({ icon, title, value }) {
    return (
        <div style={ {
            background: "#fff",
            borderRadius: "14px",
            padding: "24px"
        } }>
            <div style={ { color: "#a36b42" } }>{ icon }</div>
            <p style={ { color: "#777" } }>{ title }</p>
            <h2>{ value }</h2>
        </div>
    );
}

const cellStyle = {
    padding: "15px 12px",
    borderBottom: "1px solid #eee"
};

const buttonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    border: "none",
    borderRadius: "8px",
    padding: "12px 18px",
    background: "#222",
    color: "#fff",
    cursor: "pointer"
};

export default AdminDashboard;
