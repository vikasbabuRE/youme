"""
MindCare AI - Screening Question Bank
PHQ-9 and GAD-7 inspired questions in English and Tamil.
"""

# All 11 screening questions with bilingual support
QUESTIONS = [
    {
        "id": "Q1",
        "category": "depression",
        "en": "Over the last 2 weeks, how often have you had little interest or pleasure in doing things?",
        "ta": "கடந்த 2 வாரங்களில், காரியங்களில் ஆர்வம் அல்லது மகிழ்ச்சி எவ்வளவு அடிக்கடி குறைந்துள்ளது?"
    },
    {
        "id": "Q2",
        "category": "depression",
        "en": "Over the last 2 weeks, how often have you been feeling down, depressed, or hopeless?",
        "ta": "கடந்த 2 வாரங்களில், எவ்வளவு அடிக்கடி மனச்சோர்வு, நம்பிக்கை இழப்பு அல்லது சோகமாக உணர்ந்தீர்கள்?"
    },
    {
        "id": "Q3",
        "category": "depression",
        "en": "Over the last 2 weeks, how often have you had trouble falling or staying asleep, or sleeping too much?",
        "ta": "கடந்த 2 வாரங்களில், தூங்குவதில் சிரமம் அல்லது அதிகப்படியான தூக்கம் எவ்வளவு அடிக்கடி இருந்தது?"
    },
    {
        "id": "Q4",
        "category": "depression",
        "en": "Over the last 2 weeks, how often have you been feeling tired or having little energy?",
        "ta": "கடந்த 2 வாரங்களில், எவ்வளவு அடிக்கடி சோர்வாக அல்லது குறைந்த ஆற்றலுடன் உணர்ந்தீர்கள்?"
    },
    {
        "id": "Q5",
        "category": "depression",
        "en": "Over the last 2 weeks, how often have you had poor appetite or been overeating?",
        "ta": "கடந்த 2 வாரங்களில், பசியின்மை அல்லது அளவுக்கு அதிகமாக சாப்பிடுதல் எவ்வளவு அடிக்கடி இருந்தது?"
    },
    {
        "id": "Q6",
        "category": "anxiety",
        "en": "Over the last 2 weeks, how often have you been feeling nervous, anxious, or on edge?",
        "ta": "கடந்த 2 வாரங்களில், எவ்வளவு அடிக்கடி பதற்றம், கவலை அல்லது ஒருவித பயத்துடன் உணர்ந்தீர்கள்?"
    },
    {
        "id": "Q7",
        "category": "anxiety",
        "en": "Over the last 2 weeks, how often have you not been able to stop or control worrying?",
        "ta": "கடந்த 2 வாரங்களில், கவலைப்படுவதை நிறுத்தவோ அல்லது கட்டுப்படுத்தவோ எவ்வளவு அடிக்கடி முடியவில்லை?"
    },
    {
        "id": "Q8",
        "category": "anxiety",
        "en": "Over the last 2 weeks, how often have you had trouble relaxing?",
        "ta": "கடந்த 2 வாரங்களில், நிம்மதியாக ஓய்வெடுக்க எவ்வளவு அடிக்கடி முடியவில்லை?"
    },
    {
        "id": "Q9",
        "category": "anxiety",
        "en": "Over the last 2 weeks, how often have you become easily annoyed or irritable?",
        "ta": "கடந்த 2 வாரங்களில், எவ்வளவு அடிக்கடி எளிதில் கோபமடைந்தீர்கள் அல்லது எரிச்சலடைந்தீர்கள்?"
    },
    {
        "id": "Q10",
        "category": "anxiety",
        "en": "Over the last 2 weeks, how often have you felt afraid, as if something awful might happen?",
        "ta": "கடந்த 2 வாரங்களில், ஏதோ கெட்டது நடக்கப்போவது போல் எவ்வளவு அடிக்கடி பயமாக உணர்ந்தீர்கள்?"
    },
    {
        "id": "Q11",
        "category": "emergency",
        "en": "Over the last 2 weeks, have you had thoughts that you would be better off dead, or of hurting yourself in some way?",
        "ta": "கடந்த 2 வாரங்களில், நீங்கள் இறந்துவிட்டால் நல்லது என்றோ அல்லது உங்களுக்கு நீங்களே தீங்கு விளைவித்துக்கொள்ள வேண்டும் என்றோ எண்ணியதுண்டா?"
    },
]

# Answer options with bilingual labels
ANSWER_OPTIONS = {
    "en": [
        {"value": 0, "label": "Not at all"},
        {"value": 1, "label": "Several days"},
        {"value": 2, "label": "More than half the days"},
        {"value": 3, "label": "Nearly every day"},
    ],
    "ta": [
        {"value": 0, "label": "சுத்தமாக இல்லை"},
        {"value": 1, "label": "சில நாட்கள்"},
        {"value": 2, "label": "பாதி நாட்களுக்கு மேல்"},
        {"value": 3, "label": "கிட்டத்தட்ட ஒவ்வொரு நாளும்"},
    ],
}

