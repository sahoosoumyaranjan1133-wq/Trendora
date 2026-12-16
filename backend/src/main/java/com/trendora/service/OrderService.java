
package com.trendora.service;

import com.trendora.model.Order;
import com.trendora.model.OrderStatus;
import com.trendora.repository.OrderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;

    public OrderService(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
    }

    public List<Order> getOrdersByStatus(OrderStatus status) {
        return orderRepository.findByStatus(status);
    }

    @Transactional
    public Order updateOrderStatus(Long id, OrderStatus status) {
        Order order = getOrderById(id);
        order.setStatus(status);
        return orderRepository.save(order);
    }

    @Transactional
    public Order updatePaymentStatus(Long id,
            com.trendora.model.PaymentStatus status) {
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
