package com.saurav.payment.repositories;

import com.saurav.payment.models.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {
    
    Optional<Category> findByName(String name);
    
    List<Category> findByActiveTrueOrderBySortOrderAsc();
    
    Page<Category> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    @Query("SELECT c FROM Category c WHERE c.active = true ORDER BY c.sortOrder ASC")
    List<Category> findAllActiveCategories();
    
    boolean existsByName(String name);
    
    @Query("SELECT c FROM Category c WHERE c.name LIKE %:searchTerm% OR c.description LIKE %:searchTerm%")
    Page<Category> searchCategories(@Param("searchTerm") String searchTerm, Pageable pageable);
}
