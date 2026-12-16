
package com.trendora.repository;

import com.trendora.model.Order;
import com.trendora.model.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByStatus(OrderStatus status);

    List<Order> findAllByOrderByCreatedAtDesc();

    List<Order> findByCustomerEmailIgnoreCase(String customerEmail);
}
