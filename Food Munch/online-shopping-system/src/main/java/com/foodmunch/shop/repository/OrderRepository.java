package com.foodmunch.shop.repository;

import com.foodmunch.shop.domain.CustomerOrder;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
    @EntityGraph(attributePaths = {"user", "items", "items.product"})
    Optional<CustomerOrder> findWithItemsById(Long id);
}
