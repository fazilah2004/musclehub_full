<?php

header('Content-Type: application/json');
require 'config.php';

$response = ["success" => false, "message" => ""];

// Decode JSON input
$input = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = $input['username'] ?? '';
    $email = $input['email'] ?? '';
    $password = $input['password'] ?? '';

    if (empty($username) || empty($email) || empty($password)) {
        $response['message'] = 'All fields are required.';
        echo json_encode($response);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $response['message'] = 'Invalid email format.';
        echo json_encode($response);
        exit;
    }

    // Check if email is @gmail.com only
    if (!preg_match('/@gmail\.com$/', $email)) {
        $response['message'] = 'Only @gmail.com email addresses are allowed.';
        echo json_encode($response);
        exit;
    }

    // Check if password has at least 6 characters
    if (strlen($password) < 6) {
        $response['message'] = 'Password must be at least 6 characters.';
        echo json_encode($response);
        exit;
    }

    // Check if password contains only letters and numbers (no dots, symbols, or special characters)
    if (!preg_match('/^[a-zA-Z0-9]{6,}$/', $password)) {
        $response['message'] = 'Password must contain only letters and numbers, no dots or special characters.';
        echo json_encode($response);
        exit;
    }

    // Check if first character of password is a letter
    if (!preg_match('/^[a-zA-Z]/', $password)) {
        $response['message'] = 'Password must start with a letter.';
        echo json_encode($response);
        exit;
    }

    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    try {
        $stmt = $pdo->prepare("INSERT INTO users (username, email, password) VALUES (:username, :email, :password)");
        $stmt->execute([
            ':username' => $username,
            ':email' => $email,
            ':password' => $hashedPassword
        ]);

        $response['success'] = true;
        $response['message'] = 'Signup successful!';
    } catch (PDOException $e) {
        if ($e->getCode() == 23000) {
            // Check which field is duplicate
            if (strpos($e->getMessage(), 'email') !== false) {
                $response['message'] = 'Email already exists.';
            } elseif (strpos($e->getMessage(), 'username') !== false) {
                $response['message'] = 'Username already exists.';
            } else {
                $response['message'] = 'This user already exists.';
            }
        } else {
            $response['message'] = 'Database error: ' . $e->getMessage();
        }
    }
} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);

?>