import API_BASE_URL from "../api";
import "./MyOrders.css";
import { useEffect, useState } from "react";
import { Package, RefreshCw, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = `${API_BASE_URL}/api/customer/orders`;

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const navigate = useNavigate();
    const token = sessionStorage.getItem("trendora_customer_token");

    async function loadOrders() {
        if (!token) {
            navigate("/customer/login");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(API, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 401 || response.status === 403) {
                sessionStorage.removeItem("trendora_customer_token");
                navigate("/customer/login");
                return;
            }

            if (!response.ok) {
                throw new Error("Unable to load your orders.");
            }

            setOrders(await response.json());
            setMessage("");
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadOrders();
    }, []);

    if (loading) {
        return <div className="my-orders"><p>Loading your orders...</p></div>;
    }

    return (
        <main className="my-orders">
            <header className="my-orders-header">
                <div>
                    <h1>My Orders</h1>
                    <p>View your purchases and delivery updates.</p>
                </div>

                <button onClick={ loadOrders }>
                    <RefreshCw size={ 16 } /> Refresh
                </button>
            </header>

            { message && <p>{ message }</p> }

            { orders.length === 0 ? (
                <section className="my-orders-empty">
                    <Package size={ 42 } />
                    <h2>No orders yet</h2>
                    <p>Your orders will appear here after checkout.</p>
                    <button onClick={ () => navigate("/") }>
                        Explore products
                    </button>
                </section>
            ) : (
                <section className="my-orders-list">
                    { orders.map((order) => (
                        <article className="my-order-card" key={ order.id }>
                            <div>
                                <h3>Order #{ order.id }</h3>
                                <p>
                                    { new Date(order.createdAt).toLocaleDateString("en-IN") }
                                </p>
                            </div>

                            <p>
                                Total: ₹{ Number(order.totalAmount || 0).toFixed(2) }
                            </p>

                            <p>Order status: <strong>{ order.status }</strong></p>

                            <p>Payment: { order.paymentStatus }</p>

                            <div className="my-order-tracking">
                                <Truck size={ 18 } />
                                <span>
                                    { order.trackingNumber
                                        ? `${order.courierName || "Courier"}: ${order.trackingNumber}`
                                        : "Tracking details not available yet" }
                                </span>
                            </div>
                        </article>
                    )) }
                </section>
            ) }
        </main>
    );
}

export default MyOrders;
