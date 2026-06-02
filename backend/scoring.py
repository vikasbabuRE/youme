"""
MindCare AI - Risk Scoring Engine
Calculates depression and anxiety risk scores from PHQ-9/GAD-7 responses.
"""

# Crisis keywords for emergency detection in free-text input
CRISIS_KEYWORDS_EN = [
    "suicide", "kill myself", "hurt myself", "end my life",
    "want to die", "better off dead", "no reason to live",
    "self-harm", "cutting myself", "overdose",
]

CRISIS_KEYWORDS_TA = [
    "சாக வேண்டும்", "தற்கொலை", "என்னை நான் காயப்படுத்த",
    "இறந்துவிட வேண்டும்", "வாழ்வதில் அர்த்தமில்லை",
    "என்னை நான் அழித்துக்கொள்ள",
]


def categorize_risk(score: int, max_score: int = 15) -> str:
    """Categorize a risk score into Low, Moderate, or High."""
    if score >= 10:
        return "High"
    elif score >= 5:
        return "Moderate"
    else:
        return "Low"


def calculate_scores(answers: dict) -> dict:
    """
    Calculate depression and anxiety scores from user answers.

    Args:
        answers: Dict mapping question IDs (Q1-Q11) to integer scores (0-3).

    Returns:
        Dict with depression_score, anxiety_score, depression_risk,
        anxiety_risk, overall_risk, and emergency_triggered.
    """
    # Depression score: Q1-Q5 (max 15)
    depression_score = sum(
        answers.get(f"Q{i}", 0) for i in range(1, 6)
    )

    # Anxiety score: Q6-Q10 (max 15)
    anxiety_score = sum(
        answers.get(f"Q{i}", 0) for i in range(6, 11)
    )

    # Emergency check: Q11 (self-harm question)
    emergency_score = answers.get("Q11", 0)
    emergency_triggered = emergency_score >= 1

    # Risk categorization
    depression_risk = categorize_risk(depression_score)
    anxiety_risk = categorize_risk(anxiety_score)

    # Overall risk is High if either score is High or emergency is triggered
    if emergency_triggered or depression_risk == "High" or anxiety_risk == "High":
        overall_risk = "High"
    elif depression_risk == "Moderate" or anxiety_risk == "Moderate":
        overall_risk = "Moderate"
    else:
        overall_risk = "Low"

    return {
        "depression_score": depression_score,
        "anxiety_score": anxiety_score,
        "depression_risk": depression_risk,
        "anxiety_risk": anxiety_risk,
        "overall_risk": overall_risk,
        "emergency_triggered": emergency_triggered,
    }


def check_crisis_text(text: str) -> bool:
    """
    Check if free-form text contains crisis/self-harm keywords.

    Args:
        text: User's free-text input.

    Returns:
        True if crisis keywords are detected.
    """
    text_lower = text.lower().strip()

    for keyword in CRISIS_KEYWORDS_EN:
        if keyword in text_lower:
            return True

    for keyword in CRISIS_KEYWORDS_TA:
        if keyword in text_lower:
            return True

    return False
