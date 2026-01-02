from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class ConversionRequest(BaseModel):
    youtube_url: str


class ConversionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    video_id: str
    title: str
    thumbnail: str
    duration: str
    file_size: str
    download_url: str
    status: str = "completed"


class HistoryItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    video_id: str
    title: str
    thumbnail: str
    duration: str
    file_size: str
    converted_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


class HistoryItemCreate(BaseModel):
    video_id: str
    title: str
    thumbnail: str
    duration: str
    file_size: str


# Fetch actual YouTube video info using oEmbed API (no API key needed)
import httpx

async def get_youtube_video_info(video_id: str, youtube_url: str):
    """Fetch actual video title from YouTube using oEmbed API"""
    import random
    durations = ["2:45", "3:12", "3:45", "4:02", "4:30", "5:15"]
    sizes = ["3.2 MB", "3.8 MB", "4.5 MB", "5.1 MB", "5.8 MB", "6.2 MB"]
    
    # Default fallback
    title = f"YouTube Video ({video_id})"
    
    try:
        # Use YouTube oEmbed API to get video title
        oembed_url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={video_id}&format=json"
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(oembed_url)
            if response.status_code == 200:
                data = response.json()
                title = data.get("title", title)
    except Exception as e:
        logger.warning(f"Could not fetch video title: {e}")
    
    return {
        "title": title,
        "thumbnail": f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg",
        "duration": random.choice(durations),
        "file_size": random.choice(sizes)
    }


def extract_video_id(url: str) -> str:
    """Extract video ID from YouTube URL"""
    if "youtu.be/" in url:
        return url.split("youtu.be/")[1].split("?")[0]
    elif "youtube.com/watch" in url:
        if "v=" in url:
            return url.split("v=")[1].split("&")[0]
    elif "music.youtube.com" in url:
        if "v=" in url:
            return url.split("v=")[1].split("&")[0]
    return str(uuid.uuid4())[:11]


def validate_youtube_url(url: str) -> bool:
    """Validate if the URL is a valid YouTube URL"""
    valid_patterns = [
        "youtube.com/watch",
        "youtu.be/",
        "music.youtube.com"
    ]
    return any(pattern in url for pattern in valid_patterns)


@api_router.get("/")
async def root():
    return {"message": "Sonic MP3 Converter API - Gotta Go Fast!"}


@api_router.post("/convert", response_model=ConversionResponse)
async def convert_video(request: ConversionRequest):
    """Mock conversion endpoint that simulates YouTube to MP3 conversion"""
    
    if not validate_youtube_url(request.youtube_url):
        raise HTTPException(
            status_code=400,
            detail="Invalid YouTube URL. Please provide a valid YouTube or YouTube Music link."
        )
    
    video_id = extract_video_id(request.youtube_url)
    video_info = await get_youtube_video_info(video_id, request.youtube_url)
    
    return ConversionResponse(
        video_id=video_id,
        title=video_info["title"],
        thumbnail=video_info["thumbnail"],
        duration=video_info["duration"],
        file_size=video_info["file_size"],
        download_url=f"/api/download/{video_id}.mp3"
    )


@api_router.get("/download/{filename}")
async def download_file(filename: str):
    """Mock download endpoint - in real app, this would serve the MP3 file"""
    return {
        "message": "This is a mock download. In production, this would serve the actual MP3 file.",
        "filename": filename,
        "status": "ready"
    }


@api_router.post("/history", response_model=HistoryItem)
async def add_to_history(item: HistoryItemCreate):
    """Add a conversion to history"""
    history_item = HistoryItem(**item.model_dump())
    
    doc = history_item.model_dump()
    doc['converted_at'] = doc['converted_at'].isoformat()
    
    await db.conversion_history.insert_one(doc)
    return history_item


@api_router.get("/history", response_model=List[HistoryItem])
async def get_history():
    """Get conversion history"""
    history = await db.conversion_history.find(
        {}, 
        {"_id": 0}
    ).sort("converted_at", -1).to_list(50)
    
    for item in history:
        if isinstance(item['converted_at'], str):
            item['converted_at'] = datetime.fromisoformat(item['converted_at'])
    
    return history


@api_router.delete("/history")
async def clear_history():
    """Clear all conversion history"""
    result = await db.conversion_history.delete_many({})
    return {"message": f"Cleared {result.deleted_count} items from history"}


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
