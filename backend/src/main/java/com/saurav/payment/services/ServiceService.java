package com.saurav.payment.services;

import com.saurav.payment.models.ServiceEntity;
import com.saurav.payment.repositories.ServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class ServiceService {
    
    private final ServiceRepository serviceRepository;
    
    public List<ServiceEntity> getAllActiveServices() {
        return serviceRepository.findAllActiveServices();
    }
    
    public List<ServiceEntity> getFeaturedServices() {
        return serviceRepository.findByFeaturedTrueAndActiveTrueOrderBySortOrderAsc();
    }
    
    public Page<ServiceEntity> getAllServices(Pageable pageable) {
        return serviceRepository.findAll(pageable);
    }
    
    public Page<ServiceEntity> searchServices(String searchTerm, Pageable pageable) {
        return serviceRepository.searchServices(searchTerm, pageable);
    }
    
    public Optional<ServiceEntity> getServiceById(Long id) {
        return serviceRepository.findById(id);
    }
    
    public Optional<ServiceEntity> getServiceByName(String name) {
        return serviceRepository.findByName(name);
    }
    
    public List<ServiceEntity> getServicesByPriceRange(Double minPrice, Double maxPrice) {
        return serviceRepository.findServicesByPriceRange(minPrice, maxPrice);
    }
    
    public ServiceEntity createService(ServiceEntity service) {
        if (serviceRepository.existsByName(service.getName())) {
            throw new IllegalArgumentException("Service with this name already exists");
        }
        
        // Generate slug if not provided
        if (service.getSlug() == null || service.getSlug().trim().isEmpty()) {
            service.setSlug(generateSlug(service.getName()));
        }
        
        return serviceRepository.save(service);
    }
    
    public ServiceEntity updateService(Long id, ServiceEntity serviceDetails) {
        ServiceEntity service = serviceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service not found"));
        
        // Check if name is being changed and if it already exists
        if (!service.getName().equals(serviceDetails.getName()) && 
            serviceRepository.existsByName(serviceDetails.getName())) {
            throw new IllegalArgumentException("Service with this name already exists");
        }
        
        service.setName(serviceDetails.getName());
        service.setDescription(serviceDetails.getDescription());
        service.setShortDescription(serviceDetails.getShortDescription());
        service.setSlug(serviceDetails.getSlug());
        service.setPrice(serviceDetails.getPrice());
        service.setFeaturedImage(serviceDetails.getFeaturedImage());
        service.setActive(serviceDetails.getActive());
        service.setFeatured(serviceDetails.getFeatured());
        service.setSortOrder(serviceDetails.getSortOrder());
        service.setDurationMinutes(serviceDetails.getDurationMinutes());
        
        return serviceRepository.save(service);
    }
    
    public void deleteService(Long id) {
        ServiceEntity service = serviceRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Service not found"));
        
        serviceRepository.delete(service);
    }
    
    private String generateSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .trim();
    }

    // Methods for dashboard controllers
    public List<ServiceEntity> getAllServices() {
        return serviceRepository.findAll();
    }

    public ServiceEntity saveService(ServiceEntity service) {
        return serviceRepository.save(service);
    }

    public long countAll() {
        return serviceRepository.count();
    }
}
