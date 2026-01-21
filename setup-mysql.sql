-- ========================================
-- 代码分享平台 - MySQL 数据库初始化脚本
-- ========================================

-- 创建数据库
CREATE DATABASE IF NOT EXISTS code_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE code_platform;

-- ========== 用户表 ==========
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    wechat_name VARCHAR(100),
    organization VARCHAR(200),
    xiaohongshu_order VARCHAR(100),
    avatar VARCHAR(10) DEFAULT '😀',
    payment_proof TEXT,
    role ENUM('user', 'admin') DEFAULT 'user',
    level ENUM('normal', 'vip', 'svip') DEFAULT 'svip',
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    register_ip VARCHAR(50),
    register_time DATETIME,
    last_login_time DATETIME,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_username (username),
    INDEX idx_phone (phone),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 登录记录表 ==========
CREATE TABLE IF NOT EXISTS login_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    success BOOLEAN NOT NULL,
    ip_address VARCHAR(50),
    login_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_login_time (login_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 代码表 ==========
CREATE TABLE IF NOT EXISTS codes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    purpose TEXT,
    code_content LONGTEXT NOT NULL,
    language VARCHAR(50) DEFAULT 'ijm',
    required_level ENUM('normal', 'vip', 'svip') DEFAULT 'normal',
    tags JSON,
    pinned BOOLEAN DEFAULT FALSE,
    likes INT DEFAULT 0,
    favorites INT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_level (required_level),
    INDEX idx_pinned (pinned),
    FULLTEXT idx_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 下载记录表 ==========
CREATE TABLE IF NOT EXISTS downloads (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    code_id INT NOT NULL,
    download_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (code_id) REFERENCES codes(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_code_id (code_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 资源表 ==========
CREATE TABLE IF NOT EXISTS resources (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    url VARCHAR(500),
    image TEXT,
    category VARCHAR(50),
    required_level ENUM('normal', 'vip', 'svip') DEFAULT 'normal',
    tags JSON,
    pinned BOOLEAN DEFAULT FALSE,
    likes INT DEFAULT 0,
    favorites INT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_level (required_level),
    FULLTEXT idx_search (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 点赞表 ==========
CREATE TABLE IF NOT EXISTS likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    item_type ENUM('code', 'resource', 'post', 'reply') NOT NULL,
    item_id INT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (user_id, item_type, item_id),
    INDEX idx_item (item_type, item_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 收藏表 ==========
CREATE TABLE IF NOT EXISTS favorites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    item_type ENUM('code', 'resource') NOT NULL,
    item_id INT NOT NULL,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_favorite (user_id, item_type, item_id),
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 评论表 ==========
CREATE TABLE IF NOT EXISTS comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    item_type ENUM('code', 'resource') NOT NULL,
    item_id INT NOT NULL,
    parent_id INT,
    content TEXT NOT NULL,
    anonymous BOOLEAN DEFAULT FALSE,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_item (item_type, item_id),
    INDEX idx_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 授权记录表 ==========
CREATE TABLE IF NOT EXISTS license_records (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    input_code VARCHAR(100) NOT NULL,
    generated_code VARCHAR(100) NOT NULL,
    status VARCHAR(20) DEFAULT 'success',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 预约表 ==========
CREATE TABLE IF NOT EXISTS bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    user_name VARCHAR(100),
    date DATE NOT NULL,
    slots JSON NOT NULL,
    duration INT NOT NULL,
    actual_duration INT DEFAULT 0,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    confirm_time DATETIME,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_date (date),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 充值记录表 ==========
CREATE TABLE IF NOT EXISTS recharges (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    user_name VARCHAR(100),
    duration INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 用户时长表 ==========
CREATE TABLE IF NOT EXISTS user_durations (
    user_id INT PRIMARY KEY,
    total_minutes INT DEFAULT 90,
    used_minutes INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 排班表 ==========
CREATE TABLE IF NOT EXISTS schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    slots JSON NOT NULL,
    UNIQUE KEY unique_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 论坛帖子表 ==========
CREATE TABLE IF NOT EXISTS forum_posts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    images JSON,
    tags JSON,
    pinned BOOLEAN DEFAULT FALSE,
    likes INT DEFAULT 0,
    reply_count INT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_pinned (pinned),
    INDEX idx_create_time (create_time),
    FULLTEXT idx_search (title, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 论坛回复表 ==========
CREATE TABLE IF NOT EXISTS forum_replies (
    id INT PRIMARY KEY AUTO_INCREMENT,
    post_id INT NOT NULL,
    user_id INT NOT NULL,
    parent_id INT,
    content TEXT NOT NULL,
    likes INT DEFAULT 0,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (post_id) REFERENCES forum_posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_post_id (post_id),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 定制订单表 ==========
CREATE TABLE IF NOT EXISTS custom_orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    images JSON,
    urgent BOOLEAN DEFAULT FALSE,
    contact_info VARCHAR(200),
    status ENUM('pending', 'quoted', 'accepted', 'completed', 'cancelled') DEFAULT 'pending',
    price DECIMAL(10,2),
    admin_reply TEXT,
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    INDEX idx_urgent (urgent)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 系统设置表 ==========
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(50) PRIMARY KEY,
    setting_value TEXT,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ========== 插入初始数据 ==========
-- 管理员账号
INSERT INTO users (id, username, password, name, phone, role, level, status) 
VALUES (1, 'admin', 'admin123', '管理员', 'admin', 'admin', 'svip', 'approved')
ON DUPLICATE KEY UPDATE username=username;

-- 初始化管理员时长
INSERT INTO user_durations (user_id, total_minutes, used_minutes)
VALUES (1, 90, 0)
ON DUPLICATE KEY UPDATE user_id=user_id;

-- 初始化充值规则
INSERT INTO system_settings (setting_key, setting_value) VALUES
('recharge_rules', '{"firstDuration":60,"firstAmount":20,"secondDuration":30,"secondAmount":20,"laterDuration":30,"laterAmount":20}'),
('social_info', '{}'),
('logo_url', ''),
('theme_color', '{"primary":"#6366f1","secondary":"#8b5cf6","background":"linear-gradient(135deg, #667eea 0%, #764ba2 100%)"}')
ON DUPLICATE KEY UPDATE setting_key=setting_key;

SELECT '✅ 数据库初始化完成！' AS message;
