
package com.trendora.dto;

import com.trendora.model.Order;
import com.trendora.model.OrderItem;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderResponse {

    private Long id;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String shippingAddress;
    private BigDecimal totalAmount;
    private String status;
    private String paymentStatus;
    private String paymentMethod;
    private String trackingNumber;
    private String courierName;
    private LocalDateTime createdAt;
    private List<Item> items;

    public static class Item {

        private Long productId;
        private String productName;
        private String imageUrl;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;

        public Item(OrderItem item) {
            productId = item.getProduct().getId();
            productName = item.getProductName();
            imageUrl = item.getProduct().getImageUrl();
            quantity = item.getQuantity();
            unitPrice = item.getUnitPrice();
            lineTotal = item.getLineTotal();
        }

        public Long getProductId() {
            return productId;
        }

        public String getProductName() {
            return productName;
        }

        public String getImageUrl() {
            return imageUrl;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public BigDecimal getLineTotal() {
            return lineTotal;
        }
    }

    public OrderResponse(Order order) {

        id = order.getId();
        customerName = order.getCustomerName();
        customerEmail = order.getCustomerEmail();
        customerPhone = order.getCustomerPhone();
        shippingAddress = order.getShippingAddress();
        totalAmount = order.getTotalAmount();

        status = order.getStatus().name();
        paymentStatus = order.getPaymentStatus().name();
        paymentMethod = order.getPaymentMethod();

        trackingNumber = order.getTrackingNumber();
        courierName = order.getCourierName();
        createdAt = order.getCreatedAt();

        items = order.getItems()
                .stream()
                .map(Item::new)
                .toList();
    }

    public Long getId() {
        return id;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public String getShippingAddress() {
        return shippingAddress;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public String getTrackingNumber() {
        return trackingNumber;
    }

    public String getCourierName() {
        return courierName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public List<Item> getItems() {
        return items;
    }
}
