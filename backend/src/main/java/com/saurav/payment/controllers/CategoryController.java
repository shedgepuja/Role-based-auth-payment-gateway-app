package com.saurav.payment.controllers;

import com.saurav.payment.models.Category;
import com.saurav.payment.services.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CategoryController {
    
    private final CategoryService categoryService;
    
    @GetMapping(produces = "application/json")
    public ResponseEntity<Page<Category>> getAllCategories(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String search) {
        
        try {
            Pageable pageable = PageRequest.of(page, size);
            
            if (search != null && !search.trim().isEmpty()) {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(categoryService.searchCategories(search, pageable));
            }
            
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(categoryService.getAllCategories(pageable));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    // Simple endpoint that returns List<Category> directly
    @GetMapping(value = "/list", produces = "application/json")
    public ResponseEntity<List<Category>> getAllCategoriesList() {
        try {
            List<Category> categories = categoryService.getAllCategories();
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/active", produces = "application/json")
    public ResponseEntity<List<Category>> getActiveCategories() {
        try {
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(categoryService.getAllActiveCategories());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @GetMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Category> getCategoryById(@PathVariable Long id) {
        try {
            return categoryService.getCategoryById(id)
                .map(category -> ResponseEntity.ok()
                    .header("Content-Type", "application/json")
                    .body(category))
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
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        try {
            Category createdCategory = categoryService.createCategory(category);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(createdCategory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @PutMapping(value = "/{id}", consumes = "application/json", produces = "application/json")
    public ResponseEntity<Category> updateCategory(@PathVariable Long id, @RequestBody Category category) {
        try {
            Category updatedCategory = categoryService.updateCategory(id, category);
            return ResponseEntity.ok()
                .header("Content-Type", "application/json")
                .body(updatedCategory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .header("Content-Type", "application/json")
                .build();
        }
    }
    
    @DeleteMapping(value = "/{id}", produces = "application/json")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        try {
            categoryService.deleteCategory(id);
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
