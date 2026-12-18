
package com.trendora.repository;

import com.trendora.model.SupplierProduct;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface SupplierProductRepository
                extends JpaRepository<SupplierProduct, Long> {

        List<SupplierProduct> findBySupplierId(Long supplierId);

        List<SupplierProduct> findByProductId(Long productId);

        boolean existsBySupplierIdAndProductId(
                        Long supplierId,
                        Long productId);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT sp FROM SupplierProduct sp WHERE sp.product.id = :productId")
        List<SupplierProduct> findByProductIdForUpdate(
                        @Param("productId") Long productId);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("SELECT sp FROM SupplierProduct sp WHERE sp.id = :id")
        java.util.Optional<SupplierProduct> findByIdForUpdate(
                        @Param("id") Long id);

}
