package com.ecommerce.service;

import com.stripe.Stripe;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;

@Slf4j
@Service
public class StripeService {
    
    @Value("${stripe.api-key}")
    public void setApiKey(String apiKey) {
        Stripe.apiKey = apiKey;
    }
    
    public PaymentIntent createPaymentIntent(Long amountInCents, String currency, String description) {
        try {
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(amountInCents)
                    .setCurrency(currency)
                    .setDescription(description)
                    .build();
            
            PaymentIntent paymentIntent = PaymentIntent.create(params);
            log.info("Payment intent created: {}", paymentIntent.getId());
            return paymentIntent;
        } catch (Exception e) {
            log.error("Error creating payment intent", e);
            throw new RuntimeException("Failed to create payment intent", e);
        }
    }
    
    public PaymentIntent getPaymentIntent(String paymentIntentId) {
        try {
            return PaymentIntent.retrieve(paymentIntentId);
        } catch (Exception e) {
            log.error("Error retrieving payment intent: {}", paymentIntentId, e);
            throw new RuntimeException("Failed to retrieve payment intent", e);
        }
    }
}
