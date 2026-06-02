# MindCare AI Setup Guide 🚀

Follow these step-by-step instructions to get the **MindCare AI** application running locally.

---

## Prerequisites

- **Python**: v3.10 or higher
- **Node.js**: v18 or higher (with `npm`)
- **API Key**: A **Google Gemini API Key** (Get one from [Google AI Studio](https://aistudio.google.com/))

---

## 1. Backend Setup

1. **Navigate to the Backend Directory**:
   ```bash
   cd backend
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to a new file named `.env`:
   ```bash
   copy .env.example .env
   ```
   Open `.env` and paste your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Create and Activate Python Virtual Environment**:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```

4. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

5. **Start the Backend Server**:
   ```bash
   python main.py
   ```
   The backend will initialize an SQLite database file (`mindcare.db`) in the `backend/` folder and spin up a local FastAPI server at `http://localhost:8000`. You can visit `http://localhost:8000/docs` to test endpoints via the interactive Swagger docs UI.

---

## 2. Frontend Setup

1. **Open a New Terminal Window and Navigate to the Frontend Directory**:
   ```bash
   cd frontend
   ```

2. **Install Packages**:
   ```bash
   npm install
   ```

3. **Start the Frontend Dev Server**:
   ```bash
   npm run dev
   ```
   Vite will spin up the web interface at `http://localhost:5173`. 
   
   Vite includes a proxy configuration in `vite.config.js` to automatically redirect requests starting with `/api` to the backend server running at `http://localhost:8000`.

---

## 3. Verifying the Flow

- **Normal Flow**: Open `http://localhost:5173`, click **Begin Screening**, complete all 11 questions, and review your calculated depression/anxiety scores and Gemini-powered empathetic AI summaries.
- **Theme and Language Toggle**: Toggle between light and dark modes in the header. Try switching the language to Tamil mid-chat.
- **Location Finder**: Go to **Find Help**, click "Use My Location" or type a city name (e.g., "Chennai" or "Delhi") to locate nearby clinical professionals via OpenStreetMap.
- **Emergency Flow**: Select any positive option (1-3) on the 11th question (self-harm/suicide risk), and watch the system instantly abort the session to show the emergency helpline overlay.
