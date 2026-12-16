
package com.trendora.service;

import com.trendora.model.Supplier;
import com.trendora.repository.SupplierRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SupplierService {

    private final SupplierRepository supplierRepository;

    public SupplierService(SupplierRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    public List<Supplier> getAllSuppliers() {
        return supplierRepository.findAll();
    }

    public Supplier getSupplierById(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier not found with ID: " + id));
    }

    public Supplier addSupplier(Supplier supplier) {
        if (supplier.getEmail() != null &&
                supplierRepository.existsByEmailIgnoreCase(supplier.getEmail())) {
            throw new RuntimeException("Supplier email already exists");
        }

        supplier.setId(null);
        supplier.setStatus(Supplier.SupplierStatus.PENDING);

        return supplierRepository.save(supplier);
    }

    public Supplier updateSupplier(Long id, Supplier updatedSupplier) {
        Supplier supplier = getSupplierById(id);

        supplier.setName(updatedSupplier.getName());
        supplier.setEmail(updatedSupplier.getEmail());
        supplier.setPhone(updatedSupplier.getPhone());
        supplier.setAddress(updatedSupplier.getAddress());
        supplier.setWebsite(updatedSupplier.getWebsite());
        supplier.setShippingFee(updatedSupplier.getShippingFee());
        supplier.setEstimatedDeliveryDays(
                updatedSupplier.getEstimatedDeliveryDays());
        supplier.setReturnPolicy(updatedSupplier.getReturnPolicy());
        supplier.setBlindShippingSupported(
                updatedSupplier.getBlindShippingSupported());

        return supplierRepository.save(supplier);
    }

    public Supplier updateSupplierStatus(
            Long id, Supplier.SupplierStatus status) {

        Supplier supplier = getSupplierById(id);
        supplier.setStatus(status);

        return supplierRepository.save(supplier);
    }

    public void deleteSupplier(Long id) {
        Supplier supplier = getSupplierById(id);
        supplierRepository.delete(supplier);
    }
}
