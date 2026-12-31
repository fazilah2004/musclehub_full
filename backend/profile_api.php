<?php

header("Content-Type: application/json");
require "config.php";

$response = array("success" => false, "message" => "");

// Upload directory
$uploadsDir = __DIR__ . "/uploads/profile_images/";
if (!is_dir($uploadsDir)) {
    mkdir($uploadsDir, 0777, true);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    $response["message"] = "Only POST method allowed";
    echo json_encode($response);
    exit;
}

// Read raw input once
$rawInput = file_get_contents('php://input');
error_log("Profile API Request: Raw input = " . $rawInput);

$id = isset($_POST["id"]) ? $_POST["id"] : (isset($_REQUEST["id"]) ? $_REQUEST["id"] : "");
$username = isset($_POST["full_name"]) ? $_POST["full_name"] : (isset($_POST["username"]) ? $_POST["username"] : (isset($_REQUEST["full_name"]) ? $_REQUEST["full_name"] : (isset($_REQUEST["username"]) ? $_REQUEST["username"] : "")));
$email = isset($_POST["email"]) ? $_POST["email"] : (isset($_REQUEST["email"]) ? $_REQUEST["email"] : "");

// If not in POST, try JSON body
if (empty($id) || empty($username) || empty($email)) {
    $input = json_decode($rawInput, true);
    if (!empty($input)) {
        $id = $id ?: ($input["id"] ?? "");
        $username = $username ?: ($input["full_name"] ?? ($input["username"] ?? ""));
        $email = $email ?: ($input["email"] ?? "");
    }
}

if (empty($id) || empty($username) || empty($email)) {
    $response["message"] = "ID, full_name/username and email are required";
    echo json_encode($response);
    exit;
}

$id = (string)$id;
$username = trim($username);
$email = trim($email);

try {
    // First, get the current user's email to compare
    $currentUserStmt = $pdo->prepare("SELECT id, email, username FROM users WHERE id = ?");
    $currentUserStmt->execute(array($id));
    $currentUser = $currentUserStmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$currentUser) {
        $response["message"] = "User not found with ID: " . $id;
        echo json_encode($response);
        exit;
    }
    
    // Only check for duplicate emails if the email is DIFFERENT from the current user's email
    if (strtolower($currentUser["email"]) !== strtolower($email)) {
        $checkStmt = $pdo->prepare("SELECT id, username, email FROM users WHERE email = ? AND id != ? LIMIT 1");
        $checkStmt->execute(array($email, $id));
        
        $conflictingUser = $checkStmt->fetch(PDO::FETCH_ASSOC);
        
        if ($conflictingUser) {
            $response["message"] = "Email already exists for another user";
            echo json_encode($response);
            exit;
        }
    }
} catch (PDOException $e) {
    $response["message"] = "Database error during email check: " . $e->getMessage();
    echo json_encode($response);
    exit;
}

$profileImage = null;

$fileField = isset($_FILES["profile_image"]) ? "profile_image" : (isset($_FILES["profile_picture"]) ? "profile_picture" : null);

if ($fileField && $_FILES[$fileField]["error"] === UPLOAD_ERR_OK) {
    $file = $_FILES[$fileField];
    $allowedTypes = array("image/jpeg", "image/png", "image/gif", "image/webp");

    if (!in_array($file["type"], $allowedTypes)) {
        $response["message"] = "Invalid image type";
        echo json_encode($response);
        exit;
    }

    if ($file["size"] > 5 * 1024 * 1024) {
        $response["message"] = "Image size must not exceed 5MB";
        echo json_encode($response);
        exit;
    }

    $ext = pathinfo($file["name"], PATHINFO_EXTENSION);
    $fileName = uniqid("profile_", true) . "." . $ext;
    $filePath = $uploadsDir . $fileName;

    if (!move_uploaded_file($file["tmp_name"], $filePath)) {
        $response["message"] = "Image upload failed";
        echo json_encode($response);
        exit;
    }

    $profileImage = "uploads/profile_images/" . $fileName;
}

try {
    if ($profileImage) {
        $stmt = $pdo->prepare("UPDATE users SET username = :username, email = :email, profile_image = :profile_image WHERE id = :id");
        $stmt->execute(array(":username" => $username, ":email" => $email, ":profile_image" => $profileImage, ":id" => $id));
    } else {
        $stmt = $pdo->prepare("UPDATE users SET username = :username, email = :email WHERE id = :id");
        $stmt->execute(array(":username" => $username, ":email" => $email, ":id" => $id));
    }

    $response["success"] = true;
    $response["message"] = "Profile updated successfully";
    if ($profileImage) {
        $response["profile_image"] = $profileImage;
    }
    
    // Verify the update by fetching the updated user
    $verifyStmt = $pdo->prepare("SELECT id, username, email FROM users WHERE id = ?");
    $verifyStmt->execute(array($id));
    $updatedUser = $verifyStmt->fetch(PDO::FETCH_ASSOC);
    
    error_log("Profile API: Updated user ID=" . $id . ", username=" . $username . ", email=" . $email);
    error_log("Profile API: Verified in DB: username=" . ($updatedUser['username'] ?? 'NOT FOUND') . ", email=" . ($updatedUser['email'] ?? 'NOT FOUND'));
    
    // Return the updated user data
    $response['user'] = $updatedUser;
} catch (PDOException $e) {
    $response["message"] = "Database error: " . $e->getMessage();
    error_log("Profile API Error: " . $e->getMessage());
}

echo json_encode($response);
?>
