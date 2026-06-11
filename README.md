# MIRA – Medical Intelligence Robotic Automation

A health prediction application that collects patient blood test results and uses an AI/ML API to predict health conditions.

## Tech Stack

- **Frontend:** React.js (Create React App)
- **Backend:** Python Flask (REST API)
- **Database:** MySQL
- **AI Integration:** Google Gemini API (free tier via Google AI Studio)

---

## Project Structure

```
Mira App/
├── backend/
│   ├── app.py               # Flask entry point
│   ├── config.py            # Configuration (DB, API keys)
│   ├── models.py            # SQLAlchemy models
│   ├── schema.sql           # MySQL schema (optional manual setup)
│   ├── .env.example
│   ├── routes/
│   │   └── patients.py      # CRUD + AI prediction routes
│   ├── services/
│   │   └── ai_service.py    # AI/ML API integration
│   ├── utils/
│   │   └── validators.py    # Input validation helpers
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page-level views
│   │   ├── services/        # Axios API calls
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

---

## Setup Instructions

### 1. MySQL Database

```sql
-- Or run backend/schema.sql for the full table definition
CREATE DATABASE mira_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python app.py
```

Backend runs at: `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

---

## Environment Variables

Create `backend/.env`:
# Edit .env with your MySQL credentials and Gemini API key

```
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mira_db
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
FLASK_ENV=development
SECRET_KEY=your_secret_key
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/patients` | List all patients |
| POST | `/api/patients` | Create patient + trigger AI prediction |
| GET | `/api/patients/:id` | Get single patient |
| PUT | `/api/patients/:id` | Update patient record |
| DELETE | `/api/patients/:id` | Delete patient |
| POST | `/api/patients/:id/predict` | Re-run AI prediction |

---

## AI Integration

The app sends patient blood test values (Glucose, Haemoglobin, Cholesterol) to the Google Gemini API with a structured medical prompt. The model returns health risk assessment which is stored in the `Remarks` field.

Get a free API key at [Google AI Studio](https://aistudio.google.com/apikey).

