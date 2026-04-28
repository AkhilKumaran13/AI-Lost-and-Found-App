import torch
import clip
from sentence_transformers import SentenceTransformer
from PIL import Image
import numpy as np
import io

device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"AI Engine running on: {device.upper()}")

clip_model = None
clip_preprocess = None
text_model = None

def get_clip_model():
    global clip_model, clip_preprocess
    if clip_model is None or clip_preprocess is None:
        print("Loading CLIP model...")
        clip_model, clip_preprocess = clip.load("ViT-B/32", device=device)
        print("CLIP model ready!")
    return clip_model, clip_preprocess

def get_sentence_model():
    global text_model
    if text_model is None:
        print("Loading Sentence Transformer...")
        text_model = SentenceTransformer("all-MiniLM-L6-v2", device=device)
        print("Sentence Transformer ready!")
    return text_model

def get_image_embedding(image_bytes: bytes) -> list:
    try:
        model, preprocess = get_clip_model()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        image_tensor = preprocess(image).unsqueeze(0).to(device)
        with torch.no_grad():
            embedding = model.encode_image(image_tensor)
            embedding = embedding / embedding.norm(dim=-1, keepdim=True)
        return embedding.cpu().numpy()[0].tolist()
    except Exception as e:
        print(f"Image embedding error: {e}")
        return None

def get_text_embedding(text: str) -> list:
    try:
        model = get_sentence_model()
        embedding = model.encode(text, normalize_embeddings=True)
        return embedding.tolist()
    except Exception as e:
        print(f"Text embedding error: {e}")
        return None

def get_clip_text_embedding(text: str) -> list:
    try:
        model, _ = get_clip_model()
        tokens = clip.tokenize([text]).to(device)
        with torch.no_grad():
            embedding = model.encode_text(tokens)
            embedding = embedding / embedding.norm(dim=-1, keepdim=True)
        return embedding.cpu().numpy()[0].tolist()
    except Exception as e:
        print(f"CLIP text embedding error: {e}")
        return None

def cosine_similarity(vec1: list, vec2: list) -> float:
    try:
        v1 = np.array(vec1, dtype=np.float32).flatten()
        v2 = np.array(vec2, dtype=np.float32).flatten()
        dot = float(np.dot(v1, v2))
        norm = float(np.linalg.norm(v1) * np.linalg.norm(v2))
        if norm == 0:
            return 0.0
        return dot / norm
    except Exception as e:
        print(f"Cosine similarity error: {e}")
        return 0.0
