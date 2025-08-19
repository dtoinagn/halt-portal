package com.haltportal.service;

import com.haltportal.entity.TradingHaltRequest;
import com.haltportal.entity.User;
import com.haltportal.repository.TradingHaltRequestRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
public class TradingHaltService {
    
    @Autowired
    private TradingHaltRequestRepository haltRequestRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    public TradingHaltRequest createHaltRequest(User user, List<String> stockSymbols, String reason) {
        TradingHaltRequest request = new TradingHaltRequest();
        request.setUser(user);
        request.setStockSymbols(stockSymbols);
        request.setReason(reason);
        request.setStatus(TradingHaltRequest.RequestStatus.SENT);
        
        TradingHaltRequest savedRequest = haltRequestRepository.save(request);
        
        notificationService.sendNotification(user.getUsername(), 
            "Trading halt request created for symbols: " + String.join(", ", stockSymbols));
        
        simulateRequestProcessing(savedRequest);
        
        return savedRequest;
    }
    
    public List<TradingHaltRequest> getUserRequests(User user) {
        return haltRequestRepository.findByUserOrderByCreatedAtDesc(user);
    }
    
    public TradingHaltRequest updateRequestStatus(Long requestId, TradingHaltRequest.RequestStatus status) {
        TradingHaltRequest request = haltRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        request.setStatus(status);
        
        switch (status) {
            case SCHEDULED:
                request.setScheduledAt(LocalDateTime.now());
                break;
            case EXECUTED:
                request.setExecutedAt(LocalDateTime.now());
                break;
            case RELEASED:
                request.setReleasedAt(LocalDateTime.now());
                break;
        }
        
        TradingHaltRequest updatedRequest = haltRequestRepository.save(request);
        
        notificationService.sendNotification(request.getUser().getUsername(),
            "Trading halt request status updated to: " + status + " for symbols: " + 
            String.join(", ", request.getStockSymbols()));
        
        return updatedRequest;
    }
    
    @Async
    public CompletableFuture<Void> simulateRequestProcessing(TradingHaltRequest request) {
        try {
            Thread.sleep(5000);
            updateRequestStatus(request.getId(), TradingHaltRequest.RequestStatus.SCHEDULED);
            
            Thread.sleep(10000);
            updateRequestStatus(request.getId(), TradingHaltRequest.RequestStatus.EXECUTED);
            
            Thread.sleep(30000);
            updateRequestStatus(request.getId(), TradingHaltRequest.RequestStatus.RELEASED);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        
        return CompletableFuture.completedFuture(null);
    }
    
    public TradingHaltRequest cancelRequest(Long requestId) {
        TradingHaltRequest request = haltRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        if (request.getStatus() == TradingHaltRequest.RequestStatus.EXECUTED ||
            request.getStatus() == TradingHaltRequest.RequestStatus.RELEASED) {
            throw new RuntimeException("Cannot cancel request in status: " + request.getStatus());
        }
        
        return updateRequestStatus(requestId, TradingHaltRequest.RequestStatus.CANCELLED);
    }
}