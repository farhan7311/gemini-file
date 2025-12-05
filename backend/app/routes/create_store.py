from fastapi import APIRouter, HTTPException, Query
from app.services.gemini_service import gemini_service

router = APIRouter()

@router.post("/create-store")
async def create_store(display_name: str = Query(default="user-documents")):
    try:
        store_id = gemini_service.create_file_search_store(display_name)
        return {
            "success": True,
            "store_id": store_id,
            "message": f"Store '{display_name}' created successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
