package com.ecommerce.controller;

import com.ecommerce.dto.CreateOrderRequest;
import com.ecommerce.dto.OrderResponse;
import com.ecommerce.service.OrderService;
import com.ecommerce.service.StripeService;
import com.stripe.model.PaymentIntent;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/orders")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class OrderController {
    
    private final OrderService orderService;
    private final StripeService stripeService;
    
    public OrderController(OrderService orderService, StripeService stripeService) {
        this.orderService = orderService;
        this.stripeService = stripeService;
    }
    
    @PostMapping
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody CreateOrderRequest request) {
        try {
            // Create order
            var order = orderService.createOrder(request);
            
            // Create Stripe payment intent
            Long amountInCents = order.getTotalAmount().multiply(BigDecimal.valueOf(100)).longValue();
            PaymentIntent paymentIntent = stripeService.createPaymentIntent(amountInCents, "usd", 
                    "Order #" + order.getId());
            
            // Update order with payment intent
            order.setStripePaymentIntentId(paymentIntent.getId());
            
            Map<String, Object> response = new HashMap<>();
            response.put("orderId", order.getId());
            response.put("clientSecret", paymentIntent.getClientSecret());
            response.put("totalAmount", order.getTotalAmount());
            
            log.info("Order created with payment intent: {}", paymentIntent.getId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error creating order", e);
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    
    @PostMapping("/{orderId}/confirm")
    public ResponseEntity<OrderResponse> confirmOrder(@PathVariable Long orderId, 
                                                     @RequestParam String paymentIntentId) {
        try {
            orderService.completeOrder(orderId, paymentIntentId);
            var order = orderService.getOrder(orderId);
            return ResponseEntity.ok(orderService.convertToResponse(order));
        } catch (Exception e) {
            log.error("Error confirming order", e);
            return ResponseEntity.badRequest().build();
        }
    }
    
    @GetMapping("/{orderId}")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable Long orderId) {
        try {
            var order = orderService.getOrder(orderId);
            return ResponseEntity.ok(orderService.convertToResponse(order));
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
}
