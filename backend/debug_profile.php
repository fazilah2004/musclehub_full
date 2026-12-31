<?php
header("Content-Type: application/json");
require "config.php";

// Get the POST data
$id = isset($_POST["id"]) ? $_POST["id"] : (isset($_GET["id"]) ? $_GET["id"] : "");
$email = isset($_POST["email"]) ? $_POST["email"] : (isset($_GET["email"]) ? $_GET["email"] : "");

$response = array("debug" => array());

if (!empty($id)) {
    // Check current user's email
    $stmt = $pdo->prepare("SELECT id, username, email FROM users WHERE id = ?");
    $stmt->execute(array($id));
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
    $response["debug"]["current_user"] = $user;
}

if (!empty($email)) {
    // Check if email exists elsewhere
    $stmt = $pdo->prepare("SELECT id, username, email FROM users WHERE email = ?");
    $stmt->execute(array($email));
    $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $response["debug"]["email_search_results"] = $results;
}

// List all users
$stmt = $pdo->prepare("SELECT id, username, email FROM users");
$stmt->execute();
$allUsers = $stmt->fetchAll(PDO::FETCH_ASSOC);
$response["debug"]["all_users"] = $allUsers;

echo json_encode($response);
?>
