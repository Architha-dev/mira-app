import re
from datetime import date


def validate_email(email: str) -> bool:
    pattern = r"^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$"
    return bool(re.match(pattern, email))


def validate_date_of_birth(dob_str: str):
    try:
        dob = date.fromisoformat(dob_str)
    except (ValueError, TypeError):
        return None, "date_of_birth must be a valid ISO date (YYYY-MM-DD)."

    if dob >= date.today():
        return None, "date_of_birth cannot be today or a future date."

    return dob, None


def validate_blood_value(value, name: str, min_val=0.0, max_val=9999.0):
    try:
        v = float(value)
    except (TypeError, ValueError):
        return None, f"{name} must be a numeric value."

    if v < min_val or v > max_val:
        return None, f"{name} must be between {min_val} and {max_val}."

    return v, None


def validate_patient_payload(data: dict):
    errors = []
    cleaned = {}

    full_name = (data.get("full_name") or "").strip()
    if not full_name:
        errors.append("full_name is required.")
    elif len(full_name) > 150:
        errors.append("full_name must be 150 characters or fewer.")
    else:
        cleaned["full_name"] = full_name

    dob, err = validate_date_of_birth(data.get("date_of_birth"))
    if err:
        errors.append(err)
    else:
        cleaned["date_of_birth"] = dob

    email = (data.get("email") or "").strip().lower()
    if not email:
        errors.append("email is required.")
    elif not validate_email(email):
        errors.append("email must be a valid email address.")
    else:
        cleaned["email"] = email

    glucose, err = validate_blood_value(data.get("glucose"), "glucose", 0.1, 600.0)
    if err:
        errors.append(err)
    else:
        cleaned["glucose"] = glucose

    haemoglobin, err = validate_blood_value(data.get("haemoglobin"), "haemoglobin", 1.0, 25.0)
    if err:
        errors.append(err)
    else:
        cleaned["haemoglobin"] = haemoglobin

    cholesterol, err = validate_blood_value(data.get("cholesterol"), "cholesterol", 50.0, 700.0)
    if err:
        errors.append(err)
    else:
        cleaned["cholesterol"] = cholesterol

    return cleaned, errors
