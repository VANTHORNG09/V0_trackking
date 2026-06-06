package com.ecommerce.dto;

import lombok.Data;
import java.util.List;

@Data
public class CreateOrderRequest {
    private String customerEmail;
    private String customerName;
    private List<OrderItemDto> items;
    
    @Data
    public static class OrderItemDto {
        private Long productId;
        private Integer quantity;
    }
}
