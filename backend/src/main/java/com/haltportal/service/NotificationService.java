package com.haltportal.service;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class NotificationService {
    
    private final Map<String, SseEmitter> emitters = new ConcurrentHashMap<>();
    
    public SseEmitter createEmitter(String connectionId) {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        
        emitter.onCompletion(() -> {
            System.out.println("SSE connection completed for: " + connectionId);
            emitters.remove(connectionId);
        });
        emitter.onTimeout(() -> {
            System.out.println("SSE connection timed out for: " + connectionId);
            emitters.remove(connectionId);
        });
        emitter.onError((e) -> {
            System.out.println("SSE connection error for: " + connectionId + " - " + e.getMessage());
            emitters.remove(connectionId);
        });
        
        emitters.put(connectionId, emitter);
        System.out.println("Created SSE emitter for: " + connectionId + ". Total active connections: " + emitters.size());
        
        try {
            // Send initial connection confirmation
            System.out.println("Sending connection confirmation to: " + connectionId);
            emitter.send(SseEmitter.event()
                    .name("connect")
                    .data("Connected to notifications (anonymous)"));
            
            // Also send a simple data-only event for testing
            emitter.send("data: Anonymous connection established\n\n");
            
            System.out.println("Successfully sent connection confirmation to: " + connectionId);
        } catch (IOException e) {
            System.out.println("Failed to send connection confirmation to: " + connectionId + " - " + e.getMessage());
            e.printStackTrace();
            emitter.completeWithError(e);
        }
        
        return emitter;
    }
    
    public void sendNotification(String username, String message) {
        SseEmitter emitter = emitters.get(username);
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event()
                        .name("notification")
                        .data(new NotificationMessage(message, LocalDateTime.now())));
            } catch (IOException e) {
                emitters.remove(username);
            }
        }
    }
    
    public void broadcastNotification(String message) {
        System.out.println("=== BROADCAST NOTIFICATION (ANONYMOUS) ===");
        System.out.println("Broadcasting to " + emitters.size() + " connected clients: " + message);
        System.out.println("Active connections: " + emitters.keySet());
        
        NotificationMessage notification = new NotificationMessage(message, LocalDateTime.now());
        
        emitters.entrySet().removeIf(entry -> {
            String connectionId = entry.getKey();
            SseEmitter emitter = entry.getValue();
            try {
                System.out.println("📤 Sending notification to connection: " + connectionId);
                System.out.println("   Event name: notification");
                System.out.println("   Message: " + notification.getMessage());
                System.out.println("   Timestamp: " + notification.getTimestamp());
                
                emitter.send(SseEmitter.event()
                        .name("notification")
                        .data(notification));
                        
                System.out.println("✅ Successfully sent to connection: " + connectionId);
                return false;
            } catch (IOException e) {
                System.out.println("❌ Failed to send to connection: " + connectionId + " - " + e.getMessage());
                return true;
            }
        });
        
        System.out.println("=== BROADCAST COMPLETE ===");
        System.out.println("Remaining active connections: " + emitters.size());
    }
    
    public static class NotificationMessage {
        private String message;
        private LocalDateTime timestamp;
        
        public NotificationMessage(String message, LocalDateTime timestamp) {
            this.message = message;
            this.timestamp = timestamp;
        }
        
        public String getMessage() {
            return message;
        }
        
        public void setMessage(String message) {
            this.message = message;
        }
        
        public LocalDateTime getTimestamp() {
            return timestamp;
        }
        
        public void setTimestamp(LocalDateTime timestamp) {
            this.timestamp = timestamp;
        }
    }
}