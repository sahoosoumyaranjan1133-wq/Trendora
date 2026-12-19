
package com.trendora.controller;

import com.trendora.model.SupplierProduct;
import com.trendora.service.SupplierProductService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/supplier-products")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://trendora-4fj.pages.dev"
})
public class AdminSupplierProductController {

    private final SupplierProductService service;

    public AdminSupplierProductController(
            SupplierProductService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<SupplierProduct>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupplierProduct> getById(
            @PathVariable Long id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/supplier/{supplierId}")
    public ResponseEntity<List<SupplierProduct>> getBySupplier(
            @PathVariable Long supplierId) {
        return ResponseEntity.ok(service.getBySupplier(supplierId));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<SupplierProduct>> getByProduct(
            @PathVariable Long productId) {
        return ResponseEntity.ok(service.getByProduct(productId));
    }

    @PostMapping
    public ResponseEntity<SupplierProduct> add(
            @RequestParam Long supplierId,
            @RequestParam Long productId,
            @Valid @RequestBody SupplierProduct supplierProduct) {

        return ResponseEntity.ok(
                service.add(supplierId, productId, supplierProduct));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SupplierProduct> update(
            @PathVariable Long id,
            @Valid @RequestBody SupplierProduct supplierProduct) {

        return ResponseEntity.ok(
                service.update(id, supplierProduct));
    }

    @PatchMapping("/{id}/availability")
    public ResponseEntity<SupplierProduct> updateAvailability(
            @PathVariable Long id,
            @RequestParam SupplierProduct.AvailabilityStatus status,
            @RequestParam Integer quantity) {

        return ResponseEntity.ok(
                service.updateAvailability(id, status, quantity));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
