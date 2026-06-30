let dashboardData = null;

const chartColors = ["#ff8a1f", "#20a4f3", "#ffd166", "#2dd4bf", "#ff4d6d", "#9b5de5", "#00bbf9", "#f15bb5"];

const chartLayout = {
  paper_bgcolor: "rgba(0,0,0,0)",
  plot_bgcolor: "rgba(0,0,0,0)",
  font: {
    color: "#f8fafc",
    family: "Inter, Arial, sans-serif"
  },
  margin: {
    l: 55,
    r: 20,
    t: 20,
    b: 70
  },
  xaxis: {
    gridcolor: "rgba(255,255,255,0.08)",
    zerolinecolor: "rgba(255,255,255,0.12)"
  },
  yaxis: {
    gridcolor: "rgba(255,255,255,0.08)",
    zerolinecolor: "rgba(255,255,255,0.12)"
  }
};

const chartConfig = {
  responsive: true,
  displayModeBar: false
};

document.addEventListener("DOMContentLoaded", function () {
  loadDashboardData();
  setupScrollButton();
});

function loadDashboardData() {
  if (window.DASHBOARD_DATA) {
    dashboardData = window.DASHBOARD_DATA;
    startDashboard();
    return;
  }

  fetch("data/dashboard.json")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      dashboardData = data;
      startDashboard();
    })
    .catch(function () {
      hideLoader();
      alert("Dashboard data could not be loaded. Run python/preprocess.py or open the website with a local server.");
    });
}

function startDashboard() {
  updateSummaryCards();
  createCharts();
  fillTeamDropdown();
  fillPlayerDropdown();
  setupSearch();
  hideLoader();
}

function hideLoader() {
  const loader = document.getElementById("loader");
  loader.classList.add("hidden");
}

function updateSummaryCards() {
  document.getElementById("totalMatches").textContent = dashboardData.summary.total_matches.toLocaleString();
  document.getElementById("totalTeams").textContent = dashboardData.summary.total_teams.toLocaleString();
  document.getElementById("totalPlayers").textContent = dashboardData.summary.total_players.toLocaleString();
  document.getElementById("totalSeasons").textContent = dashboardData.summary.total_seasons.toLocaleString();
}

function createCharts() {
  createBarChart("matchesPerSeasonChart", dashboardData.charts.matches_per_season.labels, dashboardData.charts.matches_per_season.values, "Season", "Matches");
  createBarChart("teamWinsChart", dashboardData.charts.matches_won_by_team.labels, dashboardData.charts.matches_won_by_team.values, "Team", "Wins");
  createHorizontalBarChart("topRunScorersChart", dashboardData.charts.top_run_scorers.labels, dashboardData.charts.top_run_scorers.values, "Runs");
  createHorizontalBarChart("topWicketTakersChart", dashboardData.charts.top_wicket_takers.labels, dashboardData.charts.top_wicket_takers.values, "Wickets");
  createHorizontalBarChart("playerAwardsChart", dashboardData.charts.player_of_match_awards.labels, dashboardData.charts.player_of_match_awards.values, "Awards");
  createPieChart("teamWinPercentageChart", dashboardData.charts.team_win_percentage.labels, dashboardData.charts.team_win_percentage.values);
  createHighestScoresChart();
  createLineChart("runsPerSeasonChart", dashboardData.charts.runs_by_season.labels, dashboardData.charts.runs_by_season.values);
  createHorizontalBarChart("topVenuesChart", dashboardData.charts.top_venues.labels, dashboardData.charts.top_venues.values, "Matches");
  createPieChart("tossDecisionChart", dashboardData.charts.toss_decision_distribution.labels, dashboardData.charts.toss_decision_distribution.values);
}

