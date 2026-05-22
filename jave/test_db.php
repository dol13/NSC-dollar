<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <title>ทดสอบฐานข้อมูล</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            padding: 20px;
            background: #f5f5f5;
        }
        .container {
            background: white;
            padding: 20px;
            border-radius: 5px;
            max-width: 800px;
            margin: 0 auto;
        }
        .success { color: green; }
        .error { color: red; }
        .info { background: #e3f2fd; padding: 10px; margin: 10px 0; border-radius: 5px; }
        pre { background: #f5f5f5; padding: 10px; border-radius: 5px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🔍 ทดสอบการเชื่อมต่อฐานข้อมูล</h1>
        
        <?php
        error_reporting(E_ALL);
        ini_set('display_errors', 1);
        
        echo "<div class='info'><strong>การตั้งค่าปัจจุบัน:</strong><br>";
        echo "DB_HOST: localhost<br>";
        echo "DB_USER: root<br>";
        echo "DB_PASS: (ว่างเปล่า)<br>";
        echo "DB_NAME: jave_game<br></div>";
        
        // ทดสอบการเชื่อมต่อ MySQL
        echo "<h2>1. ทดสอบการเชื่อมต่อ MySQL</h2>";
        $conn = @new mysqli('localhost', 'root', '');
        
        if ($conn->connect_error) {
            echo "<p class='error'>❌ ไม่สามารถเชื่อมต่อ MySQL ได้: " . $conn->connect_error . "</p>";
            echo "<p class='info'><strong>วิธีแก้ไข:</strong> ตรวจสอบว่า XAMPP MySQL ทำงานอยู่หรือไม่</p>";
        } else {
            echo "<p class='success'>✅ เชื่อมต่อ MySQL สำเร็จ</p>";
            
            // ตรวจสอบว่ามีฐานข้อมูล jave_game หรือไม่
            echo "<h2>2. ตรวจสอบฐานข้อมูล jave_game</h2>";
            $result = $conn->query("SHOW DATABASES LIKE 'jave_game'");
            
            if ($result->num_rows > 0) {
                echo "<p class='success'>✅ พบฐานข้อมูล jave_game</p>";
                
                // ใช้ฐานข้อมูล
                $conn->select_db('jave_game');
                
                // ตรวจสอบว่ามีตาราง users หรือไม่
                echo "<h2>3. ตรวจสอบตาราง users</h2>";
                $result = $conn->query("SHOW TABLES LIKE 'users'");
                
                if ($result->num_rows > 0) {
                    echo "<p class='success'>✅ พบตาราง users</p>";
                    
                    // ดูโครงสร้างตาราง
                    echo "<h2>4. โครงสร้างตาราง users</h2>";
                    $result = $conn->query("DESCRIBE users");
                    echo "<table border='1' cellpadding='5' style='border-collapse: collapse; width: 100%;'>";
                    echo "<tr><th>Field</th><th>Type</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr>";
                    while ($row = $result->fetch_assoc()) {
                        echo "<tr>";
                        echo "<td>" . $row['Field'] . "</td>";
                        echo "<td>" . $row['Type'] . "</td>";
                        echo "<td>" . $row['Null'] . "</td>";
                        echo "<td>" . $row['Key'] . "</td>";
                        echo "<td>" . ($row['Default'] ?? 'NULL') . "</td>";
                        echo "<td>" . $row['Extra'] . "</td>";
                        echo "</tr>";
                    }
                    echo "</table>";
                    
                    // นับจำนวนข้อมูล
                    echo "<h2>5. จำนวนข้อมูลในตาราง</h2>";
                    $result = $conn->query("SELECT COUNT(*) as total FROM users");
                    $row = $result->fetch_assoc();
                    echo "<p><strong>จำนวนผู้ใช้ทั้งหมด: " . $row['total'] . " คน</strong></p>";
                    
                    // แสดงข้อมูลทั้งหมด
                    if ($row['total'] > 0) {
                        echo "<h2>6. ข้อมูลผู้ใช้ทั้งหมด</h2>";
                        $result = $conn->query("SELECT * FROM users ORDER BY id DESC");
                        echo "<table border='1' cellpadding='5' style='border-collapse: collapse; width: 100%;'>";
                        echo "<tr><th>ID</th><th>Username</th><th>Gender</th><th>Birthdate</th><th>Created At</th></tr>";
                        while ($row = $result->fetch_assoc()) {
                            echo "<tr>";
                            echo "<td>" . $row['id'] . "</td>";
                            echo "<td>" . htmlspecialchars($row['username']) . "</td>";
                            echo "<td>" . htmlspecialchars($row['gender']) . "</td>";
                            echo "<td>" . htmlspecialchars($row['birthdate']) . "</td>";
                            echo "<td>" . htmlspecialchars($row['created_at']) . "</td>";
                            echo "</tr>";
                        }
                        echo "</table>";
                    } else {
                        echo "<p class='info'>⚠️ ยังไม่มีข้อมูลในตาราง users</p>";
                        echo "<p class='info'><strong>วิธีแก้ไข:</strong> ลองสมัครสมาชิกใหม่ที่ <a href='index.html'>index.html</a></p>";
                    }
                } else {
                    echo "<p class='error'>❌ ไม่พบตาราง users</p>";
                    echo "<p class='info'><strong>วิธีแก้ไข:</strong> ระบบจะสร้างตารางอัตโนมัติเมื่อมีการเรียกใช้ register.php</p>";
                    echo "<p class='info'>ลองเปิด <a href='register.php'>register.php</a> เพื่อสร้างตาราง</p>";
                }
            } else {
                echo "<p class='error'>❌ ไม่พบฐานข้อมูล jave_game</p>";
                echo "<p class='info'><strong>กำลังสร้างฐานข้อมูล...</strong></p>";
                
                // สร้างฐานข้อมูล
                $sql = "CREATE DATABASE IF NOT EXISTS jave_game CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";
                if ($conn->query($sql)) {
                    echo "<p class='success'>✅ สร้างฐานข้อมูล jave_game สำเร็จ</p>";
                    
                    // ใช้ฐานข้อมูล
                    $conn->select_db('jave_game');
                    
                    // สร้างตาราง
                    $sql = "CREATE TABLE IF NOT EXISTS users (
                        id INT(11) AUTO_INCREMENT PRIMARY KEY,
                        username VARCHAR(50) NOT NULL UNIQUE,
                        password VARCHAR(255) NOT NULL,
                        gender VARCHAR(20) NOT NULL,
                        birthdate DATE NOT NULL,
                        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                        INDEX idx_username (username)
                    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";
                    
                    if ($conn->query($sql)) {
                        echo "<p class='success'>✅ สร้างตาราง users สำเร็จ</p>";
                    } else {
                        echo "<p class='error'>❌ ไม่สามารถสร้างตารางได้: " . $conn->error . "</p>";
                    }
                } else {
                    echo "<p class='error'>❌ ไม่สามารถสร้างฐานข้อมูลได้: " . $conn->error . "</p>";
                }
            }
        }
        
        $conn->close();
        ?>
        
        <hr style="margin: 20px 0;">
        <h2>📝 วิธีแก้ไขปัญหา</h2>
        <ol>
            <li>ตรวจสอบว่า XAMPP MySQL ทำงานอยู่ (สถานะเป็นสีเขียว)</li>
            <li>ลองเปิด <a href="index.html">index.html</a> และสมัครสมาชิกใหม่</li>
            <li>ตรวจสอบ Console ในเบราว์เซอร์ (F12) ว่ามี error หรือไม่</li>
            <li>ตรวจสอบ Network tab ว่า register.php ถูกเรียกใช้และส่งข้อมูลกลับมาหรือไม่</li>
        </ol>
        
        <p><a href="index.html">← กลับไปหน้าสมัครสมาชิก</a></p>
    </div>
</body>
</html>
