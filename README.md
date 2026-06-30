# IPL Data Analysis Dashboard

## Project Description

IPL Data Analysis Dashboard is a beginner-friendly data science portfolio project that analyzes IPL match and ball-by-ball data. It uses Python for preprocessing and a modern static website for charts, team analysis, player analysis, and search.

The project does not use Flask, Django, or any backend framework. The website is built with HTML, CSS, JavaScript, and Plotly.js, so it can be hosted easily on GitHub Pages or Vercel.

## Features

- Total matches, teams, players, and seasons summary cards
- Matches per season chart
- Team wins chart
- Top run scorers chart
- Top wicket takers chart
- Player of the Match awards chart
- Team win percentage chart
- Highest team scores chart
- Runs per season chart
- Top venues chart
- Toss decision distribution chart
- Team dropdown analysis
- Player dropdown analysis
- Player and team search
- Responsive dark theme
- Smooth animations and hover effects
- Loading animation
- Scroll-to-top button

## Dataset Information

Place the IPL dataset files inside the `data` folder:

- `matches.csv`
- `deliveries.csv`

The `matches.csv` file contains match-level information such as season, teams, winner, venue, toss winner, toss decision, player of the match, and umpires.

The `deliveries.csv` file contains ball-by-ball information such as batter, bowler, batting team, bowling team, runs, extras, wickets, and dismissal type.

## Folder Structure

```text
ipl-data-analysis-dashboard/
│
├── data/
│   ├── matches.csv
│   ├── deliveries.csv
│
├── python/
│   └── preprocess.py
│
├── website/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── assets/
│   └── data/
│       ├── dashboard.json
│       └── dashboard-data.js
│
├── README.md
├── requirements.txt
└── .gitignore
```

## Technologies Used

- Python
- Pandas
- NumPy
- JSON
- HTML
- CSS
- JavaScript
- Plotly.js

## Installation Steps

1. Download or clone this project.
2. Open the project folder in VS Code.
3. Make sure Python is installed.
4. Install the required Python libraries:

```bash
pip install -r requirements.txt
```

## How to Run Python

Run the preprocessing script from the main project folder:

```bash
python python/preprocess.py
```

This creates the processed dashboard files:

```text
website/data/dashboard.json
website/data/dashboard-data.js
```

## How to Open Website

Option 1: Open directly

Open this file in a browser:

```text
index.html
```

Option 2: Use VS Code Live Server

Right-click `index.html` in VS Code and select `Open with Live Server`.

Option 3: Use the included Windows file

Double-click:

```text
run_website.bat
```

Then open:

```text
http://localhost:8000
```

Option 4: Use a simple local server

From the `website` folder, run:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Deploy on Vercel

1. Upload the project to GitHub.
2. Go to Vercel and import the GitHub repository.
3. Keep the project root as the main repository folder.
4. Deploy the project.

Because the website is static, no backend setup is required.

## Screenshots Placeholder

Add screenshots here after running the dashboard:

```text
screenshots/home-dashboard.png
screenshots/charts-section.png
screenshots/team-analysis.png
screenshots/player-analysis.png
```

## Future Improvements

- Add season filter
- Add venue filter
- Add player comparison
- Add team head-to-head analysis
- Add more bowling economy statistics
- Add downloadable chart images

## License

This project is open source and available under the MIT License.
