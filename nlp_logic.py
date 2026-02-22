import re
from datetime import datetime, timedelta

def detect_intent(text):
    text = text.lower()

    event_keywords = ["meeting", "appointment", "meet", "call"]
    task_keywords = ["submit", "buy", "complete", "call", "finish", "remind"]

    for word in event_keywords:
        if word in text:
            return "Event"

    for word in task_keywords:
        if word in text:
            return "Task"

    return "Summary"


def extract_datetime(text):
    text = text.lower()
    date = None
    time = None

    # Relative dates
    if "today" in text:
        date = datetime.now().strftime("%A")
    elif "tomorrow" in text:
        date = (datetime.now() + timedelta(days=1)).strftime("%A")

    # Weekdays
    days = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"]
    for d in days:
        if d in text:
            date = d.capitalize()

    # Time (IMPORTANT FIX)
    time_match = re.search(r"\b\d{1,2}\s?(am|pm)\b", text)
    if time_match:
        time = time_match.group().lower()

    return date, time
