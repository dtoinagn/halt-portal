-- Initial schema creation for Trading Halt Portal (H2 Database)
-- Creates users and trading_halt_requests tables with their relationships

-- Create users table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create trading_halt_requests table
CREATE TABLE trading_halt_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SENT',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    scheduled_at TIMESTAMP,
    executed_at TIMESTAMP,
    released_at TIMESTAMP,
    reason VARCHAR(1000),
    CONSTRAINT fk_trading_halt_requests_user 
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create halt_request_stocks table for stock symbols collection
CREATE TABLE halt_request_stocks (
    request_id BIGINT NOT NULL,
    stock_symbol VARCHAR(255) NOT NULL,
    CONSTRAINT fk_halt_request_stocks_request 
        FOREIGN KEY (request_id) REFERENCES trading_halt_requests(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_trading_halt_requests_user_id ON trading_halt_requests(user_id);
CREATE INDEX idx_trading_halt_requests_status ON trading_halt_requests(status);
CREATE INDEX idx_trading_halt_requests_created_at ON trading_halt_requests(created_at);
CREATE INDEX idx_halt_request_stocks_request_id ON halt_request_stocks(request_id);