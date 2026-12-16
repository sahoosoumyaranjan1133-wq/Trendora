package com.trendora;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.trendora.repository")
public class TrendoraApplication {

	public static void main(String[] args) {
		SpringApplication.run(TrendoraApplication.class, args);
	}
}
