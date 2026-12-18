import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import {
    Package,
    RefreshCw,
    IndianRupee,
    Clock,
    Truck,
    Search,
} from "lucide-react";
import "./Orders.css";

const API = `${API_BASE_URL}/api/admin/orders`;

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");

    const token = sessionStorage.getItem("trendora_admin_token");

    const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
    };

    async function loadOrders() {
        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(API, { headers });

            if (!response.ok) {
                throw new Error("Unable to load orders.");
            }

            setOrders(await response.json());
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadOrders();
    }, []);

    async function updateStatus(id, status) {
        try {
            const response = await fetch(
                `${API}/${id}/status?status=${status}`,
                { method: "PATCH", headers }
            );

            if (!response.ok) {
                throw new Error("Could not update order status.");
            }

            setMessage("Order status updated.");
            await loadOrders();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function updatePayment(id, status) {
        try {
            const response = await fetch(
                `${API}/${id}/payment?status=${status}`,
                { method: "PATCH", headers }
            );

            if (!response.ok) {
                throw new Error("Could not update payment status.");
            }

            setMessage("Payment status updated.");
            await loadOrders();
        } catch (error) {
            setMessage(error.message);
        }
    }

    async function updateTracking(id) {
        const courierName = window.prompt("Enter courier name:");
        if (!courierName) return;

        const trackingNumber = window.prompt("Enter tracking number:");
        if (!trackingNumber) return;

        try {
            const response = await fetch(
                `${API}/${id}/tracking?courierName=${encodeURIComponent(courierName)}&trackingNumber=${encodeURIComponent(trackingNumber)}`,
                { method: "PATCH", headers }
            );

            if (!response.ok) {
                throw new Error("Could not update tracking details.");
            }

            setMessage("Tracking details updated.");
            await loadOrders();
        } catch (error) {
            setMessage(error.message);
        }
    }

    const filteredOrders = orders.filter((order) =>
        `${order.id} ${order.customerName} ${order.customerEmail}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const totalRevenue = orders
        .filter((order) => order.paymentStatus === "PAID")
        .reduce((sum, order) => sum + Number(order.totalAmount || 0), 0);

    if (loading) {
        return <div className="orders-page">Loading orders...</div>;
    }

    return (
        <div className="orders-page">
            <header className="orders-header">
                <div>
                    <span className="orders-eyebrow">TRENDORA ADMIN</span>
                    <h1>Order Management</h1>
                    <p>Manage customer orders and supplier fulfilment.</p>
                </div>

                <button className="orders-refresh" onClick={ loadOrders }>
                    <RefreshCw size={ 16 } /> Refresh
                </button>
            </header>

            { message && <div className="orders-message">{ message }</div> }

            <section className="orders-stats">
                <div className="orders-stat">
                    <Package />
                    <span>Total Orders</span>
                    <strong>{ orders.length }</strong>
                </div>

                <div className="orders-stat">
                    <Clock />
                    <span>Pending Orders</span>
                    <strong>
                        { orders.filter((o) => o.status === "PENDING").length }
                    </strong>
                </div>

                <div className="orders-stat">
                    <Truck />
                    <span>Shipped Orders</span>
                    <strong>
                        { orders.filter((o) =>
                            ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(o.status)
                        ).length }
                    </strong>
                </div>

                <div className="orders-stat">
                    <IndianRupee />
                    <span>Paid Revenue</span>
                    <strong>₹{ totalRevenue.toFixed(2) }</strong>
                </div>
            </section>

            <section className="orders-card">
                <div className="orders-toolbar">
                    <h2>Customer Orders</h2>

                    <div className="orders-search">
                        <Search size={ 17 } />
                        <input
                            placeholder="Search order or customer..."
                            value={ search }
                            onChange={ (e) => setSearch(e.target.value) }
                        />
                    </div>
                </div>

                { filteredOrders.length === 0 ? (
                    <p className="orders-empty">
                        No orders found. Customer orders will appear here.
                    </p>
                ) : (
                    <div className="orders-table-wrap">
                        <table className="orders-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Payment</th>
                                    <th>Order Status</th>
                                    <th>Tracking</th>
                                </tr>
                            </thead>

                            <tbody>
                                { filteredOrders.map((order) => (
                                    <tr key={ order.id }>
                                        <td>#{ order.id }</td>

                                        <td>
                                            <strong>{ order.customerName }</strong>
                                            <small>{ order.customerEmail }</small>
                                            <small>{ order.customerPhone }</small>
                                        </td>

                                        <td>₹{ Number(order.totalAmount).toFixed(2) }</td>

                                        <td>
                                            <select
                                                value={ order.paymentStatus }
                                                onChange={ (e) =>
                                                    updatePayment(order.id, e.target.value)
                                                }
                                            >
                                                { [
                                                    "UNPAID",
                                                    "PENDING",
                                                    "PAID",
                                                    "FAILED",
                                                    "REFUNDED",
                                                    "PARTIALLY_REFUNDED",
                                                ].map((status) => (
                                                    <option key={ status } value={ status }>
                                                        { status }
                                                    </option>
                                                )) }
                                            </select>
                                        </td>

                                        <td>
                                            <select
                                                value={ order.status }
                                                onChange={ (e) =>
                                                    updateStatus(order.id, e.target.value)
                                                }
                                            >
                                                { [
                                                    "PENDING",
                                                    "CONFIRMED",
                                                    "SENT_TO_SUPPLIER",
                                                    "SUPPLIER_ACCEPTED",
                                                    "PROCESSING",
                                                    "SHIPPED",
                                                    "OUT_FOR_DELIVERY",
                                                    "DELIVERED",
                                                    "CANCELLED",
                                                    "RETURN_REQUESTED",
                                                    "RETURNED",
                                                ].map((status) => (
                                                    <option key={ status } value={ status }>
                                                        { status.replaceAll("_", " ") }
                                                    </option>
                                                )) }
                                            </select>
                                        </td>

                                        <td>
                                            <div className="orders-tracking">
                                                <small>{ order.courierName || "No courier" }</small>
                                                <small>{ order.trackingNumber || "No tracking" }</small>
                                                <button onClick={ () => updateTracking(order.id) }>
                                                    Update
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

export default Orders;
