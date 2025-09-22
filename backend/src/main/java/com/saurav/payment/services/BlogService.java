package com.saurav.payment.services;

import com.saurav.payment.models.Blog;
import com.saurav.payment.repositories.BlogRepository;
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
public class BlogService {
    
    private final BlogRepository blogRepository;
    
    public List<Blog> getAllActiveBlogs() {
        return blogRepository.findAllActiveBlogs();
    }
    
    public List<Blog> getFeaturedBlogs() {
        return blogRepository.findByFeaturedTrueAndActiveTrueOrderBySortOrderAsc();
    }
    
    public Page<Blog> getAllBlogs(Pageable pageable) {
        return blogRepository.findAll(pageable);
    }
    
    public Page<Blog> searchBlogs(String searchTerm, Pageable pageable) {
        return blogRepository.searchBlogs(searchTerm, pageable);
    }
    
    public Optional<Blog> getBlogById(Long id) {
        return blogRepository.findById(id);
    }
    
    public Optional<Blog> getBlogByTitle(String title) {
        return blogRepository.findByTitle(title);
    }
    
    public Blog createBlog(Blog blog) {
        if (blogRepository.existsByTitle(blog.getTitle())) {
            throw new IllegalArgumentException("Blog with this title already exists");
        }
        
        return blogRepository.save(blog);
    }
    
    public Blog updateBlog(Long id, Blog blogDetails) {
        Blog blog = blogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Blog not found"));
        
        // Check if title is being changed and if it already exists
        if (!blog.getTitle().equals(blogDetails.getTitle()) && 
            blogRepository.existsByTitle(blogDetails.getTitle())) {
            throw new IllegalArgumentException("Blog with this title already exists");
        }
        
        blog.setTitle(blogDetails.getTitle());
        blog.setDescription(blogDetails.getDescription());
        blog.setFeaturedImage(blogDetails.getFeaturedImage());
        blog.setActive(blogDetails.getActive());
        blog.setFeatured(blogDetails.getFeatured());
        blog.setSortOrder(blogDetails.getSortOrder());
        
        return blogRepository.save(blog);
    }
    
    public void deleteBlog(Long id) {
        Blog blog = blogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Blog not found"));
        
        blogRepository.delete(blog);
    }

    // Methods for dashboard controllers
    public List<Blog> getAllBlogs() {
        return blogRepository.findAll();
    }

    public Blog saveBlog(Blog blog) {
        return blogRepository.save(blog);
    }

    public long countAll() {
        return blogRepository.count();
    }
}
