<?php
// การตั้งค่าฐานข้อมูล
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'jave_game');

// สร้างการเชื่อมต่อฐานข้อมูล
function getDBConnection() {
    // ลองเชื่อมต่อโดยไม่ระบุฐานข้อมูลก่อน
    $conn = @new mysqli(DB_HOST, DB_USER, DB_PASS);
    
    // ตรวจสอบการเชื่อมต่อ MySQL
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error . "<br>กรุณาตรวจสอบว่า XAMPP MySQL ทำงานอยู่");
    }
    
    // สร้างฐานข้อมูลถ้ายังไม่มี
    $conn->query("CREATE DATABASE IF NOT EXISTS " . DB_NAME . " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
    $conn->close();
    
    // เชื่อมต่อฐานข้อมูลที่สร้างแล้ว
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    
    // ตรวจสอบการเชื่อมต่อ
    if ($conn->connect_error) {
        die("Connection failed: " . $conn->connect_error);
    }
    
    // ตั้งค่า charset เป็น UTF-8 สำหรับภาษาไทย
    $conn->set_charset("utf8mb4");
    
    return $conn;
}

// สร้างฐานข้อมูลและตารางถ้ายังไม่มี
function createDatabaseIfNotExists() {
    // เชื่อมต่อโดยไม่ระบุฐานข้อมูล
    $conn = @new mysqli(DB_HOST, DB_USER, DB_PASS);
    
    if ($conn->connect_error) {
        // ไม่แสดง error ที่นี่ เพราะจะแสดงใน getDBConnection แทน
        return;
    }
    
    // สร้างฐานข้อมูลถ้ายังไม่มี
    $sql = "CREATE DATABASE IF NOT EXISTS " . DB_NAME . " CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
    $conn->query($sql);
    
    $conn->close();
    
    // เชื่อมต่อฐานข้อมูลที่สร้างแล้ว
    $conn = getDBConnection();
    
    // สร้างตาราง users ถ้ายังไม่มี
    $sql = "CREATE TABLE IF NOT EXISTS users (
        id INT(11) AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        gender VARCHAR(20) NOT NULL,
        birthdate DATE NOT NULL,
        play_time INT(11) DEFAULT 0 COMMENT 'เวลาเล่นเป็นวินาที',
        current_level INT(11) DEFAULT 0 COMMENT 'ด่านที่ไปถึง',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_username (username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
    
    if (!$conn->query($sql)) {
        error_log("Error creating table: " . $conn->error);
    }
    
    // เพิ่มคอลัมน์ใหม่ถ้ายังไม่มี (สำหรับผู้ใช้ที่มีตารางอยู่แล้ว)
    // ตรวจสอบว่ามีคอลัมน์ play_time หรือไม่
    $result = $conn->query("SHOW COLUMNS FROM users LIKE 'play_time'");
    if ($result->num_rows == 0) {
        $conn->query("ALTER TABLE users ADD COLUMN play_time INT(11) DEFAULT 0 COMMENT 'เวลาเล่นเป็นวินาที'");
    }
    
    // ตรวจสอบว่ามีคอลัมน์ current_level หรือไม่
    $result = $conn->query("SHOW COLUMNS FROM users LIKE 'current_level'");
    if ($result->num_rows == 0) {
        $conn->query("ALTER TABLE users ADD COLUMN current_level INT(11) DEFAULT 0 COMMENT 'ด่านที่ไปถึง'");
    }
    
    $conn->close();
}

// เรียกใช้ฟังก์ชันสร้างฐานข้อมูลและตาราง
createDatabaseIfNotExists();
?>
