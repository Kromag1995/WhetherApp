# Weather Route Risk Analysis

A full-stack web application designed to analyze weather-related risks along driving routes and recommend the most suitable route based on forecasted weather conditions.

The application combines routing, geocoding, and weather forecast APIs to evaluate alternative routes and display potential travel risks through an interactive map.

## Features

- Origin and destination city autocomplete.
- Generation of alternative driving routes.
- Weather analysis based on departure date, estimated travel time, and load weight.
- Configurable weather checkpoints at 10, 25, and 50-mile intervals.
- Risk-based route recommendations.
- Interactive map with color-coded weather risk levels.
- Estimated travel time for each route.
- Interactive weather checkpoints displaying ETA, risk, rain, snowfall, and wind speed.
- Weather API caching, retry mechanisms, and error handling.

## Risk Classification

| Level | Risk | Color |
|---|---|---|
| 0 | Low | Green |
| 1 | Moderate | Blue |
| 2 | High | Orange |
| 3 | Severe | Red |
| 4 | No Travel | Dark Red |

## Technologies

### Backend

- Python
- Django
- NumPy
- Requests

### Frontend

- React
- TypeScript
- Vite
- Axios
- Leaflet
- React Leaflet

### External APIs

- [GraphHopper](https://www.graphhopper.com/) — Route calculation.
- [Open-Meteo](https://open-meteo.com/) — Weather forecasts and city geocoding.
- [OpenStreetMap](https://www.openstreetmap.org/) — Map visualization.

## Project Structure

```text
WhetherApp/
├── backend/
├── frontend/
├── weatherapi/
├── manage.py
├── .gitignore
└── README.md
```

## Installation

### Prerequisites

- Python
- Node.js
- npm
- GraphHopper API key

### Clone the repository

```bash
git clone https://github.com/Kromag1995/WhetherApp.git
cd WhetherApp
```

### Backend setup

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment:

**Linux / macOS**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

Install the required Python dependencies and configure your GraphHopper API key.

```bash
pip install -r requirments.txt
```

Start the Django development server:

```bash
python manage.py runserver
```

The backend will be available at:

```text
http://localhost:8000
```

### Frontend setup

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Usage

1. Select an origin city.
2. Select a destination city.
3. Enter the departure date and time.
4. Enter the vehicle load weight.
5. Click **Calculate routes**.
6. Select the desired weather analysis interval.
7. Compare alternative routes and inspect individual weather checkpoints.

The recommended route is highlighted on the map.

## Limitations

- Weather forecasts are subject to change.
- External API rate limits may affect route calculation availability.
- Route recommendations do not account for real-time traffic conditions.
- Weather risk assessments are intended for informational purposes and should not replace official travel advisories.

## Author

Gonzalo Martinez

[GitHub](https://github.com/Kromag1995)