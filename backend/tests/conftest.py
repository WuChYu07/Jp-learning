import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# Dummy settings so tests run without a .env file (CI); real values are never needed.
import os

for _name in ("SUPABASE_URL", "SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY", "GEMINI_API_KEY"):
    os.environ.setdefault(_name, "http://localhost:1" if _name == "SUPABASE_URL" else "test")
