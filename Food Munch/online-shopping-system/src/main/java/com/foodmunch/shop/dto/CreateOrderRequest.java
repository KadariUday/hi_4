package com.foodmunch.shop.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CreateOrderRequest(
        @NotBlank @Size(max = 100) String customerName,
        @NotBlank @Email @Size(max = 254) String email,
        @NotBlank @Size(max = 500) String shippingAddress,
        @NotEmpty @Size(max = 50) List<@Valid OrderItemRequest> items) {
}
