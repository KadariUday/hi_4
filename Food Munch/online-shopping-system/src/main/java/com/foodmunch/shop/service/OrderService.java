package com.foodmunch.shop.service;

import com.foodmunch.shop.domain.AppUser;
import com.foodmunch.shop.domain.CustomerOrder;
import com.foodmunch.shop.domain.Product;
import com.foodmunch.shop.dto.CreateOrderRequest;
import com.foodmunch.shop.dto.OrderItemRequest;
import com.foodmunch.shop.dto.OrderResponse;
import com.foodmunch.shop.exception.InventoryConflictException;
import com.foodmunch.shop.exception.ResourceNotFoundException;
import com.foodmunch.shop.repository.AppUserRepository;
import com.foodmunch.shop.repository.OrderRepository;
import com.foodmunch.shop.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.Map;
import java.util.TreeMap;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final AppUserRepository users;
    private final ProductRepository products;
    private final OrderRepository orders;

    public OrderService(AppUserRepository users, ProductRepository products, OrderRepository orders) {
        this.users = users;
        this.products = products;
        this.orders = orders;
    }

    @Transactional
    public OrderResponse placeOrder(CreateOrderRequest request) {
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }
        quantities.forEach((productId, quantity) -> {
            if (quantity > 50) {
                throw new InventoryConflictException("A product quantity cannot exceed 50.");
            }
        });

        Map<Long, Product> lockedProducts = new TreeMap<>();
        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Product product = products.findByIdForUpdate(entry.getKey())
                    .orElseThrow(() -> new ResourceNotFoundException("Product " + entry.getKey() + " was not found."));
            if (product.getStock() < entry.getValue()) {
                throw new InventoryConflictException(
                        "Only " + product.getStock() + " of " + product.getName() + " are currently available.");
            }
            lockedProducts.put(entry.getKey(), product);
        }

        BigDecimal total = BigDecimal.ZERO;
        for (Map.Entry<Long, Product> entry : lockedProducts.entrySet()) {
            int quantity = quantities.get(entry.getKey());
            Product product = entry.getValue();
            product.removeStock(quantity);
            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(quantity)));
        }

        AppUser user = users.findByEmail(request.email().trim().toLowerCase(java.util.Locale.ROOT))
                .orElseGet(() -> users.save(new AppUser(request.customerName().trim(), request.email().trim())));
        CustomerOrder order = new CustomerOrder(user, request.shippingAddress().trim(), total);
        lockedProducts.forEach((productId, product) -> order.addItem(product, quantities.get(productId), product.getPrice()));
        CustomerOrder saved = orders.save(order);
        return OrderResponse.from(orders.findWithItemsById(saved.getId()).orElseThrow());
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(Long id) {
        CustomerOrder order = orders.findWithItemsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order " + id + " was not found."));
        return OrderResponse.from(order);
    }
}
