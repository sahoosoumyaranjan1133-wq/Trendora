
package com.trendora.controller;

import com.trendora.dto.CustomerProfileResponse;
import com.trendora.dto.UpdateCustomerProfileRequest;
import com.trendora.model.Customer;
import com.trendora.repository.CustomerRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/customer/profile")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://trendora-4fj.pages.dev"
})
public class CustomerProfileController {

    private final CustomerRepository customerRepository;

    public CustomerProfileController(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    @GetMapping
    public CustomerProfileResponse getProfile(Authentication authentication) {

        Customer customer = customerRepository
                .findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));

        return new CustomerProfileResponse(customer);
    }

    @PutMapping
    public CustomerProfileResponse updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateCustomerProfileRequest request) {

        Customer customer = customerRepository
                .findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Customer not found"));

        customer.setName(request.name().trim());
        customer.setPhone(request.phone().trim());

        Customer updatedCustomer = customerRepository.save(customer);

        return new CustomerProfileResponse(updatedCustomer);
    }
}
