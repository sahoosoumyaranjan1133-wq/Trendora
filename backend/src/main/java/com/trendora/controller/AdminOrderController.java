
package com.trendora.controller;

import com.trendora.dto.OrderResponse;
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
        "http://127.0.0.1:5173",
        "https://trendora-4fj.pages.dev"
})
public class AdminOrderController {

    private final OrderService orderService;

    public AdminOrderController(OrderService service) {
        this.orderService = service;
    }

    @GetMapping
    public List<OrderResponse> getAllOrders() {
        return orderService.getAllOrderResponses();
    }

    @GetMapping("/{id}")
    public OrderResponse getOrder(@PathVariable Long id) {
        Order order = orderService.getOrderById(id);
        return new OrderResponse(order);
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
                id,
                courierName,
                trackingNumber);
    }
}
