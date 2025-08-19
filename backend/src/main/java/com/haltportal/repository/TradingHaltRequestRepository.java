package com.haltportal.repository;

import com.haltportal.entity.TradingHaltRequest;
import com.haltportal.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TradingHaltRequestRepository extends JpaRepository<TradingHaltRequest, Long> {
    List<TradingHaltRequest> findByUserOrderByCreatedAtDesc(User user);
    List<TradingHaltRequest> findByStatus(TradingHaltRequest.RequestStatus status);
}