package com.trendora.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import com.trendora.dto.LoginRequest;
import com.trendora.dto.LoginResponse;
import com.trendora.model.Admin;
import com.trendora.repository.AdminRepository;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final long TOKEN_EXPIRY_HOURS = 1;

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;

    public AuthService(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder,
            JwtEncoder jwtEncoder) {

        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
    }

    public LoginResponse login(LoginRequest request) {

        Admin admin = adminRepository
                .findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.password(),
                admin.getPasswordHash())) {

            throw new BadCredentialsException(
                    "Invalid email or password");
        }

        Instant now = Instant.now();
        Instant expiry = now.plus(
                TOKEN_EXPIRY_HOURS,
                ChronoUnit.HOURS);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("trendora")
                .subject(admin.getEmail())
                .issuedAt(now)
                .expiresAt(expiry)
                .claim("role", admin.getRole())
                .build();

        JwsHeader header = JwsHeader
                .with(MacAlgorithm.HS256)
                .build();

        String token = jwtEncoder
                .encode(JwtEncoderParameters.from(header, claims))
                .getTokenValue();

        return new LoginResponse(
                token,
                "Bearer",
                TOKEN_EXPIRY_HOURS * 3600,
                admin.getEmail(),
                admin.getRole());
    }
}