# Chatbot intro messages
INTRO_MESSAGES = {
    "en": {
        "welcome": "Hello! I'm MindCare AI, your mental wellness companion. 💚",
        "description": "I'll ask you a few questions about how you've been feeling over the past two weeks. This is a screening tool, not a diagnosis. Your responses help us understand your well-being better.",
        "disclaimer": "⚠️ This is not a medical diagnosis. Please consult a licensed mental health professional for professional evaluation.",
        "start": "Let's begin. Please answer each question honestly — there are no right or wrong answers.",
    },
    "ta": {
        "welcome": "வணக்கம்! நான் MindCare AI, உங்கள் மன நல துணைவர். 💚",
        "description": "கடந்த இரண்டு வாரங்களில் நீங்கள் எப்படி உணர்ந்தீர்கள் என்பதைப் பற்றி சில கேள்விகள் கேட்கிறேன். இது ஒரு ஸ்கிரீனிங் கருவி, நோயறிதல் அல்ல.",
        "disclaimer": "⚠️ இது மருத்துவ நோயறிதல் அல்ல. தொழில்முறை மதிப்பீட்டிற்கு உரிமம் பெற்ற மனநல நிபுணரை அணுகவும்.",
        "start": "தொடங்குவோம். ஒவ்வொரு கேள்விக்கும் நேர்மையாக பதிலளிக்கவும் — சரியான அல்லது தவறான பதில்கள் இல்லை.",
    },
}

# Emergency response messages
EMERGENCY_MESSAGES = {
    "en": {
        "title": "🚨 We're Concerned About Your Safety",
        "message": "Based on your response, we want to make sure you're safe. Please reach out to someone who can help right away.",
        "action": "Please contact emergency services or a trusted adult, family member, or mental health professional immediately.",
        "helplines": [
            {"name": "Tele-MANAS (India)", "number": "14416 / 1800-891-4416"},
            {"name": "Sneha Suicide Prevention (India)", "number": "044-24640050"},
            {"name": "iCall (India)", "number": "9152987821"},
            {"name": "988 Suicide & Crisis Lifeline (US)", "number": "988"},
            {"name": "Crisis Text Line", "number": "Text HOME to 741741"},
        ],
    },
    "ta": {
        "title": "🚨 உங்கள் பாதுகாப்பு குறித்து நாங்கள் கவலைப்படுகிறோம்",
        "message": "உங்கள் பதிலின் அடிப்படையில், நீங்கள் பாதுகாப்பாக இருக்கிறீர்கள் என்பதை உறுதிப்படுத்த விரும்புகிறோம். உடனடியாக உதவக்கூடிய ஒருவரைத் தொடர்புகொள்ளுங்கள்.",
        "action": "உடனடியாக அவசர சேவைகள் அல்லது நம்பகமான பெரியவர், குடும்ப உறுப்பினர் அல்லது மனநல நிபுணரைத் தொடர்புகொள்ளுங்கள்.",
        "helplines": [
            {"name": "டெலி-மனஸ் (இந்தியா)", "number": "14416 / 1800-891-4416"},
            {"name": "ஸ்நேகா தற்கொலை தடுப்பு (இந்தியா)", "number": "044-24640050"},
            {"name": "iCall (இந்தியா)", "number": "9152987821"},
            {"name": "988 தற்கொலை & நெருக்கடி உதவி (US)", "number": "988"},
            {"name": "நெருக்கடி உரை வரி", "number": "HOME என்று 741741-க்கு உரை அனுப்பவும்"},
        ],
    },
}

# Result summary labels
RISK_LABELS = {
    "en": {
        "low": {"label": "Low Risk", "description": "Your responses suggest minimal symptoms. Continue practicing self-care and wellness activities."},
        "moderate": {"label": "Moderate Risk", "description": "Your responses indicate some areas of concern. Consider reaching out to a mental health professional for further evaluation."},
        "high": {"label": "High Risk", "description": "Your responses indicate significant symptoms. We strongly recommend consulting a mental health professional as soon as possible."},
    },
    "ta": {
        "low": {"label": "குறைந்த ஆபத்து", "description": "உங்கள் பதில்கள் குறைந்தபட்ச அறிகுறிகளைக் குறிக்கின்றன. சுய பராமரிப்பு மற்றும் நல்வாழ்வு நடவடிக்கைகளைத் தொடருங்கள்."},
        "moderate": {"label": "மிதமான ஆபத்து", "description": "உங்கள் பதில்கள் சில கவலைக்குரிய பகுதிகளைக் குறிக்கின்றன. மேலதிக மதிப்பீட்டிற்கு மனநல நிபுணரை அணுகுவதைக் கருத்தில் கொள்ளுங்கள்."},
        "high": {"label": "அதிக ஆபத்து", "description": "உங்கள் பதில்கள் குறிப்பிடத்தக்க அறிகுறிகளைக் குறிக்கின்றன. கூடிய விரைவில் மனநல நிபுணரை அணுகுமாறு கடுமையாக பரிந்துரைக்கிறோம்."},
    },
}
