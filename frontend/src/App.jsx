import SupplierProducts from "./pages/SupplierProducts";
import Orders from "./pages/Orders";
import Suppliers from "./pages/Suppliers";
import AdminLogin from "./pages/AdminLogin";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminDashboard from "./pages/AdminDashboard";
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Truck,
  ShieldCheck,
  Headphones,
  Heart,
} from "lucide-react";
import "./index.css";



const categories = ["All", "Fashion", "Accessories", "Lifestyle", "Home"];

function Storefront() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("http://localhost:8080/api/products");

        if (!response.ok) {
          throw new Error("Unable to load products");
        }

        const data = await response.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cart, setCart] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [favorites, setFavorites] = useState([]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function addToCart(product) {
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id);

      if (existing) {
        return currentCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...currentCart, { ...product, quantity: 1 }];
    });
  }

  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <div className="app">
      <div className="announcement">
        <Sparkles size={ 14 } />
        Discover something new. Your next favourite is here.
      </div>

      <header className="navbar">
        <button
          className="icon-button mobile-menu"
          onClick={ () => setMenuOpen(!menuOpen) }
          aria-label="Toggle menu"
        >
          { menuOpen ? <X /> : <Menu /> }
        </button>

        <a className="logo" href="#home">
          trendora<span>.</span>
        </a>

        <nav className={ menuOpen ? "nav-links open" : "nav-links" }>
          <a href="#home" onClick={ () => setMenuOpen(false) }>Home</a>
          <a href="#shop" onClick={ () => setMenuOpen(false) }>Shop</a>
          <a href="#categories" onClick={ () => setMenuOpen(false) }>Categories</a>
          <a href="#about" onClick={ () => setMenuOpen(false) }>Our story</a>
        </nav>

        <div className="nav-actions">
          <label className="search-box">
            <Search size={ 17 } />
            <input
              value={ search }
              onChange={ (e) => {
                setSearch(e.target.value);
                document.getElementById("shop")?.scrollIntoView({
                  behavior: "smooth",
                });
              } }
              placeholder="Search products"
              aria-label="Search products"
            />
          </label>

          <button
            className="cart-button"
            onClick={ () =>
              alert(
                cart.length
                  ? cart.map((item) => `${item.name} × ${item.quantity}`).join("\n")
                  : "Your shopping bag is empty."
              )
            }
            aria-label={ `Shopping bag with ${cartCount} items` }
          >
            <ShoppingBag size={ 21 } />
            <span>Bag</span>
            <b>{ cartCount }</b>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              THE NEW WAY TO DISCOVER
            </span>

            <h1>
              Find your
              <br />
              <em>next favourite.</em>
            </h1>

            <p>
              Discover handpicked finds, everyday essentials and trending
              products — all in one place.
            </p>

            <div className="hero-buttons">
              <a href="#shop" className="primary-button">
                Explore collection <ArrowUpRight size={ 18 } />
              </a>
              <a href="#categories" className="text-button">
                Browse categories <ArrowRight size={ 17 } />
              </a>
            </div>

            <div className="hero-note">
              <div className="avatar-stack">
                <span>✦</span><span>✧</span><span>✳</span>
              </div>
              <div>
                <strong>Fresh finds, always.</strong>
                <small>Curated for everyday living</small>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200"
              alt="Curated fashion collection"
            />
            <div className="hero-image-label">
              <span>THE EDIT / 001</span>
              <strong>Everyday, elevated.</strong>
            </div>
            <div className="floating-sticker">
              <Sparkles size={ 20 } />
              <span>DISCOVER<br />YOUR STYLE</span>
            </div>
          </div>
        </section>

        <section className="benefits">
          <div>
            <Truck />
            <span><strong>Carefully selected</strong><small>Products worth discovering</small></span>
          </div>
          <div>
            <ShieldCheck />
            <span><strong>Shopping made simple</strong><small>A clear and easy experience</small></span>
          </div>
          <div>
            <Headphones />
            <span><strong>Here to help</strong><small>Support when you need it</small></span>
          </div>
        </section>

        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE YOUR INTERESTS</span>
              <h2>Shop by <em>category.</em></h2>
            </div>
            <a href="#shop" className="text-button">
              View all <ArrowUpRight size={ 17 } />
            </a>
          </div>

          <div className="category-grid">
            <button onClick={ () => { setCategory("Fashion"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); } } className="category-card fashion">
              <span>01 / STYLE</span><strong>Fashion</strong><ArrowUpRight />
            </button>
            <button onClick={ () => { setCategory("Accessories"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); } } className="category-card accessories">
              <span>02 / DETAILS</span><strong>Accessories</strong><ArrowUpRight />
            </button>
            <button onClick={ () => { setCategory("Lifestyle"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); } } className="category-card lifestyle">
              <span>03 / EVERYDAY</span><strong>Lifestyle</strong><ArrowUpRight />
            </button>
            <button onClick={ () => { setCategory("Home"); document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }); } } className="category-card home">
              <span>04 / YOUR SPACE</span><strong>Home</strong><ArrowUpRight />
            </button>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE TRENDORA SELECTION</span>
              <h2>Trending <em>right now.</em></h2>
              <p className="section-description">
                A little inspiration for your next great find.
              </p>
            </div>
            <span className="product-count">
              { filteredProducts.length } PRODUCTS
            </span>
          </div>

          <div className="filter-row">
            <div className="filter-list">
              { categories.map((item) => (
                <button
                  key={ item }
                  className={ category === item ? "filter active" : "filter" }
                  onClick={ () => setCategory(item) }
                >
                  { item }
                </button>
              )) }
            </div>
            <label className="mobile-search">
              <Search size={ 16 } />
              <input
                placeholder="Search products"
                value={ search }
                onChange={ (e) => setSearch(e.target.value) }
              />
            </label>
          </div>
          { loading && <p>Loading products...</p> }

          { error && <p>Unable to load products: { error }</p> }

          <div className="product-grid">
            { filteredProducts.map((product) => (
              <article className="product-card" key={ product.id }>
                <div className="product-image">
                  <img
                    src={ product.imageUrl || "https://placehold.co/600x600?text=Trendora" }
                    alt={ product.name }
                  />
                  <span className="product-tag">TRENDING</span>
                  <button
                    className={ favorites.includes(product.id) ? "favorite active" : "favorite" }
                    onClick={ () => toggleFavorite(product.id) }
                    aria-label="Add to favourites"
                  >
                    <Heart size={ 18 } fill={ favorites.includes(product.id) ? "currentColor" : "none" } />
                  </button>
                  <button
                    className="quick-add"
                    onClick={ () => addToCart(product) }
                  >
                    Add to bag <ArrowUpRight size={ 16 } />
                  </button>
                </div>
                <div className="product-info">
                  <span>{ product.category }</span>
                  <h3>{ product.name }</h3>
                  <div className="price-row">
                    <strong>₹{ Number(product.price).toLocaleString("en-IN") }</strong>
                  </div>
                </div>
              </article>
            )) }
          </div>

          { filteredProducts.length === 0 && (
            <div className="empty-state">
              <Search size={ 30 } />
              <h3>No products found</h3>
              <p>Try another search or category.</p>
              <button onClick={ () => { setSearch(""); setCategory("All"); } }>
                Clear filters
              </button>
            </div>
          ) }
        </section>

        <section className="story-section" id="about">
          <div className="story-image">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
              alt="A thoughtfully curated retail space"
            />
          </div>
          <div className="story-content">
            <span className="eyebrow">A FRESH WAY TO SHOP</span>
            <h2>Good finds.<br /><em>Good feeling.</em></h2>
            <p>
              Trendora is built around the joy of discovering something
              you love. We're creating a simple destination for products
              that bring a little more inspiration to everyday life.
            </p>
            <a href="#shop" className="primary-button">
              Discover Trendora <ArrowUpRight size={ 18 } />
            </a>
          </div>
        </section>

        <section className="newsletter">
          <span className="eyebrow">A NOTE FROM TRENDORA</span>
          <h2>Stay in the <em>loop.</em></h2>
          <p>Fresh finds and new discoveries, coming your way.</p>
          <form onSubmit={ (e) => { e.preventDefault(); alert("Newsletter signup will be connected in a future update."); } }>
            <input type="email" placeholder="Your email address" required />
            <button type="submit">Join us <ArrowUpRight size={ 17 } /></button>
          </form>
          <small>No spam. Just the good stuff.</small>
        </section>
      </main>

      <footer className="footer">
        <a className="logo footer-logo" href="#home">trendora<span>.</span></a>
        <p>Discover. Desire. Delivered.</p>
        <div className="footer-bottom">
          <span>© 2026 Trendora. All rights reserved.</span>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
function ProtectedAdminRoute({ children }) {
  const token = sessionStorage.getItem("trendora_admin_token");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={ <Storefront /> } />

        <Route path="/admin/login" element={ <AdminLogin /> } />

        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/admin/suppliers"
          element={
            <ProtectedAdminRoute>
              <Suppliers />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/admin/supplier-products"
          element={
            <ProtectedAdminRoute>
              <SupplierProducts />
            </ProtectedAdminRoute>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <ProtectedAdminRoute>
              <Orders />
            </ProtectedAdminRoute>
          }
        />


      </Routes>
    </BrowserRouter>
  );
}


export default App;
