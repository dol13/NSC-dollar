<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ดูข้อมูลผู้ใช้</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #d4a574 0%, #c98f5f 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }
        
        h1 {
            color: #ff6f00;
            margin-bottom: 20px;
            text-align: center;
        }
        
        .info-box {
            background: #fff3e0;
            border: 2px solid #ff9800;
            border-radius: 5px;
            padding: 15px;
            margin-bottom: 20px;
        }
        
        .info-box p {
            margin: 5px 0;
            color: #5d4037;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }
        
        th {
            background-color: #ff9800;
            color: white;
            font-weight: bold;
        }
        
        tr:hover {
            background-color: #fff3e0;
        }
        
        .no-data {
            text-align: center;
            padding: 40px;
            color: #999;
            font-size: 1.2em;
        }
        
        .back-btn {
            display: inline-block;
            margin-top: 20px;
            padding: 10px 20px;
            background: #64b5f6;
            color: white;
            text-decoration: none;
            border-radius: 5px;
            transition: background 0.3s;
        }
        
        .back-btn:hover {
            background: #42a5f5;
        }
        
        .count {
            font-size: 1.1em;
            color: #ff6f00;
            font-weight: bold;
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>📊 ข้อมูลผู้ใช้ทั้งหมด</h1>
        
        <?php
        require_once 'config.php';
        
        $conn = getDBConnection();
        
        // นับจำนวนผู้ใช้
        $countResult = $conn->query("SELECT COUNT(*) as total FROM users");
        $count = $countResult->fetch_assoc()['total'];
        
        echo '<div class="info-box">';
        echo '<p><strong>📍 ตำแหน่งฐานข้อมูล:</strong> MySQL Database</p>';
        echo '<p><strong>🗄️ ชื่อฐานข้อมูล:</strong> jave_game</p>';
        echo '<p><strong>📋 ชื่อตาราง:</strong> users</p>';
        echo '<p><strong>💾 จำนวนผู้ใช้ทั้งหมด:</strong> <span class="count">' . $count . ' คน</span></p>';
        echo '</div>';
        
        // ดึงข้อมูลผู้ใช้ทั้งหมด
        $result = $conn->query("SELECT id, username, gender, birthdate, created_at FROM users ORDER BY created_at DESC");
        
        if ($result->num_rows > 0) {
            echo '<table>';
            echo '<thead>';
            echo '<tr>';
            echo '<th>ID</th>';
            echo '<th>ชื่อผู้ใช้</th>';
            echo '<th>เพศ</th>';
            echo '<th>วันเกิด</th>';
            echo '<th>วันที่สมัคร</th>';
            echo '</tr>';
            echo '</thead>';
            echo '<tbody>';
            
            while ($row = $result->fetch_assoc()) {
                $genderText = '';
                switch ($row['gender']) {
                    case 'male':
                        $genderText = 'ชาย';
                        break;
                    case 'female':
                        $genderText = 'หญิง';
                        break;
                    case 'other':
                        $genderText = 'อื่นๆ';
                        break;
                }
                
                echo '<tr>';
                echo '<td>' . htmlspecialchars($row['id']) . '</td>';
                echo '<td>' . htmlspecialchars($row['username']) . '</td>';
                echo '<td>' . $genderText . '</td>';
                echo '<td>' . htmlspecialchars($row['birthdate']) . '</td>';
                echo '<td>' . htmlspecialchars($row['created_at']) . '</td>';
                echo '</tr>';
            }
            
            echo '</tbody>';
            echo '</table>';
        } else {
            echo '<div class="no-data">ยังไม่มีข้อมูลผู้ใช้</div>';
        }
        
        $conn->close();
        ?>
        
        <a href="index.html" class="back-btn">← กลับไปหน้าสมัครสมาชิก</a>
    </div>
</body>
</html>
