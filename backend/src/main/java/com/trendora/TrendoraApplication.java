
package com.trendora;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories(basePackages = "com.trendora.repository")
public class TrendoraApplication {

	private static final Logger log = LoggerFactory.getLogger(TrendoraApplication.class);

	public static void main(String[] args) {
		SpringApplication.run(TrendoraApplication.class, args);
	}

	@Bean
	ApplicationRunner databaseDiagnostics(DataSource dataSource) {
		return args -> {
			try (Connection connection = dataSource.getConnection()) {
				DatabaseMetaData metadata = connection.getMetaData();

				String jdbcUrl = metadata.getURL();
				String host = jdbcUrl.replaceFirst(
						"^jdbc:mysql://([^/?]+).*", "$1");

				log.info("DB DIAGNOSTIC - Host: {}", host);
				log.info("DB DIAGNOSTIC - Database: {}",
						connection.getCatalog());
				log.info("DB DIAGNOSTIC - Username: {}",
						metadata.getUserName());

				try (PreparedStatement statement = connection.prepareStatement(
						"SELECT COUNT(*) FROM supplier_products");
						ResultSet result = statement.executeQuery()) {

					if (result.next()) {
						log.info("DB DIAGNOSTIC - supplier_products rows: {}",
								result.getLong(1));
					}
				}
			} catch (Exception exception) {
				log.error("DB DIAGNOSTIC FAILED: {}",
						exception.getMessage());
			}
		};
	}
}
