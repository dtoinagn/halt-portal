package com.haltportal.controller;

import com.haltportal.security.JwtTokenProvider;
import com.haltportal.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private JwtTokenProvider tokenProvider;
    
    @GetMapping(value = "/stream", produces = "text/event-stream")
    public SseEmitter streamNotifications(HttpServletResponse response, HttpServletRequest request) {
        // Set SSE headers
        response.setHeader("Cache-Control", "no-cache");
        response.setHeader("Connection", "keep-alive");
        response.setHeader("Access-Control-Allow-Origin", "*");
        response.setHeader("Access-Control-Allow-Headers", "Cache-Control");
        response.setContentType("text/event-stream; charset=UTF-8");
        
        System.out.println("=== ANONYMOUS SSE CONNECTION REQUEST ===");
        System.out.println("Request URL: " + request.getRequestURL().toString());
        System.out.println("Remote Address: " + request.getRemoteAddr());
        System.out.println("User-Agent: " + request.getHeader("User-Agent"));
        System.out.println("Accept: " + request.getHeader("Accept"));
        
        // Generate anonymous user identifier based on connection details
        String anonymousId = "anonymous_" + request.getRemoteAddr() + "_" + System.currentTimeMillis();
        System.out.println("Assigning anonymous ID: " + anonymousId);
        
        return notificationService.createEmitter(anonymousId);
    }
    
    @PostMapping("/broadcast")
    public ResponseEntity<?> broadcastNotification(@RequestBody BroadcastRequest request) {
        notificationService.broadcastNotification(request.getMessage());
        return ResponseEntity.ok().body(new BroadcastResponse(true, "Notification broadcasted to all users"));
    }
    
    @PostMapping("/broadcast-sample")
    public ResponseEntity<?> broadcastSampleNotification() {
        String sampleMessage = "ALERT: Trading halt detected for AAPL - All trading suspended at " + java.time.LocalDateTime.now();
        System.out.println("Received request to broadcast sample notification: " + sampleMessage);
        notificationService.broadcastNotification(sampleMessage);
        return ResponseEntity.ok().body(new BroadcastResponse(true, "Sample broadcast notification sent"));
    }
    
    public static class BroadcastRequest {
        private String message;
        
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
    
    public static class BroadcastResponse {
        private boolean success;
        private String message;
        
        public BroadcastResponse(boolean success, String message) {
            this.success = success;
            this.message = message;
        }
        
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
    }
}