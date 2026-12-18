
package com.trendora.service;

import com.trendora.model.Product;
import com.trendora.model.Supplier;
import com.trendora.model.SupplierProduct;
import com.trendora.repository.ProductRepository;
import com.trendora.repository.SupplierProductRepository;
import com.trendora.repository.SupplierRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SupplierProductService {

    private final SupplierProductRepository supplierProductRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    public SupplierProductService(
            SupplierProductRepository supplierProductRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository) {
        this.supplierProductRepository = supplierProductRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
    }

    public List<SupplierProduct> getAll() {
        return supplierProductRepository.findAll();
    }

    public SupplierProduct getById(Long id) {
        return supplierProductRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier product not found"));
    }

    public List<SupplierProduct> getBySupplier(Long supplierId) {
        return supplierProductRepository.findBySupplierId(supplierId);
    }

    public List<SupplierProduct> getByProduct(Long productId) {
        return supplierProductRepository.findByProductId(productId);
    }

    @Transactional
    public SupplierProduct add(
            Long supplierId,
            Long productId,
            SupplierProduct supplierProduct) {

        if (supplierProductRepository
                .existsBySupplierIdAndProductId(supplierId, productId)) {
            throw new RuntimeException(
                    "This supplier is already linked to this product");
        }

        Supplier supplier = supplierRepository.findById(supplierId)
                .orElseThrow(() -> new RuntimeException("Supplier not found"));

        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        supplierProduct.setId(null);
        supplierProduct.setSupplier(supplier);
        supplierProduct.setProduct(product);
        supplierProduct.setAvailabilityStatus(
                SupplierProduct.AvailabilityStatus.UNKNOWN);
        supplierProduct.setLastAvailabilityCheck(null);

        return supplierProductRepository.save(supplierProduct);
    }

    @Transactional
    public SupplierProduct update(
            Long id,
            SupplierProduct updated) {

        SupplierProduct existing = supplierProductRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> new RuntimeException(
                        "Supplier product not found"));

        if (updated.getSupplierCost() == null
                || updated.getSupplierCost().signum() <= 0) {
            throw new IllegalArgumentException(
                    "Supplier cost must be greater than zero");
        }

        existing.setSupplierCost(updated.getSupplierCost());

        return supplierProductRepository.save(existing);
    }

    @Transactional
    public SupplierProduct updateAvailability(
            Long id,
            SupplierProduct.AvailabilityStatus status,
            Integer quantity) {

        SupplierProduct existing = supplierProductRepository
                .findByIdForUpdate(id)
                .orElseThrow(() -> new RuntimeException(
                        "Supplier product not found"));

        if (status == null) {
            throw new IllegalArgumentException(
                    "Availability status is required");
        }

        if (quantity == null || quantity < 0) {
            throw new IllegalArgumentException(
                    "Available quantity cannot be negative or null");
        }

        if (status == SupplierProduct.AvailabilityStatus.AVAILABLE
                && quantity <= 0) {
            throw new IllegalArgumentException(
                    "Available products must have quantity greater than zero");
        }

        if ((status == SupplierProduct.AvailabilityStatus.OUT_OF_STOCK
                || status == SupplierProduct.AvailabilityStatus.DISCONTINUED)
                && quantity != 0) {
            throw new IllegalArgumentException(
                    "Out-of-stock or discontinued products must have zero quantity");
        }

        // Keep existing reservations, but accept the supplier's actual stock report.
        existing.setConsumedQuantity(0);

        existing.setAvailabilityStatus(status);
        existing.setAvailableQuantity(quantity);
        existing.setLastAvailabilityCheck(LocalDateTime.now());

        return supplierProductRepository.save(existing);
    }

    public void delete(Long id) {
        supplierProductRepository.delete(getById(id));
    }
}
