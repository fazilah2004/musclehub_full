<?php

header('Content-Type: application/json');
require 'config.php';

$response = ["success" => false, "message" => ""];

// Decode JSON input
$input = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $input['email'] ?? '';
    $password = $input['password'] ?? '';

    if (!is_string($email) || !is_string($password) || empty($email) || empty($password)) {
        $response['message'] = 'Email and password are required.';
        echo json_encode($response);
        exit;
    }

    // Check if email is @gmail.com only
    if (!preg_match('/@gmail\.com$/', $email)) {
        $response['message'] = 'Only @gmail.com email addresses are allowed.';
        echo json_encode($response);
        exit;
    }

    try {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = :email");
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user && password_verify($password, $user['password'])) {
            $response['success'] = true;
            $response['message'] = 'Login successful!';
            $response['userId'] = (string)$user['id'];
            $response['userName'] = $user['username'];
            $response['userEmail'] = $user['email'];
        } else {
            $response['message'] = 'Invalid email or password.';
        }
    } catch (PDOException $e) {
        $response['message'] = 'Database error: ' . $e->getMessage();
    }
} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);

?>