package com.foodmunch.shop.dto;

import com.foodmunch.shop.domain.CustomerOrder;
import com.foodmunch.shop.domain.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        Long id,
        String customerName,
        String email,
        String shippingAddress,
        BigDecimal total,
        OrderStatus status,
        Instant createdAt,
        List<OrderItemResponse> items) {
    public static OrderResponse from(CustomerOrder order) {
        return new OrderResponse(
                order.getId(),
                order.getUser().getName(),
                order.getUser().getEmail(),
                order.getShippingAddress(),
                order.getTotal(),
                order.getStatus(),
                order.getCreatedAt(),
                order.getItems().stream().map(OrderItemResponse::from).toList());
    }
}
