from google import genai
from google.genai import types
import time
import os
import mimetypes


class GeminiService:
    def __init__(self):
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY not found in environment variables.")
        
        self.client = genai.Client(api_key=api_key)
        self.stores = {}
        self.uploaded_files = {}  # Track uploaded files per store
    
    def create_file_search_store(self, display_name="user-documents"):
        """Create a new file search store"""
        try:
            file_search_store = self.client.file_search_stores.create(
                config={'display_name': display_name}
            )
            store_id = file_search_store.name
            self.stores[store_id] = file_search_store
            self.uploaded_files[store_id] = []
            return store_id
        except Exception as e:
            raise Exception(f"Store creation failed: {str(e)}")
    
    def upload_document(self, store_id, file_path, display_name=None, metadata=None):
        """Upload document to Gemini and track in store"""
        if store_id not in self.stores:
            raise ValueError(f"Store {store_id} not found. Create a store first.")
        
        display_name = display_name or os.path.basename(file_path)
        
        try:
            # Upload file to Gemini Files API
            uploaded_file = self.client.files.upload(file=file_path)
            
            # Track the file for this store
            self.uploaded_files[store_id].append({
                'file': uploaded_file,
                'display_name': display_name,
                'path': file_path
            })
            
            return {"status": "success", "message": f"{display_name} uploaded successfully"}
        
        except Exception as e:
            raise Exception(f"Upload failed: {str(e)}")
    
    def query_documents(self, store_id, prompt, metadata_filter=None):
        """Query documents using Gemini"""
        if store_id not in self.stores or not self.uploaded_files.get(store_id):
            return {"error": "No documents uploaded yet"}
        
        try:
            # Get all uploaded files for this store
            files = [item['file'] for item in self.uploaded_files[store_id]]
            
            # Create parts list with text and file URIs
            parts = [f"{prompt}\n\nPlease answer based on the provided documents."]
            
            # Add file parts
            for file in files:
                parts.append(types.Part.from_uri(file_uri=file.uri, mime_type=file.mime_type))
            
            # Query using Gemini with the uploaded files
            response = self.client.models.generate_content(
                model="gemini-2.0-flash-exp",
                contents=parts
            )
            
            return {
                "answer": response.text,
                "citations": []
            }
        
        except Exception as e:
            return {"error": f"Query failed: {str(e)}"}
    
    def list_documents(self, store_id):
        """List all documents in the store"""
        if store_id not in self.uploaded_files:
            return []
        
        return [
            {
                'name': item['file'].name,
                'display_name': item['display_name']
            }
            for item in self.uploaded_files[store_id]
        ]


gemini_service = GeminiService()
