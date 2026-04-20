<?php
require 'db.php';
header('Content-Type: application/json');

$sql = "SELECT * FROM decisions ORDER BY id DESC";
$result = $conn->query($sql);

$history = [];

if ($result && $result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $history[] = [
            "name" => isset($row["title"]) && $row["title"] !== "" ? $row["title"] : (isset($row["name"]) ? $row["name"] : "Unnamed"),
            "risk" => isset($row["risk"]) ? $row["risk"] : "unknown",
            "effort" => isset($row["effort"]) ? $row["effort"] : "unknown",
            "reward" => isset($row["reward"]) ? $row["reward"] : "unknown",
            "timeframe" => isset($row["timeframe"]) ? $row["timeframe"] : "unknown",
            "score" => isset($row["score"]) ? $row["score"] : 0,
            "badge" => isset($row["badge"]) ? $row["badge"] : "balanced",
            "result" => isset($row["result"]) ? $row["result"] : "",
            "confidence" => isset($row["confidence"]) ? $row["confidence"] : 0,
            "date" => isset($row["reg_date"]) ? $row["reg_date"] : (isset($row["created_at"]) ? $row["created_at"] : date('Y-m-d H:i:s'))
        ];
    }
}

echo json_encode($history);

$conn->close();
?>
