const API_URL = "http://localhost:8080/api/products";

export async function getAllProducts() {
    const response = await fetch(API_URL);

    if (!response.ok) {
        throw new Error("Failed to load products");
    }

    return response.json();
}

export async function searchProducts(query) {
    const response = await fetch(
        `${API_URL}/search?name=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
        throw new Error("Product search failed");
    }

    return response.json();
}
