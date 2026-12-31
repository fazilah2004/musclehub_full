<?php

header('Content-Type: application/json');
require 'config.php';

$response = ["success" => false, "message" => ""];

// Decode JSON input
$input = json_decode(file_get_contents('php://input'), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = $input['email'] ?? '';
    $new_password = $input['new_password'] ?? '';
    $confirm_password = $input['confirm_password'] ?? '';

    // Validation
    if (empty($email) || empty($new_password) || empty($confirm_password)) {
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
    if (strlen($new_password) < 6) {
        $response['message'] = 'Password must be at least 6 characters.';
        echo json_encode($response);
        exit;
    }

    // Check if password contains only letters and numbers (no dots, symbols, or special characters)
    if (!preg_match('/^[a-zA-Z0-9]{6,}$/', $new_password)) {
        $response['message'] = 'Password must contain only letters and numbers, no dots or special characters.';
        echo json_encode($response);
        exit;
    }

    // Check if first character of password is a letter
    if (!preg_match('/^[a-zA-Z]/', $new_password)) {
        $response['message'] = 'Password must start with a letter.';
        echo json_encode($response);
        exit;
    }

    if ($new_password !== $confirm_password) {
        $response['message'] = 'Passwords do not match.';
        echo json_encode($response);
        exit;
    }

    try {
        // Check if email exists
        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = :email");
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user) {
            $response['message'] = 'Email not found.';
            echo json_encode($response);
            exit;
        }

        // Hash and update password
        $hashedPassword = password_hash($new_password, PASSWORD_BCRYPT);
        
        $updateStmt = $pdo->prepare("UPDATE users SET password = :password WHERE email = :email");
        $updateStmt->execute([
            ':password' => $hashedPassword,
            ':email' => $email
        ]);

        $response['success'] = true;
        $response['message'] = 'Password reset successfully!';
    } catch (PDOException $e) {
        $response['message'] = 'Database error: ' . $e->getMessage();
    }
} else {
    $response['message'] = 'Invalid request method.';
}

echo json_encode($response);

?>
