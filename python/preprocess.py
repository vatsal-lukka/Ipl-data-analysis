import json
import os

import numpy as np
import pandas as pd


# This script reads the raw IPL CSV files, creates useful dashboard statistics,
# and saves all processed values into website/data/dashboard.json.


print("Starting IPL data preprocessing...")

# Create paths that work from the main project folder.
project_folder = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
matches_file = os.path.join(project_folder, "data", "matches.csv")
deliveries_file = os.path.join(project_folder, "data", "deliveries.csv")
output_folder = os.path.join(project_folder, "website", "data")
json_file = os.path.join(output_folder, "dashboard.json")
javascript_data_file = os.path.join(output_folder, "dashboard-data.js")

os.makedirs(output_folder, exist_ok=True)

# Load the two CSV files.
matches = pd.read_csv(matches_file)
deliveries = pd.read_csv(deliveries_file)

# Remove duplicate rows so repeated records do not affect the analysis.
matches = matches.drop_duplicates()
deliveries = deliveries.drop_duplicates()

# Replace missing text values with clear labels.
matches = matches.fillna("Unknown")
deliveries = deliveries.fillna("Unknown")

# Make sure number columns are stored as numbers.
number_columns = ["batsman_runs", "extra_runs", "total_runs", "is_wicket"]
for column_name in number_columns:
    deliveries[column_name] = pd.to_numeric(deliveries[column_name], errors="coerce").fillna(0)

# Create a simple list of all teams and all players.
team_values = pd.concat([matches["team1"], matches["team2"], matches["winner"]])
team_values = team_values[team_values != "Unknown"]
all_teams = sorted(team_values.dropna().unique().tolist())

player_values = pd.concat([deliveries["batter"], deliveries["bowler"], deliveries["non_striker"]])
player_values = player_values[player_values != "Unknown"]
all_players = sorted(player_values.dropna().unique().tolist())

# Basic summary numbers.
total_matches = int(matches["id"].nunique())
total_teams = int(len(all_teams))
total_players = int(len(all_players))
total_seasons = int(matches["season"].nunique())

# Match level statistics.
matches_per_season = matches.groupby("season")["id"].count().sort_index()
matches_won_by_team = matches[matches["winner"] != "Unknown"].groupby("winner")["id"].count().sort_values(ascending=False)
toss_wins = matches[matches["toss_winner"] != "Unknown"].groupby("toss_winner")["id"].count().sort_values(ascending=False)
player_of_match_awards = matches[matches["player_of_match"] != "Unknown"].groupby("player_of_match")["id"].count().sort_values(ascending=False).head(10)
top_venues = matches[matches["venue"] != "Unknown"].groupby("venue")["id"].count().sort_values(ascending=False).head(10)

# Umpire counts from both umpire columns.
umpires = pd.concat([matches["umpire1"], matches["umpire2"]])
umpires = umpires[umpires != "Unknown"]
top_umpires = umpires.value_counts().head(10)

# Batting statistics.
batting_stats = deliveries.groupby("batter").agg(
    total_runs=("batsman_runs", "sum"),
    balls_faced=("batsman_runs", "count"),
    total_sixes=("batsman_runs", lambda values: int((values == 6).sum())),
    total_fours=("batsman_runs", lambda values: int((values == 4).sum()))
).reset_index()

batting_stats["strike_rate"] = np.where(
    batting_stats["balls_faced"] > 0,
    batting_stats["total_runs"] / batting_stats["balls_faced"] * 100,
    0
)

top_run_scorers = batting_stats.sort_values("total_runs", ascending=False).head(10)
most_sixes = batting_stats.sort_values("total_sixes", ascending=False).head(10)
most_fours = batting_stats.sort_values("total_fours", ascending=False).head(10)

# Bowling wicket statistics. Run outs are not counted as bowler wickets.
bowler_wicket_kinds = deliveries[
    (deliveries["is_wicket"] == 1)
    & (deliveries["dismissal_kind"] != "run out")
    & (deliveries["dismissal_kind"] != "retired hurt")
    & (deliveries["dismissal_kind"] != "retired out")
    & (deliveries["dismissal_kind"] != "obstructing the field")
]
top_wicket_takers = bowler_wicket_kinds.groupby("bowler")["is_wicket"].sum().sort_values(ascending=False).head(10)

# Team innings scores.
innings_scores = deliveries.groupby(["match_id", "inning", "batting_team"])["total_runs"].sum().reset_index()
highest_team_scores = innings_scores.sort_values("total_runs", ascending=False).head(10)
lowest_team_scores = innings_scores[innings_scores["total_runs"] > 0].sort_values("total_runs", ascending=True).head(10)

# Runs by season.
match_season_data = matches[["id", "season"]].rename(columns={"id": "match_id"})
deliveries_with_season = deliveries.merge(match_season_data, on="match_id", how="left")
runs_by_season = deliveries_with_season.groupby("season")["total_runs"].sum().sort_index()

# Toss decision distribution.
toss_decisions = matches[matches["toss_decision"] != "Unknown"].groupby("toss_decision")["id"].count().sort_values(ascending=False)

