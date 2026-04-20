<?php
require 'db.php';

header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid input data."]);
    $conn->close();
    exit;
}

$columns = [];
$columnResult = $conn->query("SHOW COLUMNS FROM decisions");
if ($columnResult) {
    while ($row = $columnResult->fetch_assoc()) {
        $columns[] = $row['Field'];
    }
}

$titleColumn = in_array('title', $columns, true) ? 'title' : 'name';
$createdAtColumn = in_array('created_at', $columns, true) ? 'created_at' : null;

$title = isset($data['name']) ? trim($data['name']) : 'Unnamed Decision';
$risk = isset($data['risk']) ? trim($data['risk']) : '';
$effort = isset($data['effort']) ? trim($data['effort']) : '';
$reward = isset($data['reward']) ? trim($data['reward']) : '';
$timeframe = isset($data['timeframe']) ? trim($data['timeframe']) : '';
$reversibility = isset($data['reversibility']) ? trim($data['reversibility']) : '';
$score = isset($data['score']) ? (int)$data['score'] : 50;
$badge = isset($data['badge']) ? trim($data['badge']) : 'balanced';
$result = isset($data['result']) ? trim($data['result']) : '';
$confidence = isset($data['confidence']) ? (int)$data['confidence'] : 0;

$insertColumns = [$titleColumn, 'risk', 'effort', 'reward', 'timeframe', 'reversibility', 'score', 'badge', 'result', 'confidence'];
$placeholders = implode(', ', array_fill(0, count($insertColumns), '?'));

if ($createdAtColumn) {
    $insertColumns[] = $createdAtColumn;
}

$columnSql = implode(', ', $insertColumns);
$valueSql = $createdAtColumn ? $placeholders . ', NOW()' : $placeholders;

$sql = "INSERT INTO decisions ($columnSql) VALUES ($valueSql)";
$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Prepare failed: " . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param(
    'ssssssissi',
    $title,
    $risk,
    $effort,
    $reward,
    $timeframe,
    $reversibility,
    $score,
    $badge,
    $result,
    $confidence
);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Decision saved successfully."]);
} else {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Error: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
