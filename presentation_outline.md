# Hackathon Pitch & Presentation Outline 🎤
## MindCare AI – Mental Health Screening & Psychiatrist Recommendation System

This outline is structured for a 3-to-5 minute hackathon presentation and live product demonstration.

---

## Slide 1: Introduction & The Problem
- **Headline**: Bridging the Gap in Mental Health Screening.
- **The Statistics**: 
  - Over 1 in 8 people globally live with a mental health condition.
  - Stigma, high cost, and lack of awareness prevent 70%+ of people from receiving timely preliminary evaluations.
- **The Gap**: Users search symptoms online, finding either generic, cold search articles or overly formal medical quizzes.
- **Our Solution**: **MindCare AI** — an empathetic, multilingual, non-diagnostic AI conversational screening tool with integrated community care mapping.

---

## Slide 2: Core Product Architecture
- **Tech Stack Overview**:
  - **Frontend**: Vite + React + Tailwind CSS v4 (Glassmorphism & premium UI).
  - **Backend**: FastAPI + SQLite + SQLAlchemy.
  - **AIs & Data**: Google Gemini API for personalized support; OpenStreetMap for proximity search.
- **Key Architectural Strengths**:
  - **Clinical Rigor**: Inspired by standardized, internationally validated GAD-7 (Anxiety) and PHQ-9 (Depression) models.
  - **Safety First**: Proactive, instant client-side and server-side crisis detection.
  - **Privacy Centered**: Light-weight database footprint using SQLite, localized session IDs, and zero advertising trackers.

---

## Slide 3: Live Demo Script (3 Key Pillars)

1. **Pillar 1: Empathetic Multilingual Screening**
   - Show the elegant welcome page. Click **Begin Screening**.
   - Show the smooth transition as questions are posed one-by-one.
   - Click the **Language Toggle** in the header — watch all elements instantly translate to Tamil (தமிழ்) and back to English (ENG) without breaking session progress.

2. **Pillar 2: Results Dashboard & Empathetic AI Feedback**
   - Answer the final question. Show the processing animation.
   - Present the premium visual scorecard (depression risk vs anxiety risk gauges).
   - Display the personalized **AI clinical summary** generated dynamically by Gemini. Emphasize the clear medical disclaimers.
   - Open the **Dashboard** — show the historical tracking table, trend metrics, and the TXT report export capability.

3. **Pillar 3: Safety Nets & Local Professional Directory**
   - Go to **Find Help**. Click "Use My Location" or search "Chennai".
   - OpenStreetMap parses the query and returns nearby clinics/psychotherapists with exact approximate distances, OSM map links, and directions.
   - *Restart Assessment / Show Emergency Trigger*: Answer the GAD-7/PHQ-9 questions. On the final Q11 question (suicide/self-harm risk), select "Nearly every day". 
   - **Show Impact**: The chat halts instantly, bringing up a pulsing red emergency overlay with verified hotlines (Tele-MANAS, Sneha, Sneha India, 988 US).

---

## Slide 4: Real-world Impact & Future Roadmap
- **Immediate Impact**:
  - Destigmatizes mental wellness checks by offering a private, conversational sandbox.
  - Connects individuals instantly with local resources at zero cost.
- **Future Growth**:
  - **Deep-Integration with Hospitals**: Direct appointment booking for recommended local clinics.
  - **Offline Capability**: Local mobile database caching for areas with restricted internet access.
  - **Conversational Voice API**: Verbal-based screening for accessible assistance.
- **Concluding Quote**: *"Mental wellness screening shouldn't be a cold clinical test. It should be a compassionate door to care."*
