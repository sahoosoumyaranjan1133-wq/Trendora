
package com.trendora.controller;

import com.trendora.dto.OrderResponse;
import com.trendora.model.Order;
import com.trendora.repository.OrderRepository;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customer/orders")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://trendora-4fj.pages.dev"
})
public class CustomerOrderController {

    private final OrderRepository orderRepository;

    public CustomerOrderController(OrderRepository orderRepository) {
        this.orderRepository = orderRepository;
    }

    @GetMapping
    public List<OrderResponse> getMyOrders(Authentication authentication) {

        String customerEmail = authentication.getName();

        List<Order> orders = orderRepository
                .findByCustomerEmailIgnoreCase(customerEmail);

        return orders.stream()
                .map(OrderResponse::new)
                .toList();
    }
}
