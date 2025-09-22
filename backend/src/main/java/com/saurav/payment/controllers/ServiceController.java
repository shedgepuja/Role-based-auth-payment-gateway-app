package com.saurav.payment.controllers;

import com.saurav.payment.models.ServiceEntity;
import com.saurav.payment.services.ServiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ServiceController {
    
    private final ServiceService serviceService;
    
    @GetMapping(produces = "application/json")
    public ResponseEntity<Page<ServiceEntity>> getAllServices(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        try {
            Pageable pageable = PageRequest.of(page, size);
            
            if (search != null && !search.trim().isEmpty()) {
                return ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(serviceService.searchServices(search, pageable));
            }
            
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(serviceService.getAllServices(pageable));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    // Simple endpoint that returns List<ServiceEntity> directly
    @GetMapping(value = "/list", produces = "application/json")
    public ResponseEntity<List<ServiceEntity>> getAllServicesList() {
        try {
            List<ServiceEntity> services = serviceService.getAllServices();
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(services);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/active", produces = "application/json")
    public ResponseEntity<List<ServiceEntity>> getActiveServices() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(serviceService.getAllActiveServices());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/featured", produces = "application/json")
    public ResponseEntity<List<ServiceEntity>> getFeaturedServices() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(serviceService.getFeaturedServices());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/price-range", produces = "application/json")
    public ResponseEntity<List<ServiceEntity>> getServicesByPriceRange(
            @RequestParam Double minPrice,
            @RequestParam Double maxPrice) {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(serviceService.getServicesByPriceRange(minPrice, maxPrice));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<ServiceEntity> getServiceById(@PathVariable Long id) {
        try {
            return serviceService.getServiceById(id)
                .map(service -> ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(service))
                .orElse(ResponseEntity.notFound()
                    .header("Content-Type", "application/json")
                    .build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @PostMapping(consumes = "application/json", produces = "application/json")
    public ResponseEntity<ServiceEntity> createService(@RequestBody ServiceEntity service) {
        try {
            ServiceEntity createdService = serviceService.createService(service);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(createdService);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @PutMapping(value = "/{id}", consumes = "application/json", produces = "application/json")
    public ResponseEntity<ServiceEntity> updateService(@PathVariable Long id, @RequestBody ServiceEntity service) {
        try {
            ServiceEntity updatedService = serviceService.updateService(id, service);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(updatedService);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @DeleteMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        try {
            serviceService.deleteService(id);
            return ResponseEntity.noContent()
                .header("Content-Type", "application/json")
                .build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
}
