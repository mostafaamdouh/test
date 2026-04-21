import json
from langchain.tools import tool

# Mock Database
DOCTORS = {
    "ahmed": "Dr. Ahmed Hassan - Cardiologist",
    "sara": "Dr. Sara Khaled - Dermatologist",
    "omar": "Dr. Omar Fathy - General Practitioner"
}

SLOTS = {
    "ahmed": {
        "thursday": ["10:00 AM", "2:00 PM", "4:00 PM"],
        "friday": ["11:00 AM", "3:00 PM"]
    },
    "sara": {
        "thursday": ["9:00 AM", "1:00 PM"],
        "friday": ["10:00 AM", "2:00 PM", "5:00 PM"]
    },
    "omar": {
        "thursday": ["8:00 AM", "12:00 PM", "3:00 PM"],
        "friday": ["9:00 AM", "11:00 AM"]
    }
}

RESERVATIONS = {}

PATIENTS = {
    "mahmoud": {
        "name": "Mahmoud Ahmed",
        "history": [
            {"date": "2025-12-01", "doctor": "Dr. Ahmed Hassan", "diagnosis": "High blood pressure", "prescription": "Amlodipine 5mg"},
            {"date": "2026-01-15", "doctor": "Dr. Sara Khaled", "diagnosis": "Skin rash", "prescription": "Hydrocortisone cream"}
        ]
    }
}


@tool
def check_available_slots(doctor_id: str, date: str) -> str:
    """Check available appointment slots for a doctor on a given date."""
    if doctor_id not in SLOTS:
        return json.dumps({"error": f"Doctor '{doctor_id}' not found."})
    if date not in SLOTS[doctor_id]:
        return json.dumps({"error": f"No available slots for date '{date}'."})
    return json.dumps({
        "doctor_id": doctor_id, 
        "date": date, 
        "available_slots": SLOTS[doctor_id][date]
    })


@tool
def reserve_slot(patient_id: str, slot_id: str) -> str:
    """Reserve an appointment slot for a patient."""
    # slot_id expected format: "doctor_id_date_time"
    parts = slot_id.split("_")
    if len(parts) < 3:
        return json.dumps({"error": "Invalid slot_id format. Use 'doctor_id_date_time'."})
    
    doc_id = parts[0]
    date = parts[1]
    time = "_".join(parts[2:])
    
    if doc_id not in SLOTS or date not in SLOTS[doc_id] or time not in SLOTS[doc_id][date]:
        return json.dumps({"error": "Slot is not available or already reserved."})
    
    # Process reservation
    SLOTS[doc_id][date].remove(time)
    RESERVATIONS[slot_id] = patient_id
    return json.dumps({"message": f"Success: Slot '{slot_id}' reserved for patient '{patient_id}'."})


@tool
def release_slot(slot_id: str) -> str:
    """Release a previously reserved appointment slot."""
    if slot_id not in RESERVATIONS:
        return json.dumps({"error": "Slot not found in current reservations."})
    
    parts = slot_id.split("_")
    doc_id = parts[0]
    date = parts[1]
    time = "_".join(parts[2:])
    
    if doc_id in SLOTS and date in SLOTS[doc_id]:
        SLOTS[doc_id][date].append(time)
        SLOTS[doc_id][date].sort()
    
    del RESERVATIONS[slot_id]
    return json.dumps({"message": f"Success: Slot '{slot_id}' has been released."})


@tool
def get_patient_history(patient_id: str) -> str:
    """Get the appointment and medical history for a patient."""
    if patient_id not in PATIENTS:
        return json.dumps({"error": f"Patient '{patient_id}' not found."})
    return json.dumps(PATIENTS[patient_id])
