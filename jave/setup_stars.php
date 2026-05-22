<?php
require_once 'config.php';

$conn = getDBConnection();

// Create user_progress table
$sql = "CREATE TABLE IF NOT EXISTS user_progress (
    user_id INT NOT NULL,
    level_number INT NOT NULL,
    stars INT DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, level_number),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
)";

if ($conn->query($sql) === TRUE) {
    echo "Table 'user_progress' created successfully or already exists.";
} else {
    echo "Error creating table: " . $conn->error;
}

$conn->close();
?>
