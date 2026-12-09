package com.foodmunch.shop.dto;

import com.foodmunch.shop.domain.Product;
import java.math.BigDecimal;

public record ProductResponse(
        Long id,
        String name,
        String category,
        String description,
        BigDecimal price,
        String imageUrl,
        int stock) {
    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getCategory(),
                product.getDescription(),
                product.getPrice(),
                product.getImageUrl(),
                product.getStock());
    }
}
