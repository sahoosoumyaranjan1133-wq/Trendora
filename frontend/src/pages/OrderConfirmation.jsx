import API_BASE_URL from "../api";

import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
    CheckCircle2,
    Package
} from "lucide-react";
import "./OrderConfirmation.css";

const API = `${API_BASE_URL}/api/orders`;

export default function OrderConfirmation() {
    const { id } = useParams();
    const location = useLocation();

    const [order, setOrder] = useState(
        location.state?.order || null
    );

    const [error, setError] = useState("");

    useEffect(() => {
        if (order) return;

        const email = window.prompt(
            "Enter the email address used for this order to view its details:"
        );

        if (!email) {
            setError(
                "Order details were not loaded. You can return to the store."
            );
            return;
        }

        fetch(
            `${API}/${id}?email=${encodeURIComponent(email)}`
        )
            .then(async response => {
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Order not found"
                    );
                }

                setOrder(data);
            })
            .catch(err => setError(err.message));

    }, [id]);

    return (
        <main className="checkout-shell confirmation-page">

            <div className="confirmation-card">

                <CheckCircle2 size={ 54 } />

                <span className="confirmation-eyebrow">
                    THANK YOU FOR SHOPPING WITH TRENDORA
                </span>

                <h1>Order received!</h1>

                { error ? (

                    <p>{ error }</p>

                ) : order ? (

                    <>

                        <p>
                            Your Cash on Delivery order has been recorded.
                        </p>

                        <div className="confirmation-number">
                            Order #{ order.id }
                        </div>

                        <div className="confirmation-details">

                            <div>
                                <span>Order status</span>
                                <strong>
                                    { order.status?.replaceAll("_", " ") }
                                </strong>
                            </div>

                            <div>
                                <span>Payment</span>
                                <strong>
                                    Cash on Delivery · Unpaid
                                </strong>
                            </div>

                            <div>
                                <span>Total</span>
                                <strong>
                                    ₹{ Number(order.totalAmount).toLocaleString("en-IN") }
                                </strong>
                            </div>

                        </div>

                        <section className="confirmation-items">

                            <h2>Items</h2>

                            { order.items?.map((item, index) => (

                                <div
                                    key={ `${item.productId}-${index}` }
                                >
                                    <span>
                                        { item.productName } × { item.quantity }
                                    </span>

                                    <strong>
                                        ₹{ Number(item.lineTotal).toLocaleString("en-IN") }
                                    </strong>
                                </div>

                            )) }

                        </section>

                        <p className="confirmation-help">
                            <Package size={ 17 } />
                            Your order is pending admin review and supplier
                            fulfilment confirmation. This is not a supplier
                            acceptance or dispatch confirmation.
                        </p>

                    </>

                ) : (

                    <p>Loading your order details...</p>

                ) }

                <Link className="checkout-primary" to="/">
                    Continue shopping
                </Link>

            </div>

        </main>
    );
}
