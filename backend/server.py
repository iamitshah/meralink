from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import httpx
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ.get('JWT_SECRET', 'meralink-secret-key-change-in-production')
JWT_ALGORITHM = "HS256"

class BlockType(str, Enum):
    LINK = "link"
    TEXT = "text"
    IMAGE = "image"
    VIDEO = "video"
    SOCIAL = "social"

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    username: Optional[str] = None
    picture: Optional[str] = None
    bio: Optional[str] = None
    created_at: datetime

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UsernameCheck(BaseModel):
    username: str

class UsernameUpdate(BaseModel):
    username: str

class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    picture: Optional[str] = None
    header_image: Optional[str] = None
    social_links: Optional[Dict[str, str]] = None

class Block(BaseModel):
    model_config = ConfigDict(extra="ignore")
    block_id: str
    user_id: str
    type: BlockType
    title: Optional[str] = None
    content: Optional[str] = None
    url: Optional[str] = None
    order: int
    folder_id: Optional[str] = None
    is_active: bool = True
    thumbnail: Optional[str] = None
    created_at: datetime

class BlockCreate(BaseModel):
    type: BlockType
    title: Optional[str] = None
    content: Optional[str] = None
    url: Optional[str] = None
    folder_id: Optional[str] = None
    thumbnail: Optional[str] = None

class BlockUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    url: Optional[str] = None
    is_active: Optional[bool] = None
    folder_id: Optional[str] = None
    thumbnail: Optional[str] = None

class BlockReorder(BaseModel):
    block_id: str
    order: int

class Folder(BaseModel):
    model_config = ConfigDict(extra="ignore")
    folder_id: str
    user_id: str
    name: str
    order: int
    is_open: bool = True
    created_at: datetime

class FolderCreate(BaseModel):
    name: str

class FolderUpdate(BaseModel):
    name: Optional[str] = None
    is_open: Optional[bool] = None

class SocialLinks(BaseModel):
    website: Optional[str] = None
    instagram: Optional[str] = None
    twitter: Optional[str] = None
    linkedin: Optional[str] = None
    youtube: Optional[str] = None
    tiktok: Optional[str] = None
    email: Optional[str] = None

class Theme(BaseModel):
    model_config = ConfigDict(extra="ignore")
    theme_id: str
    user_id: str
    background_color: str = "#FFFFFF"
    text_color: str = "#0A0A0A"
    button_color: str = "#4F46E5"
    button_text_color: str = "#FFFFFF"
    font_family: str = "DM Sans"
    button_style: str = "rounded"
    background_type: str = "solid"
    background_value: Optional[str] = None
    background_image: Optional[str] = None
    header_image: Optional[str] = None
    profile_shadow: int = 20
    profile_border: int = 4
    profile_border_color: str = "#4F46E5"
    card_shadow: bool = True
    card_corner: int = 12
    social_icon_size: int = 40
    collapse_bio: bool = False
    updated_at: datetime

class ThemeUpdate(BaseModel):
    background_color: Optional[str] = None
    text_color: Optional[str] = None
    button_color: Optional[str] = None
    button_text_color: Optional[str] = None
    font_family: Optional[str] = None
    button_style: Optional[str] = None
    background_type: Optional[str] = None
    background_value: Optional[str] = None
    background_image: Optional[str] = None
    header_image: Optional[str] = None
    profile_shadow: Optional[int] = None
    profile_border: Optional[int] = None
    profile_border_color: Optional[str] = None
    card_shadow: Optional[bool] = None
    card_corner: Optional[int] = None
    social_icon_size: Optional[int] = None
    collapse_bio: Optional[bool] = None

class AnalyticsEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    event_id: str
    user_id: str
    block_id: Optional[str] = None
    event_type: str
    timestamp: datetime
    metadata: Optional[Dict[str, Any]] = None

class PublicProfile(BaseModel):
    model_config = ConfigDict(extra="ignore")
    username: str
    name: str
    bio: Optional[str] = None
    picture: Optional[str] = None
    theme: Theme
    blocks: List[Block]
    folders: List[Folder]

class SessionData(BaseModel):
    id: str
    email: str
    name: str
    picture: str
    session_token: str

async def get_current_user(request: Request) -> User:
    session_token = request.cookies.get('session_token')
    
    if not session_token:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            session_token = auth_header.replace('Bearer ', '')
    
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    session_doc = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session_doc:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    expires_at = session_doc["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")
    
    user_doc = await db.users.find_one({"user_id": session_doc["user_id"]}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="User not found")
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

