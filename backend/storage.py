from supabase import create_client
from dotenv import load_dotenv
from pathlib import Path
import os
import uuid

load_dotenv(Path(__file__).resolve().parent / ".env")

supabase = None

def get_supabase_client():
    global supabase
    if supabase is None:
        supabase_url = os.getenv("SUPABASE_URL")
        supabase_key = os.getenv("SUPABASE_KEY")
        if not supabase_url or not supabase_key:
            raise RuntimeError("SUPABASE_URL and SUPABASE_KEY must be configured in backend/.env.")
        supabase = create_client(supabase_url, supabase_key)
    return supabase

def upload_image(file_bytes: bytes, filename: str) -> str:
    try:
        client = get_supabase_client()
        ext = filename.split(".")[-1].lower()
        unique_name = f"{uuid.uuid4()}.{ext}"

        content_types = {
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "png": "image/png",
            "gif": "image/gif",
            "webp": "image/webp"
        }
        content_type = content_types.get(ext, "image/jpeg")

        client.storage.from_("found-images").upload(
            path=unique_name,
            file=file_bytes,
            file_options={
                "content-type": content_type,
                "upsert": "true"
            }
        )

        url = client.storage.from_("found-images").get_public_url(unique_name)
        return url

    except Exception as e:
        print(f"Image upload error: {e}")
        return None
