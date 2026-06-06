package com.ecommerce.service;

import com.ecommerce.model.Order;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
public class TelegramService {
    
    @Value("${telegram.bot-token}")
    private String botToken;
    
    @Value("${telegram.admin-chat-id}")
    private String adminChatId;
    
    private final RestTemplate restTemplate;
    private static final String TELEGRAM_API_URL = "https://api.telegram.org/bot";
    
    public TelegramService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }
    
    public void sendOrderNotification(Order order) {
        try {
            String message = buildOrderMessage(order);
            sendMessage(message);
            log.info("Telegram notification sent for order: {}", order.getId());
        } catch (Exception e) {
            log.error("Failed to send Telegram notification", e);
        }
    }
    
    private void sendMessage(String message) {
        String url = TELEGRAM_API_URL + botToken + "/sendMessage";
        String payload = String.format("{\"chat_id\":\"%s\",\"text\":\"%s\",\"parse_mode\":\"HTML\"}", 
                                      adminChatId, escapeHtml(message));
        
        try {
            restTemplate.postForObject(url, createRequest(payload), String.class);
        } catch (Exception e) {
            log.error("Error sending Telegram message", e);
            throw new RuntimeException("Failed to send Telegram message", e);
        }
    }
    
    private String buildOrderMessage(Order order) {
        StringBuilder sb = new StringBuilder();
        sb.append("<b>New Order Received!</b>\n");
        sb.append("━━━━━━━━━━━━━━━━━\n");
        sb.append(String.format("<b>Order ID:</b> %d\n", order.getId()));
        sb.append(String.format("<b>Customer:</b> %s\n", order.getCustomerName()));
        sb.append(String.format("<b>Email:</b> %s\n", order.getCustomerEmail()));
        sb.append(String.format("<b>Total Amount:</b> $%.2f\n", order.getTotalAmount()));
        sb.append(String.format("<b>Status:</b> %s\n", order.getStatus()));
        
        if (order.getItems() != null && !order.getItems().isEmpty()) {
            sb.append("\n<b>Items:</b>\n");
            order.getItems().forEach(item -> 
                sb.append(String.format("  • %s (Qty: %d) - $%.2f\n", 
                    item.getProduct().getName(), 
                    item.getQuantity(), 
                    item.getUnitPrice()))
            );
        }
        
        return sb.toString();
    }
    
    private String escapeHtml(String text) {
        return text.replace("&", "&amp;")
                   .replace("<", "&lt;")
                   .replace(">", "&gt;")
                   .replace("\"", "&quot;")
                   .replace("'", "&#39;");
    }
    
    private Object createRequest(String payload) {
        return new Object() {
            @Override
            public String toString() {
                return payload;
            }
        };
    }
}
