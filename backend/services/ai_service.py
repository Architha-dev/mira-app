import google.generativeai as genai

from config import Config

_configured = False

SYSTEM_PROMPT = """You are a clinical decision-support assistant.
Given a patient's blood test values, provide a brief, clear health risk assessment.
Return 2–4 complete sentences covering:
1. Whether each value is within normal range.
2. Any potential health conditions suggested by abnormal values.
3. A general recommendation (e.g., consult a specialist, lifestyle changes).
Do NOT diagnose. Use plain, non-alarming language suitable for a patient portal.
"""


def _ensure_configured():
    global _configured
    if not Config.GEMINI_API_KEY:
        raise ValueError(
            "GEMINI_API_KEY is not set. Get a free key at "
            "https://aistudio.google.com/apikey and add it to backend/.env"
        )
    if not _configured:
        genai.configure(api_key=Config.GEMINI_API_KEY)
        _configured = True


def _looks_complete(text: str) -> bool:
    cleaned = (text or "").strip()
    if len(cleaned) < 80:
        return False
    return cleaned[-1] in ".!?"


def _local_assessment(full_name: str, glucose: float, haemoglobin: float, cholesterol: float) -> str:
    glucose_status = (
        "within the normal fasting range"
        if 70 <= glucose <= 99
        else "slightly above the normal fasting range" if glucose > 99
        else "below the normal fasting range"
    )
    hb_status = (
        "within the normal range"
        if 12 <= haemoglobin <= 17.5
        else "above the normal range" if haemoglobin > 17.5
        else "below the normal range"
    )
    chol_status = (
        "within the desirable range"
        if cholesterol < 200
        else "at or above the desirable limit"
    )

    notes = []
    if glucose > 99:
        notes.append("elevated glucose may warrant follow-up for blood sugar management")
    if haemoglobin < 12:
        notes.append("low haemoglobin may suggest anaemia and further evaluation")
    elif haemoglobin > 17.5:
        notes.append("high haemoglobin may benefit from clinical review")
    if cholesterol >= 200:
        notes.append("higher cholesterol may increase cardiovascular risk over time")

    risk_note = (
        ". ".join(n.capitalize() for n in notes) + "."
        if notes
        else "No major abnormalities are strongly indicated from these values alone."
    )

    return (
        f"For {full_name}, fasting glucose ({glucose} mg/dL) is {glucose_status}, "
        f"haemoglobin ({haemoglobin} g/dL) is {hb_status}, and cholesterol "
        f"({cholesterol} mg/dL) is {chol_status}. {risk_note} "
        "Please discuss these results with a healthcare provider for personalised advice."
    )


def predict_health(full_name: str, glucose: float, haemoglobin: float, cholesterol: float) -> str:
    user_message = (
        f"Patient: {full_name}\n"
        f"Fasting Glucose: {glucose} mg/dL  (normal: 70–99)\n"
        f"Haemoglobin: {haemoglobin} g/dL  (normal: 12–17.5 depending on sex)\n"
        f"Total Cholesterol: {cholesterol} mg/dL  (desirable: <200)\n\n"
        "Please provide a health risk assessment based on these values."
    )

    try:
        _ensure_configured()
        model = genai.GenerativeModel(Config.GEMINI_MODEL)
        response = model.generate_content(
            f"{SYSTEM_PROMPT}\n\n{user_message}",
            generation_config=genai.GenerationConfig(
                temperature=0.3,
                max_output_tokens=1024,
            ),
        )

        text = (response.text or "").strip()
        if _looks_complete(text):
            return text
    except Exception:
        pass

    return _local_assessment(full_name, glucose, haemoglobin, cholesterol)
