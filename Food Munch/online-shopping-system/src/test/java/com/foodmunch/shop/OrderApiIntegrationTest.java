package com.foodmunch.shop;

import com.foodmunch.shop.domain.Product;
import com.foodmunch.shop.repository.ProductRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class OrderApiIntegrationTest {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private ProductRepository products;

    private Product product;

    @BeforeEach
    void setUp() {
        product = products.save(new Product(
                "Test notebook", "Stationery", "A test product.", new BigDecimal("12.50"), "https://example.test/notebook.jpg", 5));
    }

    @Test
    void listsProducts() throws Exception {
        mvc.perform(get("/api/products/{id}", product.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Test notebook")));
    }

    @Test
    void placesOrderAndDecreasesInventory() throws Exception {
        String request = """
                {
                  "customerName": "Taylor Customer",
                  "email": "taylor@example.com",
                  "shippingAddress": "10 Market Street",
                  "items": [{"productId": %d, "quantity": 2}]
                }
                """.formatted(product.getId());

        mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.customerName", is("Taylor Customer")))
                .andExpect(jsonPath("$.total", is(25.0)))
                .andExpect(jsonPath("$.items[0].quantity", is(2)));

        org.junit.jupiter.api.Assertions.assertEquals(3, products.findById(product.getId()).orElseThrow().getStock());
    }

    @Test
    void rejectsOrderWhenStockIsInsufficient() throws Exception {
        String request = """
                {
                  "customerName": "Taylor Customer",
                  "email": "taylor@example.com",
                  "shippingAddress": "10 Market Street",
                  "items": [{"productId": %d, "quantity": 6}]
                }
                """.formatted(product.getId());

        mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("Only 5")));

        org.junit.jupiter.api.Assertions.assertEquals(5, products.findById(product.getId()).orElseThrow().getStock());
    }

    @Test
    void rejectsInvalidCustomerEmail() throws Exception {
        String request = """
                {
                  "customerName": "Taylor Customer",
                  "email": "not-an-email",
                  "shippingAddress": "10 Market Street",
                  "items": [{"productId": %d, "quantity": 1}]
                }
                """.formatted(product.getId());

        mvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(request))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status", is(400)));
    }
}
