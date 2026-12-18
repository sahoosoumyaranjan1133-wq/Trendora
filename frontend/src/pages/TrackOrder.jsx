import API_BASE_URL from "../api";

import { useState } from "react";
import {
    Search,
    Package,
    Truck,
    CheckCircle,
    Clock,
    MapPin,
    Calendar,
    CreditCard
} from "lucide-react";
import "./TrackOrder.css";

const API = `${API_BASE_URL}/api/orders`;

const stages = [
    "PENDING",
    "CONFIRMED",
    "SENT_TO_SUPPLIER",
    "SUPPLIER_ACCEPTED",
    "PROCESSING",
    "SHIPPED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
];

function TrackOrder() {
    const [orderId, setOrderId] = useState("");
    const [email, setEmail] = useState("");
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function trackOrder(event) {
        event.preventDefault();

        setLoading(true);
        setError("");
        setOrder(null);

        try {
            const response = await fetch(
                `${API}/${encodeURIComponent(orderId)}?email=${encodeURIComponent(email)}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to find this order.");
            }

            setOrder(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const currentStage = order
        ? stages.indexOf(order.status)
        : -1;

    const isCancelled = order?.status === "CANCELLED";
    const isReturned = order?.status === "RETURNED";

    const progress = currentStage >= 0
        ? ((currentStage + 1) / stages.length) * 100
        : 0;

    const money = amount =>
        `₹${Number(amount || 0).toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    return (
        <main className="track-page">
            <div className="track-container">

                <div className="track-heading">
                    <Package size={ 38 } />
                    <span>ORDER SUPPORT</span>
                    <h1>Track your order.</h1>
                    <p>Enter your order details to see the latest status.</p>
                </div>

                <form className="track-form" onSubmit={ trackOrder }>
                    <label>Order ID</label>
                    <input
                        type="number"
                        min="1"
                        value={ orderId }
                        onChange={ e => setOrderId(e.target.value) }
                        placeholder="Enter your order ID"
                        required
                    />

                    <label>Order email address</label>
                    <input
                        type="email"
                        value={ email }
                        onChange={ e => setEmail(e.target.value) }
                        placeholder="Enter your checkout email"
                        required
                    />

                    <button type="submit" disabled={ loading }>
                        <Search size={ 17 } />
                        { loading ? "Searching..." : "Track Order" }
                    </button>
                </form>

                { error && <div className="track-error">{ error }</div> }

                { order && (
                    <section className="track-result">

                        <div className="track-order-header">
                            <div>
                                <span className="track-label">ORDER DETAILS</span>
                                <h2>Order #{ order.id }</h2>
                            </div>

                            <span className="track-status-badge">
                                { order.status?.replaceAll("_", " ") }
                            </span>
                        </div>

                        <div className="track-summary-grid">
                            <div>
                                <Calendar size={ 18 } />
                                <span>Order date</span>
                                <strong>
                                    { order.createdAt
                                        ? new Date(order.createdAt).toLocaleDateString("en-IN")
                                        : "Not available" }
                                </strong>
                            </div>

                            <div>
                                <CreditCard size={ 18 } />
                                <span>Payment</span>
                                <strong>{ order.paymentStatus }</strong>
                            </div>

                            <div>
                                <Package size={ 18 } />
                                <span>Payment method</span>
                                <strong>{ order.paymentMethod || "Not available" }</strong>
                            </div>
                        </div>

                        { !isCancelled && !isReturned && (
                            <div className="track-journey">
                                <h3>Delivery progress</h3>

                                <div className="track-progress-bar">
                                    <div style={ { width: `${progress}%` } } />
                                </div>

                                <div className="track-progress">
                                    { stages.map((stage, index) => (
                                        <div
                                            key={ stage }
                                            className={
                                                index <= currentStage
                                                    ? "track-stage completed"
                                                    : "track-stage"
                                            }
                                        >
                                            <CheckCircle size={ 19 } />
                                            <span>{ stage.replaceAll("_", " ") }</span>
                                        </div>
                                    )) }
                                </div>
                            </div>
                        ) }

                        { isCancelled && (
                            <div className="track-error">
                                This order has been cancelled.
                            </div>
                        ) }

                        { isReturned && (
                            <div className="track-returned">
                                This order has been returned.
                            </div>
                        ) }

                        <div className="track-section">
                            <h3><Package size={ 19 } /> Ordered products</h3>

                            { order.items?.map(item => (
                                <div className="track-product" key={ item.productId }>
                                    <img
                                        src={
                                            item.imageUrl ||
                                            "https://placehold.co/100x100?text=Product"
                                        }
                                        alt={ item.productName }
                                    />

                                    <div className="track-product-info">
                                        <strong>{ item.productName }</strong>
                                        <span>Quantity: { item.quantity }</span>
                                        <span>Unit price: { money(item.unitPrice) }</span>
                                    </div>

                                    <strong>{ money(item.lineTotal) }</strong>
                                </div>
                            )) }

                            <div className="track-total">
                                <span>Order total</span>
                                <strong>{ money(order.totalAmount) }</strong>
                            </div>
                        </div>


                        <div className="track-shipping">
                            <h3><Truck size={ 19 } /> Shipping information</h3>
                            <p>Courier: { order.courierName || "Not assigned yet" }</p>
                            <p>Tracking number: { order.trackingNumber || "Not available yet" }</p>
                        </div>

                        <p className="track-note">
                            <Clock size={ 15 } />
                            Status reflects the latest update recorded by Trendora.
                        </p>

                    </section>
                ) }
            </div>
        </main>
    );
}

export default TrackOrder;
