-- Sample data for H2 development database
-- This migration adds initial users and sample trading halt requests

-- Sample users (password is 'password' encoded with BCrypt)
INSERT INTO users (username, password, email, created_at) VALUES 
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'admin@example.com', CURRENT_TIMESTAMP),
('trader1', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'trader1@example.com', CURRENT_TIMESTAMP),
('trader2', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', 'trader2@example.com', CURRENT_TIMESTAMP),
('dtian', '$2a$10$Ldhcd66SDT3sItgdwu.V2uxmhsHGlCJiRUkEOIKfg59oDBhbd2HQm','tiandn@gmail.com', CURRENT_TIMESTAMP);

-- Sample trading halt requests  
INSERT INTO trading_halt_requests (user_id, status, created_at, reason) VALUES 
(1, 'EXECUTED', DATEADD('HOUR', -2, CURRENT_TIMESTAMP), 'Market volatility detected'),
(2, 'RELEASED', DATEADD('HOUR', -1, CURRENT_TIMESTAMP), 'Pending news announcement'),
(2, 'SCHEDULED', DATEADD('MINUTE', -30, CURRENT_TIMESTAMP), 'Technical analysis indicates halt needed');

-- Sample stock symbols for the requests
INSERT INTO halt_request_stocks (request_id, stock_symbol) VALUES 
(1, 'AAPL'),
(1, 'MSFT'),
(2, 'GOOGL'),
(3, 'TSLA'),
(3, 'NVDA');