package com.saurav.payment.repositories;

import com.saurav.payment.models.Blog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlogRepository extends JpaRepository<Blog, Long> {
    
    Optional<Blog> findByTitle(String title);
    
    List<Blog> findByActiveTrueOrderBySortOrderAsc();
    
    Page<Blog> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    
    @Query("SELECT b FROM Blog b WHERE b.active = true ORDER BY b.sortOrder ASC")
    List<Blog> findAllActiveBlogs();
    
    boolean existsByTitle(String title);
    
    @Query("SELECT b FROM Blog b WHERE b.title LIKE %:searchTerm% OR b.description LIKE %:searchTerm%")
    Page<Blog> searchBlogs(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    List<Blog> findByFeaturedTrueAndActiveTrueOrderBySortOrderAsc();
}
