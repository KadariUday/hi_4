package com.foodmunch.shop.config;

import com.foodmunch.shop.domain.Product;
import com.foodmunch.shop.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SampleData {
    @Bean
    ApplicationRunner seedProducts(ProductRepository products) {
        return args -> {
            if (products.count() == 0) {
                products.saveAll(List.of(
                        new Product("Everyday Canvas Tote", "Accessories", "A sturdy, reusable carry-all for your daily essentials.", new BigDecimal("24.00"), "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85", 30),
                        new Product("Terra Ceramic Mug", "Home", "Hand-finished stoneware mug with a soft, earthy glaze.", new BigDecimal("18.50"), "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=85", 24),
                        new Product("Weekend Knit Throw", "Home", "A soft cotton-blend throw for slow mornings and cozy evenings.", new BigDecimal("68.00"), "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=85", 12),
                        new Product("Studio Water Bottle", "Accessories", "Double-wall stainless steel bottle that keeps drinks cold for hours.", new BigDecimal("32.00"), "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85", 40),
                        new Product("Daily Journal", "Stationery", "A cloth-bound notebook with 160 pages of smooth recycled paper.", new BigDecimal("16.00"), "https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=900&q=85", 35),
                        new Product("Scented Candle Set", "Home", "Three small-batch botanical candles for a calm, welcoming space.", new BigDecimal("42.00"), "https://images.unsplash.com/photo-1602874801007-bd458bb1b8b6?auto=format&fit=crop&w=900&q=85", 18),
                        new Product("Pocket Film Camera", "Electronics", "A simple reusable 35mm camera for the moments worth keeping.", new BigDecimal("54.00"), "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85", 9),
                        new Product("Garden Market Bag", "Accessories", "Lightweight, washable mesh bag for the market and everyday errands.", new BigDecimal("14.00"), "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85", 28)
                ));
            }
        };
    }
}
