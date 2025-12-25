from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import aiohttp

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

RADIO_BROWSER_APIS = [
    "https://de1.api.radio-browser.info/json",
    "https://fr1.api.radio-browser.info/json",
    "https://nl1.api.radio-browser.info/json"
]

async def fetch_from_radio_browser(endpoint, params=None):
    """Try multiple Radio Browser API servers with fallback"""
    for api_url in RADIO_BROWSER_APIS:
        try:
            async with aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=10)) as session:
                async with session.get(f"{api_url}{endpoint}", params=params) as resp:
                    if resp.status == 200:
                        return await resp.json()
        except Exception as e:
            logger.warning(f"Failed to fetch from {api_url}: {str(e)}")
            continue
    raise HTTPException(status_code=503, detail="All Radio Browser API servers unavailable")

class FavoriteStation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    stationuuid: str
    name: str
    url: str
    favicon: Optional[str] = None
    country: Optional[str] = None
    tags: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HistoryStation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    stationuuid: str
    name: str
    url: str
    favicon: Optional[str] = None
    country: Optional[str] = None
    tags: Optional[str] = None
    played_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FavoriteStationCreate(BaseModel):
    stationuuid: str
    name: str
    url: str
    favicon: Optional[str] = None
    country: Optional[str] = None
    tags: Optional[str] = None

class HistoryStationCreate(BaseModel):
    stationuuid: str
    name: str
    url: str
    favicon: Optional[str] = None
    country: Optional[str] = None
    tags: Optional[str] = None

@api_router.get("/")
async def root():
    return {"message": "SonicMap API"}

@api_router.get("/stations/search")
async def search_stations(name: Optional[str] = None, country: Optional[str] = None, 
                         tag: Optional[str] = None, limit: int = 50):
    try:
        async with aiohttp.ClientSession() as session:
            params = {"limit": limit, "order": "votes", "reverse": "true"}
            if name:
                params["name"] = name
            if country:
                params["country"] = country
            if tag:
                params["tag"] = tag
            
            async with session.get(f"{RADIO_BROWSER_API}/stations/search", params=params) as resp:
                if resp.status == 200:
                    stations = await resp.json()
                    return stations
                else:
                    raise HTTPException(status_code=resp.status, detail="Failed to fetch stations")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/stations/popular")
async def get_popular_stations(limit: int = 50):
    try:
        async with aiohttp.ClientSession() as session:
            params = {"limit": limit, "order": "votes", "reverse": "true"}
            async with session.get(f"{RADIO_BROWSER_API}/stations/search", params=params) as resp:
                if resp.status == 200:
                    return await resp.json()
                else:
                    raise HTTPException(status_code=resp.status, detail="Failed to fetch popular stations")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/countries")
async def get_countries():
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{RADIO_BROWSER_API}/countries") as resp:
                if resp.status == 200:
                    countries = await resp.json()
                    return sorted([c for c in countries if c.get('stationcount', 0) > 0], 
                                key=lambda x: x.get('stationcount', 0), reverse=True)[:100]
                else:
                    raise HTTPException(status_code=resp.status, detail="Failed to fetch countries")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/tags")
async def get_tags():
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{RADIO_BROWSER_API}/tags") as resp:
                if resp.status == 200:
                    tags = await resp.json()
                    return sorted([t for t in tags if t.get('stationcount', 0) > 0], 
                                key=lambda x: x.get('stationcount', 0), reverse=True)[:100]
                else:
                    raise HTTPException(status_code=resp.status, detail="Failed to fetch tags")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/favorites", response_model=FavoriteStation)
async def add_favorite(station: FavoriteStationCreate):
    existing = await db.favorites.find_one({"stationuuid": station.stationuuid}, {"_id": 0})
    if existing:
        if isinstance(existing.get('created_at'), str):
            existing['created_at'] = datetime.fromisoformat(existing['created_at'])
        return FavoriteStation(**existing)
    
    station_dict = station.model_dump()
    station_obj = FavoriteStation(**station_dict)
    doc = station_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.favorites.insert_one(doc)
    return station_obj

@api_router.get("/favorites", response_model=List[FavoriteStation])
async def get_favorites():
    favorites = await db.favorites.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for fav in favorites:
        if isinstance(fav.get('created_at'), str):
            fav['created_at'] = datetime.fromisoformat(fav['created_at'])
    return favorites

@api_router.delete("/favorites/{stationuuid}")
async def remove_favorite(stationuuid: str):
    result = await db.favorites.delete_one({"stationuuid": stationuuid})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Favorite not found")
    return {"message": "Favorite removed"}

@api_router.post("/history", response_model=HistoryStation)
async def add_history(station: HistoryStationCreate):
    station_dict = station.model_dump()
    station_obj = HistoryStation(**station_dict)
    doc = station_obj.model_dump()
    doc['played_at'] = doc['played_at'].isoformat()
    await db.history.insert_one(doc)
    return station_obj

@api_router.get("/history", response_model=List[HistoryStation])
async def get_history(limit: int = 50):
    history = await db.history.find({}, {"_id": 0}).sort("played_at", -1).to_list(limit)
    for item in history:
        if isinstance(item.get('played_at'), str):
            item['played_at'] = datetime.fromisoformat(item['played_at'])
    return history

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()