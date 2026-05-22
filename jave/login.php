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
if (!isset($data['username']) || !isset($data['password'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน']);
    exit;
}

$username = trim($data['username']);
$password = $data['password'];

// ตรวจสอบว่ากรอกข้อมูลหรือไม่
if (empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน']);
    exit;
}

// เชื่อมต่อฐานข้อมูล
$conn = getDBConnection();

// ค้นหาผู้ใช้จากชื่อผู้ใช้
$stmt = $conn->prepare("SELECT id, username, password, gender, birthdate FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $stmt->close();
    $conn->close();
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง']);
    exit;
}

// ดึงข้อมูลผู้ใช้
$user = $result->fetch_assoc();
$stmt->close();

// ตรวจสอบรหัสผ่าน
if (!password_verify($password, $user['password'])) {
    $conn->close();
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง']);
    exit;
}

// ล็อกอินสำเร็จ
$conn->close();

http_response_code(200);
echo json_encode([
    'success' => true, 
    'message' => 'เข้าสู่ระบบสำเร็จ!',
    'user' => [
        'id' => $user['id'],
        'username' => $user['username'],
        'gender' => $user['gender'],
        'birthdate' => $user['birthdate']
    ]
]);
?>
