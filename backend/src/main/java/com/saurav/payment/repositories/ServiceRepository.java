package com.saurav.payment.repositories;

import com.saurav.payment.models.ServiceEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {
    
    Optional<ServiceEntity> findByName(String name);
    
    List<ServiceEntity> findByActiveTrueOrderBySortOrderAsc();
    
    Page<ServiceEntity> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    @Query("SELECT s FROM ServiceEntity s WHERE s.active = true ORDER BY s.sortOrder ASC")
    List<ServiceEntity> findAllActiveServices();
    
    boolean existsByName(String name);
    
    @Query("SELECT s FROM ServiceEntity s WHERE s.name LIKE %:searchTerm% OR s.description LIKE %:searchTerm% OR s.shortDescription LIKE %:searchTerm%")
    Page<ServiceEntity> searchServices(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    List<ServiceEntity> findByFeaturedTrueAndActiveTrueOrderBySortOrderAsc();
    
    @Query("SELECT s FROM ServiceEntity s WHERE s.price BETWEEN :minPrice AND :maxPrice AND s.active = true ORDER BY s.price ASC")
    List<ServiceEntity> findServicesByPriceRange(@Param("minPrice") Double minPrice, @Param("maxPrice") Double maxPrice);
}