# Wins batting first vs chasing.
wins_batting_first = int(matches[matches["result"] == "runs"].shape[0])
wins_chasing = int(matches[matches["result"] == "wickets"].shape[0])
wins_other = int(total_matches - wins_batting_first - wins_chasing)

# Average first innings score.
first_innings_scores = innings_scores[innings_scores["inning"] == 1]
average_first_innings_score = round(float(first_innings_scores["total_runs"].mean()), 2)

# Team win percentage and team analysis data.
team_analysis = []
for team in all_teams:
    played_matches = matches[(matches["team1"] == team) | (matches["team2"] == team)]
    won_matches = matches[matches["winner"] == team]
    team_scores = innings_scores[innings_scores["batting_team"] == team]

    matches_played = int(played_matches.shape[0])
    matches_won = int(won_matches.shape[0])

    if matches_played > 0:
        win_percentage = round((matches_won / matches_played) * 100, 2)
    else:
        win_percentage = 0

    if team_scores.shape[0] > 0:
        highest_score = int(team_scores["total_runs"].max())
        lowest_score = int(team_scores[team_scores["total_runs"] > 0]["total_runs"].min())
    else:
        highest_score = 0
        lowest_score = 0

    team_analysis.append({
        "team": team,
        "matches_played": matches_played,
        "matches_won": matches_won,
        "win_percentage": win_percentage,
        "highest_score": highest_score,
        "lowest_score": lowest_score
    })

team_win_percentage = {}
for team_item in team_analysis:
    team_win_percentage[team_item["team"]] = team_item["win_percentage"]

# Player analysis data.
award_counts = matches[matches["player_of_match"] != "Unknown"]["player_of_match"].value_counts()
bowler_wickets = bowler_wicket_kinds.groupby("bowler")["is_wicket"].sum()

player_analysis = []
for index, row in batting_stats.iterrows():
    player_name = row["batter"]

    if player_name in award_counts.index:
        awards = int(award_counts[player_name])
    else:
        awards = 0

    if player_name in bowler_wickets.index:
        wickets = int(bowler_wickets[player_name])
    else:
        wickets = 0

    player_analysis.append({
        "player": player_name,
        "total_runs": int(row["total_runs"]),
        "total_sixes": int(row["total_sixes"]),
        "total_fours": int(row["total_fours"]),
        "strike_rate": round(float(row["strike_rate"]), 2),
        "awards": awards,
        "wickets": wickets
    })

# Helper style conversions are written in a clear way for beginners.
def series_to_labels_values(series_data):
    labels = []
    values = []

    for label, value in series_data.items():
        labels.append(str(label))
        values.append(int(value))

    return {
        "labels": labels,
        "values": values
    }


def dataframe_to_records(dataframe):
    records = dataframe.to_dict(orient="records")

    for record in records:
        for key in record:
            value = record[key]
            if isinstance(value, np.integer):
                record[key] = int(value)
            elif isinstance(value, np.floating):
                record[key] = float(value)

    return records


# Put every dashboard value into one dictionary.
dashboard_data = {
    "summary": {
        "total_matches": total_matches,
        "total_teams": total_teams,
        "total_players": total_players,
        "total_seasons": total_seasons,
        "average_first_innings_score": average_first_innings_score
    },
    "charts": {
        "matches_per_season": series_to_labels_values(matches_per_season),
        "matches_won_by_team": series_to_labels_values(matches_won_by_team),
        "toss_wins": series_to_labels_values(toss_wins),
        "top_run_scorers": {
            "labels": top_run_scorers["batter"].tolist(),
            "values": top_run_scorers["total_runs"].astype(int).tolist()
        },
        "top_wicket_takers": series_to_labels_values(top_wicket_takers),
        "player_of_match_awards": series_to_labels_values(player_of_match_awards),
        "team_win_percentage": {
            "labels": list(team_win_percentage.keys()),
            "values": list(team_win_percentage.values())
        },
        "highest_team_scores": dataframe_to_records(highest_team_scores),
        "lowest_team_scores": dataframe_to_records(lowest_team_scores),
        "most_sixes": dataframe_to_records(most_sixes[["batter", "total_sixes"]]),
        "most_fours": dataframe_to_records(most_fours[["batter", "total_fours"]]),
        "runs_by_season": series_to_labels_values(runs_by_season),
        "wins_batting_first_vs_chasing": {
            "labels": ["Batting First", "Chasing", "Other"],
            "values": [wins_batting_first, wins_chasing, wins_other]
        },
        "top_venues": series_to_labels_values(top_venues),
        "top_umpires": series_to_labels_values(top_umpires),
        "toss_decision_distribution": series_to_labels_values(toss_decisions)
    },
    "teams": team_analysis,
    "players": player_analysis,
    "lists": {
        "teams": all_teams,
        "players": all_players
    }
}

# Save JSON for hosting and for the website.
with open(json_file, "w", encoding="utf-8") as file:
    json.dump(dashboard_data, file, indent=2)

# Save a JavaScript copy too. This helps the site work when index.html is opened
# directly from the computer, because some browsers block local JSON fetches.
with open(javascript_data_file, "w", encoding="utf-8") as file:
    file.write("window.DASHBOARD_DATA = ")
    json.dump(dashboard_data, file, indent=2)
    file.write(";")

print("Preprocessing complete.")
print("JSON saved at:", json_file)