@api_router.post("/auth/register")
async def register(user_data: UserCreate, response: Response):
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    password_hash = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt())
    
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    new_user = {
        "user_id": user_id,
        "email": user_data.email,
        "name": user_data.name,
        "password_hash": password_hash.decode('utf-8'),
        "username": None,
        "picture": None,
        "bio": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(new_user)
    
    session_token = f"session_{uuid.uuid4().hex[:16]}"
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

@api_router.post("/auth/login")
async def login(credentials: UserLogin, response: Response):
    user_doc = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user_doc['password_hash'].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    session_token = f"session_{uuid.uuid4().hex[:16]}"
    await db.user_sessions.insert_one({
        "user_id": user_doc["user_id"],
        "session_token": session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    })
    
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

@api_router.post("/auth/google/session")
async def exchange_session(request: Request, response: Response):
    session_id = request.headers.get('X-Session-ID')
    if not session_id:
        raise HTTPException(status_code=400, detail="Session ID required")
    
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session ID")
        
        session_data = SessionData(**resp.json())
    
    user_doc = await db.users.find_one({"email": session_data.email}, {"_id": 0})
    
    if user_doc:
        user_id = user_doc["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {
                "name": session_data.name,
                "picture": session_data.picture
            }}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        new_user = {
            "user_id": user_id,
            "email": session_data.email,
            "name": session_data.name,
            "username": None,
            "picture": session_data.picture,
            "bio": None,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(new_user)
    
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_data.session_token,
        "expires_at": datetime.now(timezone.utc) + timedelta(days=7),
        "created_at": datetime.now(timezone.utc)
    })
    
    response.set_cookie(
        key="session_token",
        value=session_data.session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7*24*60*60
    )
    
    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get('session_token')
    if session_token:
        await db.user_sessions.delete_many({"session_token": session_token})
        response.delete_cookie(key="session_token", path="/")
    return {"message": "Logged out successfully"}

@api_router.post("/username/check")
async def check_username(data: UsernameCheck):
    username = data.username.lower().strip()
    if len(username) < 3 or len(username) > 30:
        return {"available": False, "message": "Username must be 3-30 characters"}
    
    existing = await db.users.find_one({"username": username})
    if existing:
        return {"available": False, "message": "Username already taken"}
    
    return {"available": True, "message": "Username available"}

@api_router.post("/username/claim")
async def claim_username(data: UsernameUpdate, current_user: User = Depends(get_current_user)):
    username = data.username.lower().strip()
    if len(username) < 3 or len(username) > 30:
        raise HTTPException(status_code=400, detail="Username must be 3-30 characters")
    
    existing = await db.users.find_one({"username": username})
    if existing and existing.get('user_id') != current_user.user_id:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    await db.users.update_one(
        {"user_id": current_user.user_id},
        {"$set": {"username": username}}
    )
    
    theme_id = f"theme_{uuid.uuid4().hex[:12]}"
    await db.themes.insert_one({
        "theme_id": theme_id,
        "user_id": current_user.user_id,
        "background_color": "#FFFFFF",
        "text_color": "#0A0A0A",
        "button_color": "#4F46E5",
        "button_text_color": "#FFFFFF",
        "font_family": "DM Sans",
        "button_style": "rounded",
        "background_type": "solid",
        "background_value": None,
        "updated_at": datetime.now(timezone.utc)
    })
    
    return {"username": username, "message": "Username claimed successfully"}

@api_router.put("/profile")
async def update_profile(data: ProfileUpdate, current_user: User = Depends(get_current_user)):
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        await db.users.update_one(
            {"user_id": current_user.user_id},
            {"$set": update_data}
        )
    
    user_doc = await db.users.find_one({"user_id": current_user.user_id}, {"_id": 0})
    if isinstance(user_doc['created_at'], str):
        user_doc['created_at'] = datetime.fromisoformat(user_doc['created_at'])
    
    return User(**user_doc)

@api_router.get("/blocks", response_model=List[Block])
async def get_blocks(current_user: User = Depends(get_current_user)):
    blocks_cursor = db.blocks.find({"user_id": current_user.user_id}, {"_id": 0}).sort("order", 1)
    blocks = await blocks_cursor.to_list(1000)
    
    for block in blocks:
        if isinstance(block['created_at'], str):
            block['created_at'] = datetime.fromisoformat(block['created_at'])
    
    return [Block(**block) for block in blocks]

