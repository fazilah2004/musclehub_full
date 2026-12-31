<?php
header('Content-Type: application/json');
require 'config.php';

$response = array("success" => false, "message" => "");

try {
    // First, get all users
    $allStmt = $pdo->prepare("SELECT id, username, email FROM users ORDER BY id");
    $allStmt->execute();
    $allUsers = $allStmt->fetchAll(PDO::FETCH_ASSOC);
    $response['all_users'] = $allUsers;
    $response['total_users'] = count($allUsers);
    
    // Use the first user in database for testing (usually ID 8 based on your data)
    $test_id = 8; // fazilahamed
    
    // Check if user exists
    $stmt = $pdo->prepare("SELECT id, username, email FROM users WHERE id = ?");
    $stmt->execute(array($test_id));
    
    if ($stmt->rowCount() > 0) {
        $before = $stmt->fetch(PDO::FETCH_ASSOC);
        $response['before'] = $before;
        $response['test_user_id'] = $test_id;
        
        // Update user
        $test_username = "test_" . time();
        $test_email = "test_" . time() . "@example.com";
        
        $updateStmt = $pdo->prepare("UPDATE users SET username = ?, email = ? WHERE id = ?");
        $updateStmt->execute(array($test_username, $test_email, $test_id));
        $rowsAffected = $updateStmt->rowCount();
        $response['rows_affected'] = $rowsAffected;
        
        // Verify update
        $stmt = $pdo->prepare("SELECT id, username, email FROM users WHERE id = ?");
        $stmt->execute(array($test_id));
        $after = $stmt->fetch(PDO::FETCH_ASSOC);
        $response['after'] = $after;
        
        $response['success'] = true;
        $response['message'] = 'Database test successful';
        $response['update_worked'] = ($after['username'] === $test_username && $after['email'] === $test_email);
        $response['instruction'] = 'To test the app, login with one of the users shown in all_users above';
    } else {
        $response['message'] = 'User ID ' . $test_id . ' not found!';
        $response['success'] = false;
    }
    
} catch (PDOException $e) {
    $response['message'] = 'Database error: ' . $e->getMessage();
    $response['success'] = false;
}

echo json_encode($response, JSON_PRETTY_PRINT);
?>
