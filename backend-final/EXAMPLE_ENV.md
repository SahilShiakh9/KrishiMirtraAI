# Example .env (place in backend/.env)

# Server
PORT=8000
MONGO_URI=your_mongo_connection_string
SECRET_KEY=your_jwt_secret
CLIENT_URL=http://localhost:3000
BACKEND_URL=http://localhost:8000

# SMTP (Gmail) - use App Password (requires 2FA)
MAIL_USER=your-app-email@gmail.com
MAIL_PASS=your-16-character-app-password
# optional: override smtp host/port
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587

# Other
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# AI & Prediction APIs (Legacy/Optional - kept for fallback)
CHAT_API_KEY=your_gemini_api_key_legacy
GEMINI_API_KEY=your_gemini_api_key_legacy
GEMINI_MODEL=gemini-2.5-flash
GEMINI_MAX_OUTPUT_TOKENS=500
RAPIDAPI_KEY=your_rapidapi_key_legacy
RAPIDAPI_HOST=chat-gpt26.p.rapidapi.com

# New AI & Prediction APIs
GROQ_API_KEY=your_groq_api_key_for_farming_advice
WEATHER_API_KEY=your_weather_provider_api_key_for_pest_disease_risk

