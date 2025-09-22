package com.saurav.payment.controllers;

import com.saurav.payment.models.Post;
import com.saurav.payment.services.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PostController {
    
    private final PostService postService;
    
    @GetMapping(produces = "application/json")
    public ResponseEntity<Page<Post>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        try {
        Pageable pageable = PageRequest.of(page, size);
        
        if (search != null && !search.trim().isEmpty()) {
                return ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(postService.searchPosts(search, pageable));
            }
            
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(postService.getAllPosts(pageable));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    // Simple endpoint that returns List<Post> directly
    @GetMapping(value = "/list", produces = "application/json")
    public ResponseEntity<List<Post>> getAllPostsList() {
        try {
            List<Post> posts = postService.getAllPosts();
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(posts);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/published", produces = "application/json")
    public ResponseEntity<List<Post>> getPublishedPosts() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(postService.getAllPublishedPosts());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/category/{categoryId}", produces = "application/json")
    public ResponseEntity<List<Post>> getPostsByCategory(@PathVariable Long categoryId) {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(postService.getPostsByCategory(categoryId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/blog/{blogId}", produces = "application/json")
    public ResponseEntity<List<Post>> getPostsByBlog(@PathVariable Long blogId) {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(postService.getPostsByBlog(blogId));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Post> getPostById(@PathVariable Long id) {
        try {
        return postService.getPostById(id)
                .map(post -> ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(post))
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
    public ResponseEntity<Post> createPost(@RequestBody Post post) {
        try {
            Post createdPost = postService.createPost(post);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(createdPost);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @PutMapping(value = "/{id}", consumes = "application/json", produces = "application/json")
    public ResponseEntity<Post> updatePost(@PathVariable Long id, @RequestBody Post post) {
        try {
            Post updatedPost = postService.updatePost(id, post);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(updatedPost);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @DeleteMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Void> deletePost(@PathVariable Long id) {
        try {
            postService.deletePost(id);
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
