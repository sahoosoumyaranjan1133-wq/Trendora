import API_BASE_URL from "../api";

import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import "./Checkout.css";

const API = `${API_BASE_URL}/api/orders`;
const CART_KEY = "trendora_cart";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {
        return [];
    }
}

export default function Checkout() {
    const navigate = useNavigate();

    const [cart] = useState(getCart);

    const [form, setForm] = useState({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        shippingAddress: ""
    });

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [touched, setTouched] = useState({});

    const total = useMemo(
        () => cart.reduce(
            (sum, item) =>
                sum + Number(item.price) * item.quantity,
            0
        ),
        [cart]
    );

    // FIELD VALIDATION

    function validateField(name, value) {
        const checks = {
            customerName:
                value.trim().length >= 2,

            customerEmail:
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),

            customerPhone:
                /^[0-9+\-\s()]{7,20}$/.test(value) &&
                value.replace(/\D/g, "").length >= 7,

            shippingAddress:
                value.trim().length >= 10
        };

        return checks[name];
    }

    // FORM PROGRESS

    const completedFields = Object.keys(form).filter(
        name => validateField(name, form[name])
    ).length;

    const progress = (completedFields / 4) * 100;

    // FIELD ERROR MESSAGES

    function getFieldError(name) {
        const messages = {
            customerName: "Please enter your full name.",
            customerEmail: "Please enter a valid email address.",
            customerPhone: "Please enter a valid phone number.",
            shippingAddress: "Please enter an address of at least 10 characters."
        };

        return messages[name];
    }

    // UPDATE FORM

    function update(event) {
        const { name, value } = event.target;

        setForm(current => ({
            ...current,
            [name]: value
        }));
    }

    // FIELD BLUR

    function markTouched(name) {
        setTouched(current => ({
            ...current,
            [name]: true
        }));
    }

    // CHECK FORM

    function isFormValid() {
        return Object.keys(form).every(
            name => validateField(name, form[name])
        );
    }

    // PLACE ORDER

    async function submit(event) {
        event.preventDefault();
        setError("");

        setTouched({
            customerName: true,
            customerEmail: true,
            customerPhone: true,
            shippingAddress: true
        });

        if (!cart.length) {
            setError("Your cart is empty.");
            return;
        }

        if (!isFormValid()) {
            setError("Please correct the highlighted fields.");
            return;
        }

        setBusy(true);

        try {
            const response = await fetch(API, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    ...form,
                    items: cart.map(item => ({
                        productId: item.id,
                        quantity: item.quantity
                    }))
                })
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to place your order. Please try again."
                );
            }

            localStorage.removeItem(CART_KEY);

            navigate(`/order-confirmation/${data.id}`, {
                state: { order: data }
            });

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    // EMPTY CART

    if (!cart.length) {
        return (
            <main className="checkout-shell">

                <Link className="back-link" to="/cart">
                    <ArrowLeft size={ 16 } />
                    Back to bag
                </Link>

                <h1>Checkout</h1>

                <p>
                    Your bag is empty.{ " " }
                    <Link to="/">Continue shopping</Link>
                </p>

            </main>
        );
    }

    return (
        <main className="checkout-shell">

            <Link className="back-link" to="/cart">
                <ArrowLeft size={ 16 } />
                Back to bag
            </Link>

            <h1>Delivery details</h1>

            {/* PROGRESS INDICATOR */ }

            <div className="checkout-progress">

                <div className="checkout-progress-heading">
                    <span>Delivery details</span>

                    <strong>
                        { completedFields }/4 completed
                    </strong>
                </div>

                <div className="checkout-progress-track">
                    <div
                        className="checkout-progress-fill"
                        style={ {
                            width: `${progress}%`
                        } }
                    />
                </div>

                { completedFields === 4 && (
                    <small className="progress-success">
                        <CheckCircle2 size={ 15 } />
                        All delivery details completed.
                    </small>
                ) }

            </div>

            <div className="checkout-layout">

                {/* DELIVERY FORM */ }

                <form
                    className="checkout-form"
                    onSubmit={ submit }
                    noValidate
                >

                    <h2>Where should we deliver?</h2>

                    {/* FULL NAME */ }

                    <label>
                        Full name

                        <input
                            name="customerName"
                            value={ form.customerName }
                            onChange={ update }
                            onBlur={ () => markTouched("customerName") }
                            maxLength="120"
                            autoComplete="name"
                            required
                            className={
                                touched.customerName &&
                                    !validateField("customerName", form.customerName)
                                    ? "invalid-field"
                                    : ""
                            }
                        />

                        { touched.customerName &&
                            !validateField("customerName", form.customerName) && (
                                <small className="field-error">
                                    { getFieldError("customerName") }
                                </small>
                            ) }
                    </label>

                    {/* EMAIL */ }

                    <label>
                        Email address

                        <input
                            type="email"
                            name="customerEmail"
                            value={ form.customerEmail }
                            onChange={ update }
                            onBlur={ () => markTouched("customerEmail") }
                            maxLength="150"
                            autoComplete="email"
                            required
                            className={
                                touched.customerEmail &&
                                    !validateField("customerEmail", form.customerEmail)
                                    ? "invalid-field"
                                    : ""
                            }
                        />

                        { touched.customerEmail &&
                            !validateField("customerEmail", form.customerEmail) && (
                                <small className="field-error">
                                    { getFieldError("customerEmail") }
                                </small>
                            ) }
                    </label>

                    {/* PHONE */ }

                    <label>
                        Phone number

                        <input
                            type="tel"
                            name="customerPhone"
                            value={ form.customerPhone }
                            onChange={ update }
                            onBlur={ () => markTouched("customerPhone") }
                            minLength="7"
                            maxLength="20"
                            autoComplete="tel"
                            required
                            className={
                                touched.customerPhone &&
                                    !validateField("customerPhone", form.customerPhone)
                                    ? "invalid-field"
                                    : ""
                            }
                        />

                        { touched.customerPhone &&
                            !validateField("customerPhone", form.customerPhone) && (
                                <small className="field-error">
                                    { getFieldError("customerPhone") }
                                </small>
                            ) }
                    </label>

                    {/* DELIVERY ADDRESS */ }

                    <label>
                        Full delivery address

                        <textarea
                            name="shippingAddress"
                            value={ form.shippingAddress }
                            onChange={ update }
                            onBlur={ () => markTouched("shippingAddress") }
                            rows="4"
                            maxLength="1000"
                            autoComplete="street-address"
                            placeholder="House/Flat, street, area, city, state, PIN code"
                            required
                            className={
                                touched.shippingAddress &&
                                    !validateField("shippingAddress", form.shippingAddress)
                                    ? "invalid-field"
                                    : ""
                            }
                        />

                        { touched.shippingAddress &&
                            !validateField("shippingAddress", form.shippingAddress) && (
                                <small className="field-error">
                                    { getFieldError("shippingAddress") }
                                </small>
                            ) }
                    </label>

                    {/* PAYMENT METHOD */ }

                    <h2>Payment method</h2>

                    <div className="payment-choice">

                        <span className="cod-icon">₹</span>

                        <div>
                            <strong>Cash on Delivery</strong>
                            <small>Pay when your order arrives.</small>
                        </div>

                        <span className="selected-check">✓</span>

                    </div>

                    <p className="payment-note">
                        Online payments will be enabled after a payment
                        gateway is configured.
                    </p>

                    {/* SERVER ERROR */ }

                    { error && (
                        <div className="checkout-error" role="alert">
                            { error }
                        </div>
                    ) }

                    {/* SUBMIT */ }

                    <button
                        className="checkout-primary"
                        type="submit"
                        disabled={ busy }
                    >
                        { busy ? "Placing order..." : "Place COD order" }
                    </button>

                    <small className="secure-note">
                        <ShieldCheck size={ 15 } />
                        Your order details are submitted securely over this connection.
                    </small>

                </form>

                {/* ORDER SUMMARY */ }

                <aside className="cart-summary">

                    <h2>Order summary</h2>

                    { cart.map(item => (
                        <div key={ item.id }>
                            <span>
                                { item.name } × { item.quantity }
                            </span>

                            <strong>
                                ₹{ (
                                    Number(item.price) * item.quantity
                                ).toLocaleString("en-IN") }
                            </strong>
                        </div>
                    )) }

                    <div className="summary-total">
                        <span>Total</span>

                        <strong>
                            ₹{ total.toLocaleString("en-IN") }
                        </strong>
                    </div>

                    <small>
                        Supplier availability must be recently confirmed
                        before an order is accepted. Shipping fees are not
                        yet configured and are not included.
                    </small>

                </aside>

            </div>

        </main>
    );
}
