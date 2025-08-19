package com.haltportal.controller;

import com.haltportal.entity.TradingHaltRequest;
import com.haltportal.entity.User;
import com.haltportal.service.TradingHaltService;
import com.haltportal.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/halt-requests")
public class TradingHaltController {
    
    @Autowired
    private TradingHaltService tradingHaltService;
    
    @Autowired
    private UserService userService;
    
    @PostMapping
    public ResponseEntity<TradingHaltRequest> createHaltRequest(
            @RequestBody HaltRequestDto requestDto, 
            Authentication authentication) {
        
        User user = userService.findByUsername(authentication.getName());
        TradingHaltRequest request = tradingHaltService.createHaltRequest(
            user, requestDto.getStockSymbols(), requestDto.getReason());
        
        return ResponseEntity.ok(request);
    }
    
    @GetMapping
    public ResponseEntity<List<TradingHaltRequest>> getUserRequests(Authentication authentication) {
        User user = userService.findByUsername(authentication.getName());
        List<TradingHaltRequest> requests = tradingHaltService.getUserRequests(user);
        return ResponseEntity.ok(requests);
    }
    
    @PutMapping("/{requestId}/cancel")
    public ResponseEntity<TradingHaltRequest> cancelRequest(@PathVariable Long requestId) {
        TradingHaltRequest request = tradingHaltService.cancelRequest(requestId);
        return ResponseEntity.ok(request);
    }
    
    @PutMapping("/{requestId}/status")
    public ResponseEntity<TradingHaltRequest> updateStatus(
            @PathVariable Long requestId, 
            @RequestBody StatusUpdateDto statusDto) {
        
        TradingHaltRequest request = tradingHaltService.updateRequestStatus(
            requestId, TradingHaltRequest.RequestStatus.valueOf(statusDto.getStatus()));
        return ResponseEntity.ok(request);
    }
    
    public static class HaltRequestDto {
        private List<String> stockSymbols;
        private String reason;
        
        public List<String> getStockSymbols() { return stockSymbols; }
        public void setStockSymbols(List<String> stockSymbols) { this.stockSymbols = stockSymbols; }
        public String getReason() { return reason; }
        public void setReason(String reason) { this.reason = reason; }
    }
    
    public static class StatusUpdateDto {
        private String status;
        
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }
}