<?php

header('Content-Type: application/json');
require 'config.php';

$response = ["success" => false, "message" => "", "data" => null];

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    $response['message'] = 'Only GET method allowed';
    echo json_encode($response);
    http_response_code(405);
    exit;
}

// Get user ID or email from query parameters
$userId = $_GET['id'] ?? null;
$userEmail = $_GET['email'] ?? null;
$username = $_GET['username'] ?? null;

// Validate that at least one identifier is provided
if (empty($userId) && empty($userEmail) && empty($username)) {
    $response['message'] = 'User ID, email, or username is required';
    echo json_encode($response);
    http_response_code(400);
    exit;
}

try {
    $query = "SELECT id, username, email, password, profile_image, created_at FROM users WHERE ";
    $params = [];

    if (!empty($userId)) {
        $query .= "id = :id";
        $params[':id'] = $userId;
    } elseif (!empty($userEmail)) {
        $query .= "email = :email";
        $params[':email'] = $userEmail;
    } elseif (!empty($username)) {
        $query .= "username = :username";
        $params[':username'] = $username;
    }

    $stmt = $pdo->prepare($query);
    $stmt->execute($params);

    if ($stmt->rowCount() > 0) {
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        $response['success'] = true;
        $response['message'] = 'Profile fetched successfully';
        $response['data'] = $user;
        http_response_code(200);
    } else {
        $response['message'] = 'User not found';
        http_response_code(404);
    }
} catch (PDOException $e) {
    $response['message'] = 'Database error: ' . $e->getMessage();
    http_response_code(500);
}

echo json_encode($response);

?>
