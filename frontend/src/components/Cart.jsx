
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Minus,
    Plus,
    ShoppingBag,
    Trash2
} from "lucide-react";
import "./Cart.css";

const CART_KEY = "trendora_cart";

function readCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    } catch {
        return [];
    }
}

export default function Cart() {
    const [items, setItems] = useState(readCart);
    const [toast, setToast] = useState("");
    const navigate = useNavigate();

    function showToast(message) {
        setToast(message);

        setTimeout(() => {
            setToast("");
        }, 2500);
    }

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
    }, [items]);

    const total = useMemo(
        () => items.reduce(
            (sum, item) => sum + Number(item.price) * item.quantity,
            0
        ),
        [items]
    );

    function change(id, delta) {
        setItems(old =>
            old.map(item => {
                if (item.id !== id) return item;

                const availableStock = Number(item.stock) || 0;
                const nextQuantity = item.quantity + delta;

                if (nextQuantity < 1) {
                    showToast("Minimum quantity is 1");
                    return item;
                }

                if (nextQuantity > Math.min(20, availableStock)) {
                    showToast(
                        availableStock === 0
                            ? "This product is out of stock"
                            : `Only ${availableStock} items are available`
                    );
                    return item;
                }

                showToast("Cart quantity updated");

                return {
                    ...item,
                    quantity: nextQuantity
                };
            })
        );
    }

    function remove(id) {
        const product = items.find(item => item.id === id);

        setItems(old => old.filter(item => item.id !== id));

        if (product) {
            showToast(`${product.name} removed from your bag`);
        }
    }

    return (
        <main className="checkout-shell cart-page">
            { toast && (
                <div className="trendora-toast" role="status">
                    ✨ { toast }
                </div>
            ) }


            <Link className="back-link" to="/">
                <ArrowLeft size={ 16 } />
                Continue shopping
            </Link>

            <h1>Your shopping bag</h1>

            { items.length === 0 ? (

                <section className="empty-cart">
                    <ShoppingBag size={ 42 } />
                    <h2>Your bag is empty</h2>
                    <p>Discover something you will love.</p>

                    <Link className="checkout-primary" to="/">
                        Explore products
                    </Link>
                </section>

            ) : (

                <div className="cart-layout">

                    <section className="cart-items">

                        { items.map(item => (

                            <article className="cart-item" key={ item.id }>

                                <img
                                    src={
                                        item.imageUrl ||
                                        "https://placehold.co/160x160?text=Trendora"
                                    }
                                    alt={ item.name }
                                />

                                <div className="cart-item-info">

                                    <small>{ item.category }</small>

                                    <h3>{ item.name }</h3>

                                    <strong>
                                        ₹{ Number(item.price).toLocaleString("en-IN") }
                                    </strong>

                                    <div className="quantity-control">

                                        <button
                                            onClick={ () => change(item.id, -1) }
                                            aria-label="Decrease quantity"
                                        >
                                            <Minus size={ 15 } />
                                        </button>

                                        <span>{ item.quantity }</span>

                                        <button
                                            onClick={ () => change(item.id, 1) }
                                            disabled={ item.quantity >= Math.min(20, Number(item.stock) || 0) }
                                            aria-label="Increase quantity"
                                        >
                                            <Plus size={ 15 } />
                                        </button>

                                    </div>

                                </div>

                                <button
                                    className="remove-item"
                                    onClick={ () => remove(item.id) }
                                    aria-label="Remove item"
                                >
                                    <Trash2 size={ 18 } />
                                </button>

                            </article>

                        )) }

                    </section>

                    <aside className="cart-summary">

                        <h2>Order summary</h2>

                        <div>
                            <span>Subtotal</span>
                            <strong>
                                ₹{ total.toLocaleString("en-IN") }
                            </strong>
                        </div>

                        <div>
                            <span>Shipping</span>
                            <span>Calculated after supplier confirmation</span>
                        </div>

                        <div className="summary-total">
                            <span>Total</span>
                            <strong>
                                ₹{ total.toLocaleString("en-IN") }
                            </strong>
                        </div>

                        <button
                            className="checkout-primary"
                            onClick={ () => navigate("/checkout") }
                        >
                            Proceed to checkout
                        </button>

                        <small>
                            Cash on Delivery available. Supplier availability
                            is checked when you place the order.
                        </small>

                    </aside>

                </div>

            ) }

        </main>
    );
}
