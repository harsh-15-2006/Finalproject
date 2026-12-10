# Hydro Hub

A dashboard for coastal village risk assessment in Tamil Nadu, built with React and FastAPI.

3rd Prize at the Cryptra Hackathon.

## The problem

Coastal villages face floods, cyclones and erosion, but the risk for each village is hard to compare at a glance.

## What it does

- Scores each village from 0 to 100 using environmental and settlement indicators
- Shows villages on an interactive map with charts
- Shows weather data and safety information

## How the score works

The score is a **weighted formula**, not a trained machine learning model:

```text
overall = 0.6 x environmental score + 0.4 x settlement score
```

Categories: Low (up to 25), Moderate (up to 50), High (up to 75), Extreme (above 75).

The 14-day forecast is a **simulation**: it varies the village inputs with a sine wave and random noise, then applies the same formula. It is a placeholder and must not be used for real decisions.

## Run it

```bash
git clone https://github.com/harsh-15-2006/hydro-hub.git
cd hydro-hub/backend
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
```

Copy the example settings file and set your own `SECRET_KEY`:

```bash
copy .env.example .env        # macOS/Linux: cp .env.example .env
```

```bash
python seed_db.py
python run.py
```

In a second terminal:

```bash
cd hydro-hub/frontend
npm install
npm start
```

## Tech stack

React, Tailwind CSS, Leaflet, Recharts, FastAPI, SQLAlchemy, SQLite

## Next steps

- Replace the simulated forecast with a model trained on historical weather data
- Add automated tests