function createBarChart(elementId, labels, values, xTitle, yTitle) {
  const data = [{
    x: labels,
    y: values,
    type: "bar",
    marker: {
      color: values.map(function (value, index) {
        return chartColors[index % chartColors.length];
      })
    },
    hovertemplate: "%{x}<br>" + yTitle + ": %{y}<extra></extra>"
  }];

  const layout = Object.assign({}, chartLayout, {
    xaxis: Object.assign({}, chartLayout.xaxis, { title: xTitle }),
    yaxis: Object.assign({}, chartLayout.yaxis, { title: yTitle })
  });

  Plotly.newPlot(elementId, data, layout, chartConfig);
}

function createHorizontalBarChart(elementId, labels, values, valueTitle) {
  const reversedLabels = labels.slice().reverse();
  const reversedValues = values.slice().reverse();

  const data = [{
    x: reversedValues,
    y: reversedLabels,
    type: "bar",
    orientation: "h",
    marker: {
      color: reversedValues.map(function (value, index) {
        return chartColors[index % chartColors.length];
      })
    },
    hovertemplate: "%{y}<br>" + valueTitle + ": %{x}<extra></extra>"
  }];

  const layout = Object.assign({}, chartLayout, {
    margin: {
      l: 145,
      r: 20,
      t: 20,
      b: 45
    },
    xaxis: Object.assign({}, chartLayout.xaxis, { title: valueTitle }),
    yaxis: Object.assign({}, chartLayout.yaxis, { automargin: true })
  });

  Plotly.newPlot(elementId, data, layout, chartConfig);
}

function createPieChart(elementId, labels, values) {
  const data = [{
    labels: labels,
    values: values,
    type: "pie",
    hole: 0.45,
    marker: {
      colors: chartColors
    },
    textinfo: "label+percent",
    hovertemplate: "%{label}<br>%{value}<extra></extra>"
  }];

  const layout = Object.assign({}, chartLayout, {
    margin: {
      l: 20,
      r: 20,
      t: 20,
      b: 20
    },
    showlegend: false
  });

  Plotly.newPlot(elementId, data, layout, chartConfig);
}

function createLineChart(elementId, labels, values) {
  const data = [{
    x: labels,
    y: values,
    type: "scatter",
    mode: "lines+markers",
    line: {
      color: "#ff8a1f",
      width: 4
    },
    marker: {
      color: "#ffd166",
      size: 8
    },
    hovertemplate: "%{x}<br>Runs: %{y}<extra></extra>"
  }];

  const layout = Object.assign({}, chartLayout, {
    xaxis: Object.assign({}, chartLayout.xaxis, { title: "Season" }),
    yaxis: Object.assign({}, chartLayout.yaxis, { title: "Runs" })
  });

  Plotly.newPlot(elementId, data, layout, chartConfig);
}

function createHighestScoresChart() {
  const scoreData = dashboardData.charts.highest_team_scores;
  const labels = [];
  const values = [];

  for (let i = 0; i < scoreData.length; i++) {
    labels.push(scoreData[i].batting_team + " (" + scoreData[i].match_id + ")");
    values.push(scoreData[i].total_runs);
  }

  createHorizontalBarChart("highestScoresChart", labels, values, "Runs");
}

function fillTeamDropdown() {
  const teamSelect = document.getElementById("teamSelect");
  teamSelect.innerHTML = "";

  for (let i = 0; i < dashboardData.teams.length; i++) {
    const option = document.createElement("option");
    option.value = dashboardData.teams[i].team;
    option.textContent = dashboardData.teams[i].team;
    teamSelect.appendChild(option);
  }

  teamSelect.addEventListener("change", function () {
    showTeamDetails(teamSelect.value);
  });

  if (dashboardData.teams.length > 0) {
    showTeamDetails(dashboardData.teams[0].team);
  }
}

function showTeamDetails(teamName) {
  const teamMetrics = document.getElementById("teamMetrics");
  let selectedTeam = null;

  for (let i = 0; i < dashboardData.teams.length; i++) {
    if (dashboardData.teams[i].team === teamName) {
      selectedTeam = dashboardData.teams[i];
    }
  }

  if (!selectedTeam) {
    return;
  }

  teamMetrics.innerHTML =
    createMetricCard("Matches Played", selectedTeam.matches_played) +
    createMetricCard("Matches Won", selectedTeam.matches_won) +
    createMetricCard("Win Percentage", selectedTeam.win_percentage + "%") +
    createMetricCard("Highest Score", selectedTeam.highest_score) +
    createMetricCard("Lowest Score", selectedTeam.lowest_score);
}

