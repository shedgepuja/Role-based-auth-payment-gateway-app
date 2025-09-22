package com.saurav.payment.controllers;

import com.saurav.payment.models.Blog;
import com.saurav.payment.services.BlogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/blogs")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BlogController {
    
    private final BlogService blogService;
    
    @GetMapping(produces = "application/json")
    public ResponseEntity<Page<Blog>> getAllBlogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        try {
            Pageable pageable = PageRequest.of(page, size);
            
            if (search != null && !search.trim().isEmpty()) {
                return ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(blogService.searchBlogs(search, pageable));
            }
            
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(blogService.getAllBlogs(pageable));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    // Simple endpoint that returns List<Blog> directly
    @GetMapping(value = "/list", produces = "application/json")
    public ResponseEntity<List<Blog>> getAllBlogsList() {
        try {
            List<Blog> blogs = blogService.getAllBlogs();
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(blogs);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/active", produces = "application/json")
    public ResponseEntity<List<Blog>> getActiveBlogs() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(blogService.getAllActiveBlogs());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/featured", produces = "application/json")
    public ResponseEntity<List<Blog>> getFeaturedBlogs() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(blogService.getFeaturedBlogs());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Blog> getBlogById(@PathVariable Long id) {
        try {
            return blogService.getBlogById(id)
                .map(blog -> ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(blog))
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
    public ResponseEntity<Blog> createBlog(@RequestBody Blog blog) {
        try {
            Blog createdBlog = blogService.createBlog(blog);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(createdBlog);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @PutMapping(value = "/{id}", consumes = "application/json", produces = "application/json")
    public ResponseEntity<Blog> updateBlog(@PathVariable Long id, @RequestBody Blog blog) {
        try {
            Blog updatedBlog = blogService.updateBlog(id, blog);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(updatedBlog);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @DeleteMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Void> deleteBlog(@PathVariable Long id) {
        try {
            blogService.deleteBlog(id);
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
