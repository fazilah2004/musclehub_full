<?php
header('Content-Type: application/json');
require 'config.php';

// Simple test to verify database connectivity and schema
$response = array("success" => false, "message" => "");

try {
    // Get all users
    $stmt = $pdo->prepare("SELECT id, username, email FROM users");
    $stmt->execute();
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    $response['success'] = true;
    $response['message'] = 'Database test successful';
    $response['users'] = $users;
    $response['user_count'] = count($users);
} catch (PDOException $e) {
    $response['message'] = 'Database error: ' . $e->getMessage();
}

echo json_encode($response);
?>
