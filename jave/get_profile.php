<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once 'config.php';

// รับข้อมูลจาก JSON หรือ GET
$input = file_get_contents('php://input');
$data = json_decode($input, true);

$userId = isset($data['user_id']) ? intval($data['user_id']) : (isset($_GET['user_id']) ? intval($_GET['user_id']) : 0);

if ($userId <= 0) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'กรุณาระบุ user_id']);
    exit;
}

// เชื่อมต่อฐานข้อมูล
$conn = getDBConnection();

// ดึงข้อมูลผู้ใช้
$stmt = $conn->prepare("SELECT id, username, gender, birthdate, play_time, current_level, created_at FROM users WHERE id = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    http_response_code(404);
    echo json_encode(['success' => false, 'message' => 'ไม่พบข้อมูลผู้ใช้']);
    exit;
}

$user = $result->fetch_assoc();
$stmt->close();
$conn->close();

// แปลงเวลาเล่นเป็นรูปแบบที่อ่านง่าย
$playTimeSeconds = intval($user['play_time'] ?? 0);
$hours = floor($playTimeSeconds / 3600);
$minutes = floor(($playTimeSeconds % 3600) / 60);
$seconds = $playTimeSeconds % 60;

$playTimeFormatted = '';
if ($hours > 0) {
    $playTimeFormatted .= $hours . ' ชั่วโมง ';
}
if ($minutes > 0 || $hours > 0) {
    $playTimeFormatted .= $minutes . ' นาที ';
}
$playTimeFormatted .= $seconds . ' วินาที';

http_response_code(200);
echo json_encode([
    'success' => true,
    'user' => [
        'id' => $user['id'],
        'username' => $user['username'],
        'gender' => $user['gender'],
        'birthdate' => $user['birthdate'],
        'play_time' => $playTimeSeconds,
        'play_time_formatted' => $playTimeFormatted,
        'current_level' => intval($user['current_level'] ?? 0),
        'created_at' => $user['created_at']
    ]
]);
?>
