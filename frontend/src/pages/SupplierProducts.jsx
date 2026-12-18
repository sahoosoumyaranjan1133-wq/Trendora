import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import { RefreshCw, Plus, Trash2, Package } from "lucide-react";
import "./SupplierProducts.css";

const API = `${API_BASE_URL}/api/admin`;

function SupplierProducts() {
    const [products, setProducts] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [links, setLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const [supplierId, setSupplierId] = useState("");
    const [productId, setProductId] = useState("");
    const [supplierCost, setSupplierCost] = useState("");
    const [quantity, setQuantity] = useState("");

    const token = sessionStorage.getItem("trendora_admin_token");

    const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    };

    async function loadData() {
        setLoading(true);
        setMessage("");

        try {
            const [productRes, supplierRes, linkRes] = await Promise.all([
                fetch(`${API}/products`, { headers }),
                fetch(`${API}/suppliers`, { headers }),
                fetch(`${API}/supplier-products`, { headers }),
            ]);

            if (!productRes.ok || !supplierRes.ok || !linkRes.ok) {
                throw new Error("Failed to load supplier product data.");
            }

            setProducts(await productRes.json());
            setSuppliers(await supplierRes.json());
            setLinks(await linkRes.json());
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    async function addLink(event) {
        event.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                `${API}/supplier-products?supplierId=${supplierId}&productId=${productId}`,
                {
                    method: "POST",
                    headers,
                    body: JSON.stringify({
                        supplierCost: Number(supplierCost),
                        availableQuantity: Number(quantity),
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("Could not link supplier and product.");
            }

            setSupplierId("");
            setProductId("");
            setSupplierCost("");
            setQuantity("");
            setMessage("Supplier product linked. Availability is still UNKNOWN until checked.");
            await loadData();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function updateAvailability(item, status) {
        let parsedQuantity = 0;

        if (status === "AVAILABLE") {
            const enteredQuantity = window.prompt(
                "Enter the quantity confirmed directly with the supplier:",
                String(item.availableQuantity ?? 1)
            );

            if (enteredQuantity === null) return;

            parsedQuantity = Number(enteredQuantity);

            if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
                setMessage("Available quantity must be a whole number greater than zero.");
                return;
            }
        }

        try {
            const params = new URLSearchParams({
                status,
                quantity: String(parsedQuantity),
            });

            const response = await fetch(
                `${API}/supplier-products/${item.id}/availability?${params}`,
                { method: "PATCH", headers }
            );

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(errorText || "Could not update supplier availability.");
            }

            setMessage(`Supplier availability updated to ${status}.`);
            await loadData();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function deleteLink(id) {
        if (!window.confirm("Remove this supplier-product link?")) return;

        try {
            const response = await fetch(`${API}/supplier-products/${id}`, {
                method: "DELETE",
                headers,
            });

            if (!response.ok) {
                throw new Error("Could not remove supplier product.");
            }

            setMessage("Supplier-product link removed.");
            await loadData();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function updateCost(item) {
        const cost = window.prompt(
            "Enter updated supplier cost:",
            String(item.supplierCost)
        );

        if (cost === null) return;

        const parsedCost = Number(cost);

        if (!Number.isFinite(parsedCost) || parsedCost <= 0) {
            setMessage("Enter a valid supplier cost greater than zero.");
            return;
        }

        try {
            const response = await fetch(`${API}/supplier-products/${item.id}`, {
                method: "PUT",
                headers,
                body: JSON.stringify({
                    supplierCost: parsedCost,
                    availableQuantity: item.availableQuantity,
                }),
            });

            if (!response.ok) {
                throw new Error("Could not update supplier cost.");
            }

            setMessage("Supplier cost updated.");
            await loadData();
        } catch (error) {
            setMessage(error.message);
        }
    }

    if (loading) {
        return <div className="sp-page">Loading supplier products...</div>;
    }

    return (
        <div className="sp-page">
            <header className="sp-header">
                <div>
                    <span className="sp-eyebrow">TRENDORA ADMIN</span>
                    <h1>Supplier Products</h1>
                    <p>Manage supplier offers, stock reservations and fulfilment.</p>
                </div>

                <button className="sp-refresh" onClick={ loadData }>
                    <RefreshCw size={ 16 } /> Refresh
                </button>
            </header>

            { message && <div className="sp-message">{ message }</div> }

            <section className="sp-card">
                <h2><Plus size={ 19 } /> Link a Supplier to a Product</h2>

                <form onSubmit={ addLink } className="sp-form">
                    <label>
                        Supplier
                        <select
                            value={ supplierId }
                            onChange={ (e) => setSupplierId(e.target.value) }
                            required
                        >
                            <option value="">Select supplier</option>
                            { suppliers
                                .filter((s) => s.status === "VERIFIED")
                                .map((s) => (
                                    <option key={ s.id } value={ s.id }>
                                        { s.name }
                                    </option>
                                )) }
                        </select>
                    </label>

                    <label>
                        Store Product
                        <select
                            value={ productId }
                            onChange={ (e) => setProductId(e.target.value) }
                            required
                        >
                            <option value="">Select product</option>
                            { products.map((p) => (
                                <option key={ p.id } value={ p.id }>
                                    { p.name }
                                </option>
                            )) }
                        </select>
                    </label>

                    <label>
                        Supplier Cost (₹)
                        <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={ supplierCost }
                            onChange={ (e) => setSupplierCost(e.target.value) }
                            required
                        />
                    </label>

                    <label>
                        Reported Quantity
                        <input
                            type="number"
                            min="0"
                            step="1"
                            value={ quantity }
                            onChange={ (e) => setQuantity(e.target.value) }
                            required
                        />
                    </label>

                    <button type="submit" className="sp-add">
                        <Plus size={ 17 } /> Add Supplier Product
                    </button>
                </form>

                <p className="sp-note">
                    New links start as UNKNOWN. Supplier verification does not
                    automatically verify individual product stock or fulfilment.
                </p>
            </section>

            <section className="sp-card">
                <h2><Package size={ 19 } /> Supplier Inventory</h2>

                { links.length === 0 ? (
                    <p>No supplier products linked yet.</p>
                ) : (
                    <div className="sp-table-wrap">
                        <table className="sp-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Supplier</th>
                                    <th>Selling Price</th>
                                    <th>Supplier Cost</th>
                                    <th>Reported</th>
                                    <th>Reserved</th>
                                    <th>Consumed</th>
                                    <th>Sellable</th>
                                    <th>Shortage</th>
                                    <th>Availability</th>
                                    <th>Last Checked</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                { links.map((item) => {
                                    const reported = Number(item.availableQuantity ?? 0);
                                    const reserved = Number(item.reservedQuantity ?? 0);
                                    const consumed = Number(item.consumedQuantity ?? 0);

                                    const sellable = Math.max(
                                        0,
                                        reported - reserved - consumed
                                    );

                                    const shortage = Math.max(
                                        0,
                                        reserved + consumed - reported
                                    );

                                    return (
                                        <tr key={ item.id }>
                                            <td>{ item.product?.name ?? "—" }</td>
                                            <td>{ item.supplier?.name ?? "—" }</td>
                                            <td>₹{ item.product?.price ?? "—" }</td>
                                            <td>₹{ item.supplierCost ?? "—" }</td>
                                            <td>{ reported }</td>
                                            <td>{ reserved }</td>
                                            <td>{ consumed }</td>
                                            <td><strong>{ sellable }</strong></td>
                                            <td>
                                                { shortage > 0 ? (
                                                    <strong className="sp-shortage">
                                                        { shortage }
                                                    </strong>
                                                ) : "0" }
                                            </td>
                                            <td>
                                                <span className={ `sp-status ${item.availabilityStatus?.toLowerCase()}` }>
                                                    { item.availabilityStatus }
                                                </span>
                                            </td>
                                            <td>
                                                { item.lastAvailabilityCheck
                                                    ? new Date(item.lastAvailabilityCheck).toLocaleString("en-IN")
                                                    : "Never checked" }
                                            </td>
                                            <td>
                                                <div className="sp-actions">
                                                    <button onClick={ () => updateAvailability(item, "AVAILABLE") }>
                                                        Available
                                                    </button>
                                                    <button onClick={ () => updateAvailability(item, "OUT_OF_STOCK") }>
                                                        Out of stock
                                                    </button>
                                                    <button onClick={ () => updateAvailability(item, "UNKNOWN") }>
                                                        Unknown
                                                    </button>
                                                    <button onClick={ () => updateAvailability(item, "DISCONTINUED") }>
                                                        Discontinued
                                                    </button>
                                                    <button onClick={ () => updateCost(item) }>
                                                        Edit cost
                                                    </button>
                                                    <button
                                                        className="sp-delete"
                                                        onClick={ () => deleteLink(item.id) }
                                                        title="Remove link"
                                                    >
                                                        <Trash2 size={ 16 } />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                }) }
                            </tbody>
                        </table>
                    </div>
                ) }
            </section>
        </div>
    );
}

export default SupplierProducts;
