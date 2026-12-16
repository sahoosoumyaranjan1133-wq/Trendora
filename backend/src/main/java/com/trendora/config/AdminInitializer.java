package com.trendora.config;

import com.trendora.model.Admin;
import com.trendora.repository.AdminRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements ApplicationRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${trendora.admin.email:}")
    private String adminEmail;

    @Value("${trendora.admin.password:}")
    private String adminPassword;

    public AdminInitializer(
            AdminRepository adminRepository,
            PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            System.out.println("Admin bootstrap skipped: credentials not configured.");
            return;
        }

        if (adminRepository.count() > 0) {
            System.out.println("Admin already exists. Bootstrap skipped.");
            return;
        }

        Admin admin = new Admin();
        admin.setEmail(adminEmail.trim());
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");

        adminRepository.save(admin);

        System.out.println("Initial Trendora admin created successfully.");
    }
}
