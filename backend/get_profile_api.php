<?php

header('Content-Type: application/json');
require 'config.php';

$response = ["success" => false, "message" => "", "user" => null];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Only POST method allowed';
    echo json_encode($response);
    exit;
}

// Get user ID from POST form data or JSON body
$id = $_POST['id'] ?? '';

// If not in POST, try JSON body
if (empty($id)) {
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true);
    $id = $input['id'] ?? '';
    error_log("Get Profile API: Raw input = " . $rawInput);
}

if (empty($id)) {
    $response['message'] = 'User ID is required';
    echo json_encode($response);
    exit;
}

try {
    $stmt = $pdo->prepare(
        "SELECT id, username, email, profile_image FROM users WHERE id = ?"
    );
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        $response['success'] = true;
        $response['message'] = 'User profile retrieved successfully';
        $response['user'] = $user;
        
        error_log("Get Profile API: Retrieved user ID=" . $id . ", username=" . $user['username'] . ", email=" . $user['email']);
    } else {
        $response['message'] = 'User not found';
        error_log("Get Profile API: User ID=" . $id . " not found in database");
    }
} catch (PDOException $e) {
    $response['message'] = 'Database error: ' . $e->getMessage();
    error_log("Get Profile API Error: " . $e->getMessage());
}

echo json_encode($response);
?>
