from database import engine
from sqlalchemy import text

try:
    with engine.connect() as conn:
        conn.execute(text("ALTER TABLE users ADD COLUMN is_onboarded BOOLEAN DEFAULT FALSE"))
        conn.commit()
    print("Column added successfully.")
except Exception as e:
    print("Error or column already exists:", e)
