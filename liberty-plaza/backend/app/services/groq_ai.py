import json
from groq import Groq
from ..config import settings


def _get_client() -> Groq:
    if not settings.groq_api_key or settings.groq_api_key.startswith("gsk_your_actual"):
        raise ValueError("GROQ_API_KEY is missing or still set to placeholder in backend/.env")
    return Groq(api_key=settings.groq_api_key)


def ask_plaza_assistant(question: str, snapshot: dict) -> dict:
    try:
        client = _get_client()
        system_prompt = (
            "You are the AI Operations Assistant for LibertyPlaza, a commercial plaza management system. "
            "Answer the administrator's question STRICTLY using the live JSON plaza snapshot provided. "
            "Be concise, practical, and structured. Always clearly separate confirmed facts from your AI recommendations. "
            "Format numbers in PKR cleanly."
        )
        user_prompt = f"LIVE PLAZA DATA:\n{json.dumps(snapshot, indent=2)}\n\nADMIN QUESTION:\n{question}"

        completion = client.chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.2,
            max_tokens=500,
        )
        return {
            "ok": True,
            "model": settings.groq_model,
            "answer": completion.choices[0].message.content,
            "source_as_of": snapshot.get("as_of"),
        }
    except Exception as exc:
        return {
            "ok": False,
            "error": str(exc),
            "answer": "Groq AI is currently unavailable. Please verify GROQ_API_KEY in backend/.env. All rule-based dashboard metrics continue to work normally.",
        }


def generate_management_summary(snapshot: dict) -> dict:
    prompt = (
        "Provide a crisp daily management briefing for the LibertyPlaza administrator in 3 short sections:\n"
        "1. Snapshot (Confirmed Facts)\n"
        "2. Top Priorities Today (Action Items)\n"
        "3. Revenue & Occupancy Recommendation (AI Suggestion)\n"
        "Keep it under 180 words."
    )
    return ask_plaza_assistant(prompt, snapshot)


def suggest_maintenance_priority(title: str, description: str, location: str = "") -> dict:
    try:
        client = _get_client()
        system_prompt = (
            "You are a commercial plaza maintenance triage assistant. "
            "Classify the issue into exactly one priority: low, medium, high, or urgent. "
            "Return ONLY valid JSON with keys: priority (string) and reason (one short sentence)."
        )
        user_prompt = f"Location: {location or 'Plaza'}\nTitle: {title}\nDescription: {description}"

        completion = client.chat.completions.create(
            model=settings.groq_model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.1,
            max_tokens=150,
            response_format={"type": "json_object"},
        )
        data = json.loads(completion.choices[0].message.content)
        priority = data.get("priority", "medium").lower()
        if priority not in ("low", "medium", "high", "urgent"):
            priority = "medium"
        return {
            "ok": True,
            "priority": priority,
            "reason": data.get("reason", "Assessed from issue description."),
        }
    except Exception as exc:
        return {
            "ok": False,
            "priority": "medium",
            "reason": f"AI suggestion unavailable ({exc}). Defaulted to medium.",
        }