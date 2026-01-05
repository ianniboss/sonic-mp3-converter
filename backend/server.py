from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import FileResponse
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import tempfile
import shutil
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
import uuid
import httpx
import yt_dlp
import asyncio
from concurrent.futures import ThreadPoolExecutor
import glob

# Find FFmpeg installation
def find_ffmpeg():
    """Find FFmpeg executable path"""
    # Check if already in PATH
    if shutil.which('ffmpeg'):
        return shutil.which('ffmpeg')
    
    # Check WinGet packages directory (Windows)
    local_app_data = os.environ.get('LOCALAPPDATA', '')
    if local_app_data:
        winget_pattern = os.path.join(local_app_data, 'Microsoft', 'WinGet', 'Packages', '**', 'ffmpeg.exe')
        matches = glob.glob(winget_pattern, recursive=True)
        if matches:
            return matches[0]
    
    # Check common Windows paths
    common_paths = [
        r'C:\ffmpeg\bin\ffmpeg.exe',
        r'C:\Program Files\ffmpeg\bin\ffmpeg.exe',
        r'C:\Program Files (x86)\ffmpeg\bin\ffmpeg.exe',
    ]
    for path in common_paths:
        if os.path.exists(path):
            return path
    
    return None

FFMPEG_PATH = find_ffmpeg()
if FFMPEG_PATH:
    # Add FFmpeg directory to PATH for yt-dlp to find it
    ffmpeg_dir = os.path.dirname(FFMPEG_PATH)
    os.environ['PATH'] = ffmpeg_dir + os.pathsep + os.environ.get('PATH', '')
    logging.info(f"Found FFmpeg at: {FFMPEG_PATH}")
else:
    logging.warning("FFmpeg not found! Audio conversion may fail.")

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create downloads directory
DOWNLOADS_DIR = Path(tempfile.gettempdir()) / "sonic_mp3_downloads"
DOWNLOADS_DIR.mkdir(exist_ok=True)

# Thread pool for running yt-dlp in background
executor = ThreadPoolExecutor(max_workers=4)

# Store for tracking conversions
conversion_store = {}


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


def format_duration(seconds: int) -> str:
    """Format seconds into MM:SS or HH:MM:SS"""
    if seconds is None:
        return "0:00"
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def format_file_size(bytes_size: int) -> str:
    """Format bytes into human readable size"""
    if bytes_size is None:
        return "Unknown"
    for unit in ['B', 'KB', 'MB', 'GB']:
        if bytes_size < 1024:
            return f"{bytes_size:.1f} {unit}"
        bytes_size /= 1024
    return f"{bytes_size:.1f} GB"


def download_and_convert(youtube_url: str, video_id: str) -> dict:
    """Download YouTube video and convert to MP3 using yt-dlp"""
    output_path = DOWNLOADS_DIR / f"{video_id}.mp3"
    
    ydl_opts = {
        'format': 'bestaudio/best',
        'postprocessors': [{
            'key': 'FFmpegExtractAudio',
            'preferredcodec': 'mp3',
            'preferredquality': '192',
        }],
        'outtmpl': str(DOWNLOADS_DIR / f"{video_id}.%(ext)s"),
        'quiet': True,
        'no_warnings': True,
        'extract_flat': False,
    }
    
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Extract info first
            info = ydl.extract_info(youtube_url, download=True)
            
            title = info.get('title', 'Unknown Title')
            duration = info.get('duration', 0)
            thumbnail = info.get('thumbnail', f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg")
            
            # Get file size
            file_size = 0
            if output_path.exists():
                file_size = output_path.stat().st_size
            
            return {
                'success': True,
                'title': title,
                'duration': format_duration(duration),
                'thumbnail': thumbnail,
                'file_size': format_file_size(file_size),
                'file_path': str(output_path)
            }
    except Exception as e:
        logger.error(f"Download error: {str(e)}")
        return {
            'success': False,
            'error': str(e)
        }


@api_router.get("/")
async def root():
    return {"message": "Sonic MP3 Converter API - Gotta Go Fast!"}


@api_router.post("/convert", response_model=ConversionResponse)
async def convert_video(request: ConversionRequest):
    """Convert YouTube video to MP3"""
    
    if not validate_youtube_url(request.youtube_url):
        raise HTTPException(
            status_code=400,
            detail="Invalid YouTube URL. Please provide a valid YouTube or YouTube Music link."
        )
    
    video_id = extract_video_id(request.youtube_url)
    conversion_id = str(uuid.uuid4())
    
    logger.info(f"Starting conversion for video: {video_id}")
    
    # Run download in thread pool to not block
    loop = asyncio.get_event_loop()
    result = await loop.run_in_executor(
        executor, 
        download_and_convert, 
        request.youtube_url, 
        video_id
    )
    
    if not result['success']:
        raise HTTPException(
            status_code=500,
            detail=f"Conversion failed: {result.get('error', 'Unknown error')}"
        )
    
    # Store conversion info
    conversion_store[video_id] = {
        'file_path': result['file_path'],
        'title': result['title']
    }
    
    return ConversionResponse(
        id=conversion_id,
        video_id=video_id,
        title=result['title'],
        thumbnail=result['thumbnail'],
        duration=result['duration'],
        file_size=result['file_size'],
        download_url=f"/api/download/{video_id}"
    )


@api_router.get("/download/{video_id}")
async def download_file(video_id: str):
    """Download the converted MP3 file"""
    
    # Check if file exists
    file_path = DOWNLOADS_DIR / f"{video_id}.mp3"
    
    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="File not found. Please convert the video first."
        )
    
    # Get title for filename
    title = conversion_store.get(video_id, {}).get('title', video_id)
    # Sanitize filename
    safe_title = "".join(c for c in title if c.isalnum() or c in (' ', '-', '_')).rstrip()
    
    return FileResponse(
        path=str(file_path),
        media_type="audio/mpeg",
        filename=f"{safe_title}.mp3",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_title}.mp3"'
        }
    )


# Cleanup old files periodically (files older than 1 hour)
def cleanup_old_files():
    """Remove files older than 1 hour"""
    import time
    current_time = time.time()
    for file_path in DOWNLOADS_DIR.glob("*.mp3"):
        if current_time - file_path.stat().st_mtime > 3600:  # 1 hour
            try:
                file_path.unlink()
                logger.info(f"Cleaned up old file: {file_path}")
            except Exception as e:
                logger.error(f"Failed to clean up {file_path}: {e}")


# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    """Clean up old files on startup"""
    cleanup_old_files()
