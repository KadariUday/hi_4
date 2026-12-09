package com.foodmunch.shop.service;

import com.foodmunch.shop.domain.Product;
import com.foodmunch.shop.dto.ProductResponse;
import com.foodmunch.shop.exception.ResourceNotFoundException;
import com.foodmunch.shop.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductCatalog {
    private final ProductRepository products;

    public ProductCatalog(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return products.findAll().stream().map(ProductResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        Product product = products.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product " + id + " was not found."));
        return ProductResponse.from(product);
    }
}
