
package com.trendora.service;

import com.trendora.dto.CreateOrderRequest;
import com.trendora.dto.OrderItemRequest;
import com.trendora.dto.OrderResponse;
import com.trendora.dto.PublicOrderResponse;
import com.trendora.model.*;
import com.trendora.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Comparator;
import java.util.Map;
import java.util.TreeMap;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final SupplierProductRepository supplierProductRepository;

    public OrderService(
            OrderRepository orders,
            ProductRepository products,
            SupplierProductRepository supplierProducts) {
        this.orderRepository = orders;
        this.productRepository = products;
        this.supplierProductRepository = supplierProducts;
    }

    @Transactional
    public OrderResponse createCodOrder(CreateOrderRequest request) {

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException("Your cart is empty");
        }

        // Aggregate duplicate products and process IDs in sorted order
        // to reduce the risk of database deadlocks.
        Map<Long, Integer> quantities = new TreeMap<>();

        for (OrderItemRequest requested : request.getItems()) {
            if (requested.getProductId() == null) {
                throw new IllegalArgumentException("Invalid product ID");
            }

            int quantity = requested.getQuantity();

            if (quantity < 1) {
                throw new IllegalArgumentException("Quantity must be at least 1");
            }

            Integer existingQuantity = quantities.get(requested.getProductId());
            quantities.put(requested.getProductId(),
                    existingQuantity == null
                            ? quantity
                            : existingQuantity.intValue() + quantity);
        }

        Order order = new Order();

        order.setCustomerName(request.getCustomerName().trim());
        order.setCustomerEmail(request.getCustomerEmail().trim().toLowerCase());
        order.setCustomerPhone(request.getCustomerPhone().trim());
        order.setShippingAddress(request.getShippingAddress().trim());

        order.setPaymentMethod("COD");
        order.setPaymentStatus(PaymentStatus.UNPAID);
        order.setStatus(OrderStatus.PENDING);

        BigDecimal total = BigDecimal.ZERO;

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {

            Long productId = entry.getKey();
            int quantity = entry.getValue();

            if (quantity > 20) {
                throw new IllegalArgumentException(
                        "Maximum quantity is 20 per product");
            }

            Product product = productRepository.findById(productId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Product " + productId + " was not found"));

            // Lock supplier stock rows before checking availability.
            List<SupplierProduct> links = supplierProductRepository.findByProductIdForUpdate(productId);

            SupplierProduct eligible = links.stream()
                    .filter(sp -> sp.getSupplier() != null
                            && sp.getSupplier().getStatus() == Supplier.SupplierStatus.VERIFIED
                            && sp.getAvailabilityStatus() == SupplierProduct.AvailabilityStatus.AVAILABLE
                            && sp.getAvailableQuantity() != null
                            && sp.getLastAvailabilityCheck() != null
                            && sp.getLastAvailabilityCheck().isAfter(
                                    LocalDateTime.now().minusHours(24)))
                    .filter(sp -> {
                        int reported = sp.getAvailableQuantity();
                        int reserved = sp.getReservedQuantity() == null
                                ? 0
                                : sp.getReservedQuantity();
                        int consumed = sp.getConsumedQuantity() == null
                                ? 0
                                : sp.getConsumedQuantity();

                        return reported - reserved - consumed >= quantity;
                    })
                    .min((first, second) -> Comparator.<BigDecimal>nullsLast(
                            Comparator.naturalOrder()).compare(
                                    first.getSupplierCost(),
                                    second.getSupplierCost()))
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Sorry, " + product.getName()
                                    + " does not have enough recently confirmed supplier stock."));

            // Reserve the supplier's units.
            int currentReserved = eligible.getReservedQuantity() == null
                    ? 0
                    : eligible.getReservedQuantity();

            eligible.setReservedQuantity(currentReserved + quantity);

            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setSupplierProduct(eligible);
            item.setProductName(product.getName());
            item.setUnitPrice(product.getPrice());
            item.setQuantity(quantity);

            BigDecimal lineTotal = product.getPrice()
                    .multiply(BigDecimal.valueOf(quantity));

            item.setLineTotal(lineTotal);
            item.setStockReservationStatus(
                    OrderItem.StockReservationStatus.ACTIVE);

            order.addItem(item);
            total = total.add(lineTotal);
        }

        order.setTotalAmount(total);

        return new OrderResponse(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public PublicOrderResponse getOrderResponse(Long id, String email) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (email == null
                || !order.getCustomerEmail().equalsIgnoreCase(email.trim())) {
            throw new IllegalArgumentException(
                    "Order not found for the supplied email");
        }

        return new PublicOrderResponse(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getAllOrderResponses() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(OrderResponse::new)
                .toList();
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
    }

    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    @Transactional
    public Order updateOrderStatus(Long id, OrderStatus newStatus) {

        if (newStatus == null) {
            throw new IllegalArgumentException("Order status is required");
        }

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        OrderStatus currentStatus = order.getStatus();

        if (!isAllowedTransition(currentStatus, newStatus)) {
            throw new IllegalArgumentException(
                    "Invalid order status transition: "
                            + currentStatus + " -> " + newStatus);
        }

        // Cancellation: release reserved stock.
        if (newStatus == OrderStatus.CANCELLED) {

            for (OrderItem item : order.getItems()) {

                if (item.getStockReservationStatus() != OrderItem.StockReservationStatus.ACTIVE) {
                    continue;
                }

                SupplierProduct supplierProduct = supplierProductRepository.findByIdForUpdate(
                        item.getSupplierProduct().getId())
                        .orElseThrow(() -> new IllegalStateException(
                                "Supplier product not found"));

                int reserved = supplierProduct.getReservedQuantity() == null
                        ? 0
                        : supplierProduct.getReservedQuantity();

                if (reserved < item.getQuantity()) {
                    throw new IllegalStateException(
                            "Reserved stock is insufficient to release this order");
                }

                supplierProduct.setReservedQuantity(
                        reserved - item.getQuantity());

                item.setStockReservationStatus(
                        OrderItem.StockReservationStatus.RELEASED);
            }
        }

        // Delivery: reserved stock becomes consumed stock.
        if (newStatus == OrderStatus.DELIVERED) {

            for (OrderItem item : order.getItems()) {

                if (item.getStockReservationStatus() != OrderItem.StockReservationStatus.ACTIVE) {
                    throw new IllegalStateException(
                            "Order item does not have an active stock reservation");
                }

                SupplierProduct supplierProduct = supplierProductRepository.findByIdForUpdate(
                        item.getSupplierProduct().getId())
                        .orElseThrow(() -> new IllegalStateException(
                                "Supplier product not found"));

                int reserved = supplierProduct.getReservedQuantity() == null
                        ? 0
                        : supplierProduct.getReservedQuantity();

                if (reserved < item.getQuantity()) {
                    throw new IllegalStateException(
                            "Reserved stock is insufficient for delivery");
                }

                int consumed = supplierProduct.getConsumedQuantity() == null
                        ? 0
                        : supplierProduct.getConsumedQuantity();

                supplierProduct.setReservedQuantity(
                        reserved - item.getQuantity());

                supplierProduct.setConsumedQuantity(
                        consumed + item.getQuantity());

                item.setStockReservationStatus(
                        OrderItem.StockReservationStatus.FULFILLED);
            }
        }

        order.setStatus(newStatus);

        return orderRepository.save(order);
    }

    private boolean isAllowedTransition(
            OrderStatus current,
            OrderStatus next) {

        return switch (current) {

            case PENDING ->
                next == OrderStatus.CONFIRMED
                        || next == OrderStatus.CANCELLED;

            case CONFIRMED ->
                next == OrderStatus.SENT_TO_SUPPLIER
                        || next == OrderStatus.CANCELLED;

            case SENT_TO_SUPPLIER ->
                next == OrderStatus.SUPPLIER_ACCEPTED;

            case SUPPLIER_ACCEPTED ->
                next == OrderStatus.PROCESSING;

            case PROCESSING ->
                next == OrderStatus.SHIPPED;

            case SHIPPED ->
                next == OrderStatus.OUT_FOR_DELIVERY;

            case OUT_FOR_DELIVERY ->
                next == OrderStatus.DELIVERED;

            case DELIVERED ->
                next == OrderStatus.RETURN_REQUESTED;

            case RETURN_REQUESTED ->
                next == OrderStatus.RETURNED;

            case CANCELLED, RETURNED -> false;
        };
    }

    @Transactional
    public Order updatePaymentStatus(Long id, PaymentStatus status) {
        Order order = getOrderById(id);
        order.setPaymentStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order updateTracking(Long id, String courierName,
            String trackingNumber) {
        Order order = getOrderById(id);
        order.setCourierName(courierName);
        order.setTrackingNumber(trackingNumber);
        return orderRepository.save(order);
    }
}
