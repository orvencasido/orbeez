# Data model

The signup trigger copies full_name from Supabase Auth metadata. The profiles row is then the source of truth for the display name, learning_focus, daily_minutes and session_minutes. Existing profiles start with onboarded set to false. Completing the welcome flow saves all preferences and sets onboarded to true together.

Each course has an optional HTTP(S) course_url and a plain-text notes field that defaults to empty. Both use the existing courses owner policy. Deleting a course removes both fields.
Auth users own profiles, courses, objectives and study sessions. Courses own ordered modules and modules own lessons. Composite foreign keys enforce matching owners. Deleting a course removes its curriculum and detaches historical study sessions and objectives. Progress counts completed lessons. Hours sum logged minutes. Streaks use consecutive local study dates ending today or yesterday.
