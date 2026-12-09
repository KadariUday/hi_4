package com.foodmunch.shop.api;

import com.foodmunch.shop.dto.ProductResponse;
import com.foodmunch.shop.service.ProductCatalog;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Validated
@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductCatalog catalog;

    public ProductController(ProductCatalog catalog) {
        this.catalog = catalog;
    }

    @GetMapping
    public List<ProductResponse> findAll() {
        return catalog.findAll();
    }

    @GetMapping("/{id}")
    public ProductResponse findById(@PathVariable @Positive Long id) {
        return catalog.findById(id);
    }
}
