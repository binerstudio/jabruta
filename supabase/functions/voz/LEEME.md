# Función `voz` (Supabase Edge Function)

Genera el audio de cada texto con ElevenLabs y lo guarda en el bucket `audio`.
El código desplegado está en Supabase (proyecto jabruta, función `voz`).

Secretos (Supabase → Edge Functions → Secrets):
- `ELEVENLABS_API_KEY` (obligatorio)
- `ELEVENLABS_MODEL` (opcional, por defecto `eleven_v3`, que lee hebreo)
- `ELEVENLABS_VOICE` (opcional, voz por defecto)