function fillPlayerDropdown() {
  const playerSelect = document.getElementById("playerSelect");
  playerSelect.innerHTML = "";

  for (let i = 0; i < dashboardData.players.length; i++) {
    const option = document.createElement("option");
    option.value = dashboardData.players[i].player;
    option.textContent = dashboardData.players[i].player;
    playerSelect.appendChild(option);
  }

  playerSelect.addEventListener("change", function () {
    showPlayerDetails(playerSelect.value);
  });

  if (dashboardData.players.length > 0) {
    showPlayerDetails(dashboardData.players[0].player);
  }
}

function showPlayerDetails(playerName) {
  const playerMetrics = document.getElementById("playerMetrics");
  let selectedPlayer = null;

  for (let i = 0; i < dashboardData.players.length; i++) {
    if (dashboardData.players[i].player === playerName) {
      selectedPlayer = dashboardData.players[i];
    }
  }

  if (!selectedPlayer) {
    return;
  }

  playerMetrics.innerHTML =
    createMetricCard("Total Runs", selectedPlayer.total_runs) +
    createMetricCard("Total Sixes", selectedPlayer.total_sixes) +
    createMetricCard("Total Fours", selectedPlayer.total_fours) +
    createMetricCard("Strike Rate", selectedPlayer.strike_rate) +
    createMetricCard("Awards", selectedPlayer.awards);
}

function createMetricCard(label, value) {
  return '<article class="metric-card"><span>' + label + '</span><strong>' + value + '</strong></article>';
}

function setupSearch() {
  const searchInput = document.getElementById("searchInput");

  searchInput.addEventListener("input", function () {
    showSearchResults(searchInput.value);
  });

  showSearchResults("");
}

function showSearchResults(searchText) {
  const resultsBox = document.getElementById("searchResults");
  const cleanSearchText = searchText.toLowerCase().trim();
  const results = [];

  if (cleanSearchText.length === 0) {
    resultsBox.innerHTML = '<div class="result-card"><span>Tip</span><h3>Start typing</h3><p>Search for any team or player from the IPL dataset.</p></div>';
    return;
  }

  for (let i = 0; i < dashboardData.teams.length; i++) {
    const team = dashboardData.teams[i];
    if (team.team.toLowerCase().includes(cleanSearchText)) {
      results.push({
        type: "Team",
        title: team.team,
        detail: team.matches_won + " wins from " + team.matches_played + " matches"
      });
    }
  }

  for (let i = 0; i < dashboardData.players.length; i++) {
    const player = dashboardData.players[i];
    if (player.player.toLowerCase().includes(cleanSearchText)) {
      results.push({
        type: "Player",
        title: player.player,
        detail: player.total_runs + " runs, " + player.total_sixes + " sixes, " + player.awards + " awards"
      });
    }
  }

  if (results.length === 0) {
    resultsBox.innerHTML = '<div class="result-card"><span>No Match</span><h3>No results found</h3><p>Try a different spelling or shorter search.</p></div>';
    return;
  }

  let html = "";
  const maxResults = Math.min(results.length, 12);

  for (let i = 0; i < maxResults; i++) {
    html += '<article class="result-card"><span>' + results[i].type + '</span><h3>' + results[i].title + '</h3><p>' + results[i].detail + '</p></article>';
  }

  resultsBox.innerHTML = html;
}

function setupScrollButton() {
  const scrollTopButton = document.getElementById("scrollTopButton");

  window.addEventListener("scroll", function () {
    if (window.scrollY > 400) {
      scrollTopButton.classList.add("show");
    } else {
      scrollTopButton.classList.remove("show");
    }
  });

  scrollTopButton.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}
