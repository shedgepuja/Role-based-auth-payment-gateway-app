package com.saurav.payment.repositories;

import com.saurav.payment.models.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    
    Optional<Post> findByTitle(String title);
    
    List<Post> findByPublishedTrueOrderByPublishedAtDesc();
    
    Page<Post> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    
    @Query("SELECT p FROM Post p WHERE p.published = true ORDER BY p.publishedAt DESC")
    List<Post> findAllPublishedPosts();
    
    boolean existsByTitle(String title);
    
    @Query("SELECT p FROM Post p WHERE p.title LIKE %:searchTerm% OR p.content LIKE %:searchTerm%")
    Page<Post> searchPosts(@Param("searchTerm") String searchTerm, Pageable pageable);
    
    List<Post> findByCategoryIdAndPublishedTrueOrderByPublishedAtDesc(Long categoryId);
    
    List<Post> findByBlogIdAndPublishedTrueOrderByPublishedAtDesc(Long blogId);
    
    @Query("SELECT p FROM Post p WHERE p.category.id = :categoryId AND p.published = true ORDER BY p.publishedAt DESC")
    List<Post> findPublishedPostsByCategory(@Param("categoryId") Long categoryId);
    
    @Query("SELECT p FROM Post p WHERE p.blog.id = :blogId AND p.published = true ORDER BY p.publishedAt DESC")
    List<Post> findPublishedPostsByBlog(@Param("blogId") Long blogId);
}
