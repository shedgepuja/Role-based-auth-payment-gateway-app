package com.saurav.payment.services;

import com.saurav.payment.models.Post;
import com.saurav.payment.repositories.PostRepository;
import com.saurav.payment.repositories.CategoryRepository;
import com.saurav.payment.repositories.BlogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class PostService {
    
    private final PostRepository postRepository;
    private final CategoryRepository categoryRepository;
    private final BlogRepository blogRepository;
    
    public List<Post> getAllPublishedPosts() {
        return postRepository.findAllPublishedPosts();
    }
    
    public Page<Post> getAllPosts(Pageable pageable) {
        return postRepository.findAll(pageable);
    }
    
    public Page<Post> searchPosts(String searchTerm, Pageable pageable) {
        return postRepository.searchPosts(searchTerm, pageable);
    }
    
    public Optional<Post> getPostById(Long id) {
        return postRepository.findById(id);
    }
    
    public Optional<Post> getPostByTitle(String title) {
        return postRepository.findByTitle(title);
    }
    
    public List<Post> getPostsByCategory(Long categoryId) {
        return postRepository.findPublishedPostsByCategory(categoryId);
    }
    
    public List<Post> getPostsByBlog(Long blogId) {
        return postRepository.findPublishedPostsByBlog(blogId);
    }
    
    public Post createPost(Post post) {
        if (postRepository.existsByTitle(post.getTitle())) {
            throw new IllegalArgumentException("Post with this title already exists");
        }
        
        // Validate category if provided
        if (post.getCategory() != null && post.getCategory().getId() != null) {
            categoryRepository.findById(post.getCategory().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        }
        
        // Validate blog if provided
        if (post.getBlog() != null && post.getBlog().getId() != null) {
            blogRepository.findById(post.getBlog().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Blog not found"));
        }
        
        return postRepository.save(post);
    }
    
    public Post updatePost(Long id, Post postDetails) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));
        
        // Check if title is being changed and if it already exists
        if (!post.getTitle().equals(postDetails.getTitle()) && 
            postRepository.existsByTitle(postDetails.getTitle())) {
            throw new IllegalArgumentException("Post with this title already exists");
        }
        
        post.setTitle(postDetails.getTitle());
        post.setContent(postDetails.getContent());
        post.setFeaturedImage(postDetails.getFeaturedImage());
        post.setPublished(postDetails.getPublished());
        post.setCategory(postDetails.getCategory());
        post.setBlog(postDetails.getBlog());
        
        // Set published date if publishing for the first time
        if (postDetails.getPublished() && !post.getPublished()) {
            post.setPublishedAt(LocalDateTime.now());
        }
        
        return postRepository.save(post);
    }
    
    public void deletePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Post not found"));
        
        postRepository.delete(post);
    }

    // Methods for dashboard controllers
    public List<Post> getAllPosts() {
        return postRepository.findAll();
    }

    public Post savePost(Post post) {
        return postRepository.save(post);
    }

    public long countAll() {
        return postRepository.count();
    }
}
