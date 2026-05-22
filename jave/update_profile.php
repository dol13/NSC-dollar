<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

// ตรวจสอบว่าเป็น POST request
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// รับข้อมูลจาก JSON
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// ตรวจสอบว่ามีข้อมูลครบถ้วน
if (!isset($data['user_id'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ข้อมูลไม่ครบถ้วน']);
    exit;
}

$userId = intval($data['user_id']);
$playTime = isset($data['play_time']) ? intval($data['play_time']) : 0;
$currentLevel = isset($data['current_level']) ? intval($data['current_level']) : 0;
$stars = isset($data['stars']) ? intval($data['stars']) : 0;
$levelNumber = $currentLevel; // Assuming current_level passed is the level just completed/played?
// Warning: current_level usually means "unlocked level".
// If I pass "current_level" as 2 because I passed level 1, then I should record stars for level 1?
// Let's rely on frontend sending explicit 'level_number' for stars if possible, OR
// Assume if current_level updates to X, the stars are for level X-1?
// Better: Add 'level_played' to input. If not present, use current logic.
// But I can't easily change frontend to send 'level_played' without editing JS.
// In level1.js: updateUserLevel(1) is called. This means I finished level 1. So stars are for level 1.
// In level2.js: updateUserLevel(2). Stars for level 2.
// So if current_level is passed, that is the level we just finished (or the level we are setting as current).
// Wait, usually current_level = highest unlocked.
// If I finish level 1, I send "1". Level 1 is unlocked/finished.
// Let's assume the passed `current_level` is the level ID relative to stars.
// Actually, `updateUserLevel` in JS sends the level number of the COMPLETED level?
// level1.js: updateUserLevel(1).
// level2.js: updateUserLevel(2).
// Yes.

// Connect DB
$conn = getDBConnection();

// 1. Update User Stats (Time & Level)
// 1. Update User Stats (Time & Level)
$stmt = $conn->prepare("UPDATE users SET play_time = play_time + ?, current_level = GREATEST(current_level, ?) WHERE id = ?");
$stmt->bind_param("iii", $playTime, $currentLevel, $userId);

if ($stmt->execute()) {
    $stmt->close();

    // 2. Update Stars for this level
    if ($stars > 0 && $currentLevel > 0) {
        $stmt2 = $conn->prepare("INSERT INTO user_progress (user_id, level_number, stars) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE stars = GREATEST(stars, ?)");
        $stmt2->bind_param("iiii", $userId, $currentLevel, $stars, $stars);
        $stmt2->execute();
        $stmt2->close();
    }

    $conn->close();

    http_response_code(200);
    echo json_encode(['success' => true, 'message' => 'อัปเดตข้อมูลสำเร็จ']);
} else {
    $stmt->close();
    $conn->close();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาดในการอัปเดตข้อมูล']);
}
?>
