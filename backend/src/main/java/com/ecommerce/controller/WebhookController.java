package com.ecommerce.controller;

import com.ecommerce.service.OrderService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/webhooks")
@CrossOrigin(origins = "*", allowedHeaders = "*")
public class WebhookController {
    
    @Value("${stripe.webhook-secret}")
    private String webhookSecret;
    
    private final OrderService orderService;
    
    public WebhookController(OrderService orderService) {
        this.orderService = orderService;
    }
    
    @PostMapping("/stripe")
    public ResponseEntity<Void> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {
        
        try {
            // Verify webhook signature
            Event event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
            
            switch (event.getType()) {
                case "payment_intent.succeeded":
                    handlePaymentIntentSucceeded(event);
                    break;
                case "payment_intent.payment_failed":
                    handlePaymentIntentFailed(event);
                    break;
                default:
                    log.debug("Unhandled event type: {}", event.getType());
            }
            
            return ResponseEntity.ok().build();
        } catch (SignatureVerificationException e) {
            log.error("Invalid Stripe signature", e);
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            log.error("Error processing Stripe webhook", e);
            return ResponseEntity.status(500).build();
        }
    }
    
    private void handlePaymentIntentSucceeded(Event event) {
        PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer()
                .getObject()
                .orElse(null);
        
        if (paymentIntent != null) {
            log.info("Payment intent succeeded: {}", paymentIntent.getId());
            // Additional logic can be added here if needed
        }
    }
    
    private void handlePaymentIntentFailed(Event event) {
        PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer()
                .getObject()
                .orElse(null);
        
        if (paymentIntent != null) {
            log.error("Payment intent failed: {}", paymentIntent.getId());
            // Update order status to failed
            // notify customer, etc.
        }
    }
}
