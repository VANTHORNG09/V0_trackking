package com.ecommerce.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {
    private Long id;
    private String customerEmail;
    private String customerName;
    private BigDecimal totalAmount;
    private String status;
    private String stripePaymentIntentId;
    private LocalDateTime createdAt;
    private List<OrderItemResponse> items;
    
    @Data
    public static class OrderItemResponse {
        private Long id;
        private Long productId;
        private String productName;
        private Integer quantity;
        private BigDecimal unitPrice;
    }
}
