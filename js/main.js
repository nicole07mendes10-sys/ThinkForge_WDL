function analyze() {
    const decisionName = $("#decisionName").val().trim();
    const reward = $("#rewardLevel").val();
    const timeframe = $("#timeframe").val();
    const effort = $("#effortLevel").val();
    const risk = $("#riskLevel").val();

    if (!decisionName || !reward || !timeframe || !effort || !risk) {
        alert("Please fill in all fields before analyzing.");
        return;
    }

    const data = {
        name: decisionName,
        reward: reward,
        timeframe: timeframe,
        effort: effort,
        risk: risk
    };

    let score = 50;

    if (data.reward === "high") score += 35;
    else if (data.reward === "medium") score += 15;
    else if (data.reward === "low") score -= 10;

    if (data.risk === "high") score -= 30;
    else if (data.risk === "medium") score -= 5;
    else if (data.risk === "low") score += 10;

    if (data.effort === "high" && data.reward === "low") score -= 15;
    if (data.effort === "low" && data.reward === "high") score += 15;

    if (data.timeframe === "long" && data.effort === "high" && data.reward !== "high") {
        score -= 10;
    }

    if (score > 100) score = 100;
    if (score < 0) score = 0;

    data.score = score;
    data.confidence = score;

    if (score >= 75) {
        data.badge = "safe";
        data.result = "Safe: This choice represents a highly strategic move with excellent risk-to-reward metrics.";
    } else if (score >= 45) {
        data.badge = "balanced";
        data.result = "Balanced: A balanced approach. There are risks involved, but the potential payoff makes it a viable option.";
    } else {
        data.badge = "risky";
        data.result = "Risk: The systemic risks and effort heavily outweigh the projected benefits.";
    }

    localStorage.setItem("decisionResult", JSON.stringify(data));
    localStorage.removeItem("decisionSaved");

    saveDecision(data)
        .always(function() {
            window.location.href = "result.html";
        });
}

function saveDecision(data) {
    return $.ajax({
        url: "php/saveDecision.php",
        method: "POST",
        contentType: "application/json",
        dataType: "json",
        data: JSON.stringify(data)
    }).done(function(response) {
        if (response && response.status === "success") {
            localStorage.setItem("decisionSaved", "true");
        }
    }).fail(function(xhr) {
        console.error("Failed to save decision:", xhr.responseText || xhr.statusText);
    });
}

function calculateResult() {
    const dataStr = localStorage.getItem("decisionResult");
    if (!dataStr) {
        window.location.href = "input.html";
        return;
    }

    const data = JSON.parse(dataStr);

    $("#result-title").text(data.name);
    $("#score-text").text(data.score);

    let badgeLabel = "";
    if (data.badge === "safe") badgeLabel = "Safe Decision";
    else if (data.badge === "balanced") badgeLabel = "Balanced Decision";
    else badgeLabel = "High Risk";

    $("#badge-container").html(`<span class="badge ${data.badge}">${badgeLabel}</span>`);
    $("#verdict-text").text(data.result);

    if (localStorage.getItem("decisionSaved") !== "true") {
        saveDecision(data);
    }
}

function loadHistory() {
    const $container = $("#history-container");
    if (!$container.length) {
        return;
    }

    $.ajax({
        url: "php/getHistory.php",
        method: "GET",
        dataType: "json"
    }).done(function(history) {
        if (!Array.isArray(history) || history.length === 0) {
            $container.html(`
                <div class="history-empty">
                    <h3>No saved decisions yet</h3>
                    <p>Run an analysis and it will appear here.</p>
                </div>
            `);
            return;
        }

        const cards = history.map(function(item) {
            const badgeClass = item.badge || "balanced";
            const score = item.score ?? 0;
            const title = escapeHtml(item.name || "Untitled Decision");
            const result = escapeHtml(item.result || "No summary available yet.");
            const risk = formatLabel(item.risk);
            const effort = formatLabel(item.effort);
            const reward = formatLabel(item.reward);
            const timeframe = formatLabel(item.timeframe);
            const date = formatDate(item.date);

            return `
                <article class="history-card ${badgeClass}">
                    <div class="history-top">
                        <span class="badge ${badgeClass}">${formatBadgeLabel(badgeClass)}</span>
                        <span class="history-score">${score}/100</span>
                    </div>
                    <h3>${title}</h3>
                    <p>${result}</p>
                    <div class="history-meta">
                        <span>Risk: ${risk}</span>
                        <span>Effort: ${effort}</span>
                        <span>Reward: ${reward}</span>
                        <span>Timeframe: ${timeframe}</span>
                    </div>
                    <div class="history-date">${date}</div>
                </article>
            `;
        }).join("");

        $container.html(cards);
    }).fail(function(xhr) {
        console.error("Failed to load history:", xhr.responseText || xhr.statusText);
        $container.html(`
            <div class="history-empty">
                <h3>History could not be loaded</h3>
                <p>Please check the database connection and try again.</p>
            </div>
        `);
    });
}

function formatBadgeLabel(badge) {
    if (badge === "safe") return "Safe Decision";
    if (badge === "risky") return "High Risk";
    return "Balanced Decision";
}

function formatLabel(value) {
    if (!value) {
        return "Not set";
    }

    return value.charAt(0).toUpperCase() + value.slice(1);
}

function formatDate(value) {
    if (!value) {
        return "Unknown date";
    }

    const parsed = new Date(value.replace(" ", "T"));
    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
