
package com.trendora.dto;

import com.trendora.model.Customer;
import java.time.LocalDateTime;

public record CustomerProfileResponse(
        Long id,
        String name,
        String email,
        String phone,
        LocalDateTime createdAt) {
    public CustomerProfileResponse(Customer customer) {
        this(
                customer.getId(),
                customer.getName(),
                customer.getEmail(),
                customer.getPhone(),
                customer.getCreatedAt());
    }
}
