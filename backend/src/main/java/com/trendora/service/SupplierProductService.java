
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

        SupplierProduct existing = getById(id);

        existing.setSupplierCost(updated.getSupplierCost());
        existing.setAvailableQuantity(updated.getAvailableQuantity());

        return supplierProductRepository.save(existing);
    }

    @Transactional
    public SupplierProduct updateAvailability(
            Long id,
            SupplierProduct.AvailabilityStatus status,
            Integer quantity) {

        SupplierProduct existing = getById(id);

        existing.setAvailabilityStatus(status);
        existing.setAvailableQuantity(quantity);
        existing.setLastAvailabilityCheck(LocalDateTime.now());

        return supplierProductRepository.save(existing);
    }

    public void delete(Long id) {
        supplierProductRepository.delete(getById(id));
    }
}