@api_router.post("/blocks", response_model=Block)
async def create_block(data: BlockCreate, current_user: User = Depends(get_current_user)):
    max_order = await db.blocks.find_one(
        {"user_id": current_user.user_id},
        {"_id": 0, "order": 1},
        sort=[("order", -1)]
    )
    
    next_order = (max_order["order"] + 1) if max_order else 0
    
    block_id = f"block_{uuid.uuid4().hex[:12]}"
    new_block = {
        "block_id": block_id,
        "user_id": current_user.user_id,
        "type": data.type,
        "title": data.title,
        "content": data.content,
        "url": data.url,
        "order": next_order,
        "folder_id": data.folder_id,
        "is_active": True,
        "thumbnail": data.thumbnail,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.blocks.insert_one(new_block)
    
    new_block['created_at'] = datetime.fromisoformat(new_block['created_at'])
    return Block(**new_block)

@api_router.put("/blocks/{block_id}", response_model=Block)
async def update_block(block_id: str, data: BlockUpdate, current_user: User = Depends(get_current_user)):
    block = await db.blocks.find_one({"block_id": block_id, "user_id": current_user.user_id}, {"_id": 0})
    if not block:
        raise HTTPException(status_code=404, detail="Block not found")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        await db.blocks.update_one(
            {"block_id": block_id},
            {"$set": update_data}
        )
    
    block_doc = await db.blocks.find_one({"block_id": block_id}, {"_id": 0})
    if isinstance(block_doc['created_at'], str):
        block_doc['created_at'] = datetime.fromisoformat(block_doc['created_at'])
    
    return Block(**block_doc)

@api_router.delete("/blocks/{block_id}")
async def delete_block(block_id: str, current_user: User = Depends(get_current_user)):
    result = await db.blocks.delete_one({"block_id": block_id, "user_id": current_user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Block not found")
    return {"message": "Block deleted"}

@api_router.post("/blocks/reorder")
async def reorder_blocks(blocks: List[BlockReorder], current_user: User = Depends(get_current_user)):
    for block_data in blocks:
        await db.blocks.update_one(
            {"block_id": block_data.block_id, "user_id": current_user.user_id},
            {"$set": {"order": block_data.order}}
        )
    return {"message": "Blocks reordered"}

@api_router.get("/folders", response_model=List[Folder])
async def get_folders(current_user: User = Depends(get_current_user)):
    folders_cursor = db.folders.find({"user_id": current_user.user_id}, {"_id": 0}).sort("order", 1)
    folders = await folders_cursor.to_list(1000)
    
    for folder in folders:
        if isinstance(folder['created_at'], str):
            folder['created_at'] = datetime.fromisoformat(folder['created_at'])
    
    return [Folder(**folder) for folder in folders]

@api_router.post("/folders", response_model=Folder)
async def create_folder(data: FolderCreate, current_user: User = Depends(get_current_user)):
    max_order = await db.folders.find_one(
        {"user_id": current_user.user_id},
        {"_id": 0, "order": 1},
        sort=[("order", -1)]
    )
    
    next_order = (max_order["order"] + 1) if max_order else 0
    
    folder_id = f"folder_{uuid.uuid4().hex[:12]}"
    new_folder = {
        "folder_id": folder_id,
        "user_id": current_user.user_id,
        "name": data.name,
        "order": next_order,
        "is_open": True,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.folders.insert_one(new_folder)
    
    new_folder['created_at'] = datetime.fromisoformat(new_folder['created_at'])
    return Folder(**new_folder)

@api_router.put("/folders/{folder_id}", response_model=Folder)
async def update_folder(folder_id: str, data: FolderUpdate, current_user: User = Depends(get_current_user)):
    folder = await db.folders.find_one({"folder_id": folder_id, "user_id": current_user.user_id}, {"_id": 0})
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        await db.folders.update_one(
            {"folder_id": folder_id},
            {"$set": update_data}
        )
    
    folder_doc = await db.folders.find_one({"folder_id": folder_id}, {"_id": 0})
    if isinstance(folder_doc['created_at'], str):
        folder_doc['created_at'] = datetime.fromisoformat(folder_doc['created_at'])
    
    return Folder(**folder_doc)

@api_router.delete("/folders/{folder_id}")
async def delete_folder(folder_id: str, current_user: User = Depends(get_current_user)):
    await db.blocks.update_many(
        {"folder_id": folder_id, "user_id": current_user.user_id},
        {"$set": {"folder_id": None}}
    )
    
    result = await db.folders.delete_one({"folder_id": folder_id, "user_id": current_user.user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Folder not found")
    return {"message": "Folder deleted"}

@api_router.get("/theme", response_model=Theme)
async def get_theme(current_user: User = Depends(get_current_user)):
    theme_doc = await db.themes.find_one({"user_id": current_user.user_id}, {"_id": 0})
    if not theme_doc:
        theme_id = f"theme_{uuid.uuid4().hex[:12]}"
        theme_doc = {
            "theme_id": theme_id,
            "user_id": current_user.user_id,
            "background_color": "#FFFFFF",
            "text_color": "#0A0A0A",
            "button_color": "#4F46E5",
            "button_text_color": "#FFFFFF",
            "font_family": "DM Sans",
            "button_style": "rounded",
            "background_type": "solid",
            "background_value": None,
            "updated_at": datetime.now(timezone.utc).isoformat()
        }
        await db.themes.insert_one(theme_doc)
    
    if isinstance(theme_doc['updated_at'], str):
        theme_doc['updated_at'] = datetime.fromisoformat(theme_doc['updated_at'])
    
    return Theme(**theme_doc)

@api_router.put("/theme", response_model=Theme)
async def update_theme(data: ThemeUpdate, current_user: User = Depends(get_current_user)):
    theme_doc = await db.themes.find_one({"user_id": current_user.user_id}, {"_id": 0})
    if not theme_doc:
        raise HTTPException(status_code=404, detail="Theme not found")
    
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc)
    
    await db.themes.update_one(
        {"user_id": current_user.user_id},
        {"$set": update_data}
    )
    
    theme_doc = await db.themes.find_one({"user_id": current_user.user_id}, {"_id": 0})
    if isinstance(theme_doc['updated_at'], str):
        theme_doc['updated_at'] = datetime.fromisoformat(theme_doc['updated_at'])
    
    return Theme(**theme_doc)

@api_router.post("/analytics/track")
async def track_analytics(event_type: str, block_id: Optional[str] = None, username: Optional[str] = None):
    if username:
        user_doc = await db.users.find_one({"username": username}, {"_id": 0})
        if not user_doc:
            raise HTTPException(status_code=404, detail="User not found")
        user_id = user_doc["user_id"]
    else:
        raise HTTPException(status_code=400, detail="Username required")
    
    event_id = f"event_{uuid.uuid4().hex[:12]}"
    await db.analytics.insert_one({
        "event_id": event_id,
        "user_id": user_id,
        "block_id": block_id,
        "event_type": event_type,
        "timestamp": datetime.now(timezone.utc),
        "metadata": {}
    })
    
    return {"message": "Event tracked"}

@api_router.get("/analytics/stats")
async def get_analytics(current_user: User = Depends(get_current_user)):
    total_views = await db.analytics.count_documents({
        "user_id": current_user.user_id,
        "event_type": "view"
    })
    
    total_clicks = await db.analytics.count_documents({
        "user_id": current_user.user_id,
        "event_type": "click"
    })
    
    blocks = await db.blocks.find({"user_id": current_user.user_id}, {"_id": 0}).to_list(1000)
    
    block_stats = []
    for block in blocks:
        clicks = await db.analytics.count_documents({
            "user_id": current_user.user_id,
            "block_id": block["block_id"],
            "event_type": "click"
        })
        block_stats.append({
            "block_id": block["block_id"],
            "title": block.get("title", "Untitled"),
            "type": block["type"],
            "clicks": clicks
        })
    
    return {
        "total_views": total_views,
        "total_clicks": total_clicks,
        "block_stats": block_stats
    }

@api_router.get("/public/{username}", response_model=PublicProfile)
async def get_public_profile(username: str):
    user_doc = await db.users.find_one({"username": username.lower()}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=404, detail="Profile not found")
    
    blocks_cursor = db.blocks.find(
        {"user_id": user_doc["user_id"], "is_active": True},
        {"_id": 0}
    ).sort("order", 1)
    blocks = await blocks_cursor.to_list(1000)
    
    for block in blocks:
        if isinstance(block['created_at'], str):
            block['created_at'] = datetime.fromisoformat(block['created_at'])
    
    folders_cursor = db.folders.find({"user_id": user_doc["user_id"]}, {"_id": 0}).sort("order", 1)
    folders = await folders_cursor.to_list(1000)
    
    for folder in folders:
        if isinstance(folder['created_at'], str):
            folder['created_at'] = datetime.fromisoformat(folder['created_at'])
    
    theme_doc = await db.themes.find_one({"user_id": user_doc["user_id"]}, {"_id": 0})
    if not theme_doc:
        theme_doc = {
            "theme_id": f"theme_{uuid.uuid4().hex[:12]}",
            "user_id": user_doc["user_id"],
            "background_color": "#FFFFFF",
            "text_color": "#0A0A0A",
            "button_color": "#4F46E5",
            "button_text_color": "#FFFFFF",
            "font_family": "DM Sans",
            "button_style": "rounded",
            "background_type": "solid",
            "background_value": None,
            "updated_at": datetime.now(timezone.utc)
        }
    
    if isinstance(theme_doc['updated_at'], str):
        theme_doc['updated_at'] = datetime.fromisoformat(theme_doc['updated_at'])
    
    return PublicProfile(
        username=user_doc["username"],
        name=user_doc["name"],
        bio=user_doc.get("bio"),
        picture=user_doc.get("picture"),
        theme=Theme(**theme_doc),
        blocks=[Block(**block) for block in blocks],
        folders=[Folder(**folder) for folder in folders]
    )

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