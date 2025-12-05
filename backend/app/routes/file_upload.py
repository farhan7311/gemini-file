from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from app.services.gemini_service import gemini_service
import os

router = APIRouter()

@router.post("/upload")
async def upload_files(
    store_id: str = Form(...),
    files: list[UploadFile] = File(...)
):
    try:
        uploaded_files = []
        
        for file in files:
            # Save file temporarily
            file_path = f"uploads/{file.filename}"
            os.makedirs("uploads", exist_ok=True)
            
            # Write file content
            with open(file_path, "wb") as f:
                content = await file.read()
                f.write(content)
            
            # Upload to Gemini using the simplified method
            result = gemini_service.upload_document(
                store_id=store_id,
                file_path=file_path,
                display_name=file.filename
            )
            
            uploaded_files.append(file.filename)
            
            # Clean up temporary file after upload
            # os.remove(file_path)  # Commented out - keep files for now
        
        return {
            "success": True,
            "message": f"Uploaded {len(uploaded_files)} file(s) successfully",
            "files": uploaded_files
        }
    
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
