"""
MindCare AI - Gemini AI Summary Service
Generates personalized, empathetic mental health summaries using Google Gemini API.
"""

import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini API
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


def _build_prompt(scores: dict, answers: dict, language: str = "en") -> str:
    """Build a structured prompt for the Gemini model."""

    lang_instruction = ""
    if language == "ta":
        lang_instruction = "Please respond in Tamil (தமிழ்). "

    prompt = f"""You are a compassionate mental health wellness assistant called MindCare AI.
{lang_instruction}
A user has completed a mental health screening questionnaire. Based on their responses, 
provide a warm, supportive, and personalized summary. 

IMPORTANT RULES:
- Do NOT diagnose any mental illness or condition
- Do NOT prescribe any medication or treatment
- Be empathetic, warm, and encouraging
- Acknowledge their feelings without being dismissive
- Suggest general wellness practices (sleep hygiene, physical activity, mindfulness, social connections)
- If risk is moderate or high, strongly but gently encourage seeking professional help
- Always include this disclaimer: "This is not a medical diagnosis. Please consult a licensed mental health professional for professional evaluation."

USER'S ASSESSMENT RESULTS:
- Depression Score: {scores['depression_score']}/15 ({scores['depression_risk']} Risk)
- Anxiety Score: {scores['anxiety_score']}/15 ({scores['anxiety_risk']} Risk)
- Overall Risk Level: {scores['overall_risk']}
- Emergency Flag: {'Yes - Self-harm thoughts detected' if scores['emergency_triggered'] else 'No'}

Individual Responses (scored 0-3, where 0=Not at all, 1=Several days, 2=More than half the days, 3=Nearly every day):
"""

    question_labels = {
        "Q1": "Interest/pleasure in activities",
        "Q2": "Feeling depressed/hopeless",
        "Q3": "Sleep problems",
        "Q4": "Fatigue/low energy",
        "Q5": "Appetite changes",
        "Q6": "Nervousness/anxiety",
        "Q7": "Uncontrollable worrying",
        "Q8": "Trouble relaxing",
        "Q9": "Irritability",
        "Q10": "Fearfulness",
        "Q11": "Self-harm thoughts",
    }

    for qid, label in question_labels.items():
        score = answers.get(qid, 0)
        prompt += f"- {label}: {score}/3\n"

    prompt += """
Please provide:
1. A warm, personalized greeting and acknowledgment
2. A brief summary of their well-being based on the scores (2-3 sentences)
3. 3-4 specific, actionable self-care recommendations relevant to their highest-scoring areas
4. Encouragement to seek professional help if warranted
5. The mandatory disclaimer

Keep the response concise (200-300 words), warm, and professional.
"""
    return prompt


async def generate_ai_summary(scores: dict, answers: dict, language: str = "en") -> str:
    """
    Generate a personalized AI summary using Gemini API.

    Args:
        scores: Dict containing depression_score, anxiety_score, risk levels, etc.
        answers: Dict mapping question IDs (Q1-Q11) to integer scores.
        language: 'en' for English, 'ta' for Tamil.

    Returns:
        String containing the AI-generated summary.
    """
    if not GEMINI_API_KEY:
        # Fallback when no API key is configured
        return _generate_fallback_summary(scores, language)

    try:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = _build_prompt(scores, answers, language)
        response = model.generate_content(prompt)

        return response.text

    except Exception as e:
        print(f"Gemini API error: {e}")
        return _generate_fallback_summary(scores, language)


def _generate_fallback_summary(scores: dict, language: str = "en") -> str:
    """Generate a basic summary when Gemini API is unavailable."""

    if language == "ta":
        summary = f"""💚 உங்கள் மன நல ஸ்கிரீனிங்கை நிறைவு செய்ததற்கு நன்றி.

📊 உங்கள் மதிப்பீடு முடிவுகள்:
• மனச்சோர்வு மதிப்பெண்: {scores['depression_score']}/15 ({scores['depression_risk']} ஆபத்து)
• கவலை மதிப்பெண்: {scores['anxiety_score']}/15 ({scores['anxiety_risk']} ஆபத்து)
• ஒட்டுமொத்த ஆபத்து நிலை: {scores['overall_risk']}

🌟 பரிந்துரைகள்:
• தொடர்ந்து சுய பராமரிப்பு நடவடிக்கைகளைப் பின்பற்றுங்கள்
• போதுமான தூக்கம் மற்றும் உடற்பயிற்சி மேற்கொள்ளுங்கள்
• நம்பகமான நபர்களிடம் பேசுங்கள்
• தேவைப்பட்டால் மனநல நிபுணரை அணுகுங்கள்

⚠️ இது மருத்துவ நோயறிதல் அல்ல. தொழில்முறை மதிப்பீட்டிற்கு உரிமம் பெற்ற மனநல நிபுணரை அணுகவும்."""
    else:
        risk_advice = ""
        if scores['overall_risk'] == "High":
            risk_advice = "\n\n🔴 Based on your responses, we strongly encourage you to reach out to a mental health professional. You don't have to face this alone, and help is available."
        elif scores['overall_risk'] == "Moderate":
            risk_advice = "\n\n🟡 Your responses suggest some areas that might benefit from professional guidance. Consider scheduling a conversation with a mental health professional."

        summary = f"""💚 Thank you for completing the MindCare AI mental wellness screening. Your willingness to reflect on your mental health is an important step.

📊 Your Assessment Summary:
• Depression Score: {scores['depression_score']}/15 ({scores['depression_risk']} Risk)
• Anxiety Score: {scores['anxiety_score']}/15 ({scores['anxiety_risk']} Risk)
• Overall Risk Level: {scores['overall_risk']}{risk_advice}

🌟 Recommendations:
• Practice regular self-care activities that bring you joy
• Maintain a consistent sleep schedule and stay physically active
• Stay connected with trusted friends and family members
• Consider mindfulness or meditation practices
• If symptoms persist, please seek professional guidance

⚠️ This is not a medical diagnosis. Please consult a licensed mental health professional for professional evaluation."""

    return summary
