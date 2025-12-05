from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.gemini_service import gemini_service

router = APIRouter()

class QueryRequest(BaseModel):
    store_id: str
    query: str

@router.post("/query")
async def query_documents(request: QueryRequest):
    try:
        result = gemini_service.query_documents(
            store_id=request.store_id,
            prompt=request.query
        )
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return result
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
