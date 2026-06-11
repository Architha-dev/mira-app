from flask import Blueprint, request, jsonify
from sqlalchemy.exc import IntegrityError

from models import db, Patient
from services.ai_service import predict_health
from utils.validators import validate_patient_payload

patients_bp = Blueprint("patients", __name__, url_prefix="/api/patients")


def _ok(data, status=200):
    return jsonify({"success": True, "data": data}), status


def _err(message, status=400):
    return jsonify({"success": False, "error": message}), status


@patients_bp.get("/")
def list_patients():
    patients = Patient.query.order_by(Patient.created_at.desc()).all()
    return _ok([p.to_dict() for p in patients])


@patients_bp.post("/")
def create_patient():
    data = request.get_json(silent=True) or {}
    cleaned, errors = validate_patient_payload(data)

    if errors:
        return _err(errors)

    if Patient.query.filter_by(email=cleaned["email"]).first():
        return _err("A patient with this email address already exists.", 409)

    try:
        remarks = predict_health(
            full_name=cleaned["full_name"],
            glucose=cleaned["glucose"],
            haemoglobin=cleaned["haemoglobin"],
            cholesterol=cleaned["cholesterol"],
        )
    except Exception as exc:
        remarks = f"AI prediction unavailable: {str(exc)}"

    patient = Patient(
        full_name=cleaned["full_name"],
        date_of_birth=cleaned["date_of_birth"],
        email=cleaned["email"],
        glucose=cleaned["glucose"],
        haemoglobin=cleaned["haemoglobin"],
        cholesterol=cleaned["cholesterol"],
        remarks=remarks,
    )
    db.session.add(patient)
    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return _err("A patient with this email address already exists.", 409)

    return _ok(patient.to_dict(), 201)


@patients_bp.get("/<int:patient_id>")
def get_patient(patient_id):
    patient = Patient.query.get_or_404(patient_id, description="Patient not found.")
    return _ok(patient.to_dict())


@patients_bp.put("/<int:patient_id>")
def update_patient(patient_id):
    patient = Patient.query.get_or_404(patient_id, description="Patient not found.")
    data = request.get_json(silent=True) or {}
    cleaned, errors = validate_patient_payload(data)

    if errors:
        return _err(errors)

    existing = Patient.query.filter_by(email=cleaned["email"]).first()
    if existing and existing.id != patient_id:
        return _err("Another patient with this email address already exists.", 409)

    blood_changed = (
        patient.glucose != cleaned["glucose"]
        or patient.haemoglobin != cleaned["haemoglobin"]
        or patient.cholesterol != cleaned["cholesterol"]
    )

    patient.full_name = cleaned["full_name"]
    patient.date_of_birth = cleaned["date_of_birth"]
    patient.email = cleaned["email"]
    patient.glucose = cleaned["glucose"]
    patient.haemoglobin = cleaned["haemoglobin"]
    patient.cholesterol = cleaned["cholesterol"]

    if blood_changed:
        try:
            patient.remarks = predict_health(
                full_name=cleaned["full_name"],
                glucose=cleaned["glucose"],
                haemoglobin=cleaned["haemoglobin"],
                cholesterol=cleaned["cholesterol"],
            )
        except Exception as exc:
            patient.remarks = f"AI prediction unavailable: {str(exc)}"

    db.session.commit()
    return _ok(patient.to_dict())


@patients_bp.delete("/<int:patient_id>")
def delete_patient(patient_id):
    patient = Patient.query.get_or_404(patient_id, description="Patient not found.")
    db.session.delete(patient)
    db.session.commit()
    return _ok({"id": patient_id, "message": "Patient deleted successfully."})


@patients_bp.post("/<int:patient_id>/predict")
def re_predict(patient_id):
    patient = Patient.query.get_or_404(patient_id, description="Patient not found.")
    try:
        patient.remarks = predict_health(
            full_name=patient.full_name,
            glucose=patient.glucose,
            haemoglobin=patient.haemoglobin,
            cholesterol=patient.cholesterol,
        )
        db.session.commit()
        return _ok(patient.to_dict())
    except Exception as exc:
        return _err(f"Prediction failed: {str(exc)}", 502)
