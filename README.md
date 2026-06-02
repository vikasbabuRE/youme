# MindCare AI 🧠
### Mental Health Screening & Psychiatrist Recommendation System

MindCare AI is a full-stack, production-grade, conversational AI companion designed for preliminary mental health screenings and localized psychiatrist/therapist recommendations. Using standardized clinical questions (inspired by PHQ-9 and GAD-7) and state-of-the-art AI-driven emotional feedback, the system offers real-time anxiety and depression risk analysis, complete crisis keyword detection, and an interactive open-source locator for local mental wellness professionals.

---

## 🌟 Key Features

1. **Empathetic Conversational Screening**:
   - Natural chat interface conducting a 11-question screening (inspired by GAD-7 and PHQ-9 clinical standards).
   - Multi-language support: full English (ENG) and Tamil (தமிழ்) translation toggles mid-assessment.
   
2. **Clinical Risk Scoring & Insights**:
   - Standardized scoring engines for Anxiety (GAD-7) and Depression (PHQ-9).
   - Instant categorization of severity (Low, Moderate, High) with interactive visual metrics.
   - Comprehensive dashboard showing historical reports, avg wellness trends, and export options.

3. **Compassionate AI-Generated Summaries**:
   - Custom prompt integration with Google's Gemini API for personalized, highly supportive, non-diagnostic guidance.
   - Strictly enforces clinical safety boundaries, clear disclaimers, and supportive coping recommendations.

4. **Intelligent Crisis Detection**:
   - Free-text crisis keyword scanner (Tamil + English) and response triggers.
   - If self-harm markers are identified, the screening halts instantly, presenting an animated emergency overlay with verified national/international helpline numbers (Tele-MANAS, Sneha, Sneha India, 988 US, Crisis Text Line).

5. **Location-Based Resource Locator**:
   - Geolocation search or manual city-based searches.
   - Harnesses free OpenStreetMap (Nominatim + Overpass API) data to fetch nearby psychiatrists, psychologists, and clinics with real-time approximate distances and direction links.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite, Tailwind CSS v4, Lucide React, Framer Motion)
- **Backend**: FastAPI (Python 3.10+, SQLAlchemy, Pydantic)
- **Database**: SQLite (SQLAlchemy ORM)
- **APIs & Data**: Google Gemini API, OpenStreetMap Overpass & Nominatim APIs

---

## 🚀 Getting Started

Please see [setup_instructions.md](file:///c:/Users/vidhu/OneDrive/Desktop/youme/setup_instructions.md) for detailed environment setup.

### Quick Start:

1. **Run the Backend**:
   ```bash
   cd backend
   # Create a .env file containing your GEMINI_API_KEY
   pip install -r requirements.txt
   python main.py
   ```

2. **Run the Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## ⚖️ Important Disclaimer

MindCare AI is NOT a clinical diagnostic tool. The AI screening results, risk classifications, and summary feedback are intended purely for general wellness screening purposes and informational tracking. It does not replace professional medical advice, diagnosis, or treatment. Users experiencing severe distress or self-harm thoughts are urged to contact professional helplines immediately.
