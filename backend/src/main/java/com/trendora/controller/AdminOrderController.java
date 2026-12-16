
package com.trendora.controller;

import com.trendora.model.Order;
import com.trendora.model.OrderStatus;
import com.trendora.model.PaymentStatus;
import com.trendora.service.OrderService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173"
})
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<Order> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public Order getOrder(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    @PatchMapping("/{id}/status")
    public Order updateStatus(
            @PathVariable Long id,
            @RequestParam OrderStatus status) {
        return orderService.updateOrderStatus(id, status);
    }

    @PatchMapping("/{id}/payment")
    public Order updatePayment(
            @PathVariable Long id,
            @RequestParam PaymentStatus status) {
        return orderService.updatePaymentStatus(id, status);
    }

    @PatchMapping("/{id}/tracking")
    public Order updateTracking(
            @PathVariable Long id,
            @RequestParam String courierName,
            @RequestParam String trackingNumber) {
        return orderService.updateTracking(
                id, courierName, trackingNumber);
    }
}
