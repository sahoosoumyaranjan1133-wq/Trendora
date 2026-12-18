
package com.trendora.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import com.trendora.dto.CustomerLoginRequest;
import com.trendora.dto.CustomerRegisterRequest;
import com.trendora.dto.LoginResponse;
import com.trendora.model.Customer;
import com.trendora.repository.CustomerRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerAuthService {

    private static final long TOKEN_EXPIRY_HOURS = 24;

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;

    public CustomerAuthService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder,
            JwtEncoder jwtEncoder) {
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
    }

    public LoginResponse register(CustomerRegisterRequest request) {

        String email = request.email().trim().toLowerCase();

        if (customerRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists");
        }

        Customer customer = new Customer();
        customer.setName(request.name().trim());
        customer.setEmail(email);
        customer.setPhone(request.phone().trim());
        customer.setPasswordHash(passwordEncoder.encode(request.password()));
        customer.setRole("CUSTOMER");

        customerRepository.save(customer);

        return createToken(customer);
    }

    public LoginResponse login(CustomerLoginRequest request) {

        String email = request.email().trim();

        Customer customer = customerRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.password(),
                customer.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email or password");
        }

        return createToken(customer);
    }

    private LoginResponse createToken(Customer customer) {

        Instant now = Instant.now();
        Instant expiry = now.plus(TOKEN_EXPIRY_HOURS, ChronoUnit.HOURS);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("trendora")
                .subject(customer.getEmail())
                .issuedAt(now)
                .expiresAt(expiry)
                .claim("role", "CUSTOMER")
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();

        String token = jwtEncoder.encode(
                JwtEncoderParameters.from(header, claims)).getTokenValue();

        return new LoginResponse(
                token,
                "Bearer",
                TOKEN_EXPIRY_HOURS * 3600,
                customer.getEmail(),
                "CUSTOMER");
    }
}
