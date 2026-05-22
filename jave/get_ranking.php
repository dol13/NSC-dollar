<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once 'config.php';

$conn = getDBConnection();

// ดึงข้อมูลจัดอันดับ 20 อันดับแรก
// เรียงตาม current_level มากไปน้อย
// กรณี level เท่ากัน เรียงตาม play_time น้อยไปมาก (จบเร็วกว่าเก่งกว่า) หรือ play_time มากไปน้อย (ประสบการณ์เยอะกว่า)?
// ปกติถ้าเป็น Level based game, level สูงคือเก่ง
// ถ้า level เท่ากัน คนที่ใช้เวลาเล่นน้อยกว่าน่าจะเก่งกว่า? หรือว่า play_time คือสะสมทั้งหมด?
// play_time ใน update_profile คือ `play_time = play_time + ?` คือสะสมทั้งหมด
// ดังนั้น play_time เยอะ แปลว่าเล่นมานาน
// งั้นเอา Level มากสุดก่อน ส่วน play_time เป็น stats รอง
// Auto-create user_progress table if it doesn't exist (Lazy Init)
$conn->query("CREATE TABLE IF NOT EXISTS user_progress (
    user_id INT NOT NULL,
    level_number INT NOT NULL,
    stars INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, level_number),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)");

$sql = "SELECT u.username, u.current_level, u.play_time, COALESCE(SUM(up.stars), 0) as total_stars 
        FROM users u 
        LEFT JOIN user_progress up ON u.id = up.user_id 
        GROUP BY u.id, u.username, u.current_level, u.play_time 
        ORDER BY total_stars DESC, u.current_level DESC, u.play_time ASC 
        LIMIT 20";

$result = $conn->query($sql);

if (!$result) {
    echo json_encode(['success' => false, 'message' => 'Database Error: ' . $conn->error]);
    exit;
}

$rankings = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $rankings[] = [
            'username' => $row['username'],
            'level' => intval($row['current_level']),
            'playTime' => intval($row['play_time']),
            'stars' => intval($row['total_stars'])
        ];
    }
}

$conn->close();

echo json_encode(['success' => true, 'data' => $rankings]);
?>
