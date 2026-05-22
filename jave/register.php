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
if (!isset($data['username']) || !isset($data['password']) || 
    !isset($data['gender']) || !isset($data['birthdate'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'ข้อมูลไม่ครบถ้วน']);
    exit;
}

$username = trim($data['username']);
$password = $data['password'];
$gender = $data['gender'];
$birthdate = $data['birthdate'];

// ตรวจสอบความถูกต้องของข้อมูล
$errors = [];

if (strlen($username) < 3) {
    $errors[] = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร';
}

if (strlen($password) < 6) {
    $errors[] = 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร';
}

if (!in_array($gender, ['male', 'female', 'other'])) {
    $errors[] = 'เพศไม่ถูกต้อง';
}

// ตรวจสอบรูปแบบวันเกิด
if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $birthdate)) {
    $errors[] = 'รูปแบบวันเกิดไม่ถูกต้อง';
} else {
    // ตรวจสอบอายุ (ต้องมีอายุอย่างน้อย 13 ปี)
    $birthDate = new DateTime($birthdate);
    $today = new DateTime();
    $age = $today->diff($birthDate)->y;
    
    if ($age < 13) {
        $errors[] = 'คุณต้องมีอายุอย่างน้อย 13 ปี';
    }
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => implode(', ', $errors)]);
    exit;
}

// เชื่อมต่อฐานข้อมูล
$conn = getDBConnection();

// ตรวจสอบว่ามีชื่อผู้ใช้นี้อยู่แล้วหรือไม่
$stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
$stmt->bind_param("s", $username);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $stmt->close();
    $conn->close();
    http_response_code(409);
    echo json_encode(['success' => false, 'message' => 'ชื่อนี่มีผู้ใช้งานแล้ว']);
    exit;
}

// เข้ารหัสรหัสผ่าน
$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

// บันทึกข้อมูลผู้ใช้ลงฐานข้อมูล
$stmt = $conn->prepare("INSERT INTO users (username, password, gender, birthdate) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssss", $username, $hashedPassword, $gender, $birthdate);

if ($stmt->execute()) {
    $userId = $conn->insert_id;
    $stmt->close();
    $conn->close();
    
    http_response_code(201);
    echo json_encode([
        'success' => true, 
        'message' => 'สมัครสมาชิกสำเร็จ!',
        'user' => [
            'id' => $userId,
            'username' => $username,
            'gender' => $gender,
            'birthdate' => $birthdate
        ]
    ]);
} else {
    $stmt->close();
    $conn->close();
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'เกิดข้อผิดพลาดในการบันทึกข้อมูล: ' . $conn->error]);
}
?>
