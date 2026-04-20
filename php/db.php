<?php
// Simple database connection for ThinkForge
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "decision_db"; // MUST use the existing database

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Modify existing table 'decisions' to ensure we have the columns we need for the gamified UI.
// Suppress errors if columns already exist.
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS risk VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS effort VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS reward VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS timeframe VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS reversibility VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS score INT");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS badge VARCHAR(50)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS result VARCHAR(255)");
$conn->query("ALTER TABLE decisions ADD COLUMN IF NOT EXISTS confidence INT");

?>