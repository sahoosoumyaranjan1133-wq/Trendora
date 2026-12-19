
package com.trendora.repository;

import com.trendora.model.SupplierProduct;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface SupplierProductRepository
                extends JpaRepository<SupplierProduct, Long> {

        List<SupplierProduct> findBySupplierId(Long supplierId);

        List<SupplierProduct> findByProductId(Long productId);

        boolean existsBySupplierIdAndProductId(
                        Long supplierId,
                        Long productId);

        // Lock supplier stock rows using TiDB-compatible SQL.
        @Query(value = """
                        SELECT *
                        FROM supplier_products
                        WHERE product_id = :productId
                        FOR UPDATE
                        """, nativeQuery = true)
        List<SupplierProduct> findByProductIdForUpdate(
                        @Param("productId") Long productId);

        // Lock a single supplier stock row.
        @Query(value = """
                        SELECT *
                        FROM supplier_products
                        WHERE id = :id
                        FOR UPDATE
                        """, nativeQuery = true)
        Optional<SupplierProduct> findByIdForUpdate(
                        @Param("id") Long id);
}
