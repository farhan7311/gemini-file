import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [storeId, setStoreId] = useState('');
  const [files, setFiles] = useState([]);
  const [query, setQuery] = useState('');
  const [answer, setAnswer] = useState('');
  const [citations, setCitations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const API_URL = 'http://127.0.0.1:8000/api';

  // Create Store
  const handleCreateStore = async () => {
    setLoading(true);
    setMessage('');
    try {
      const response = await axios.post(`${API_URL}/create-store`, null, {
        params: { display_name: 'user-documents' }
      });
      setStoreId(response.data.store_id);
      setMessage(`✅ Store created successfully! Store ID: ${response.data.store_id}`);
    } catch (error) {
      setMessage(`❌ Error creating store: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle File Selection
  const handleFileChange = (e) => {
    setFiles(e.target.files);
  };

  // Upload Files
  const handleUpload = async () => {
    if (!storeId) {
      setMessage('❌ Please create a store first!');
      return;
    }
    if (files.length === 0) {
      setMessage('❌ Please select files to upload!');
      return;
    }

    setLoading(true);
    setMessage('');
    const formData = new FormData();
    formData.append('store_id', storeId);
    
    for (let i = 0; i < files.length; i++) {
      formData.append('files', files[i]);
    }

    try {
      const response = await axios.post(`${API_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage(`✅ ${response.data.message}`);
    } catch (error) {
      setMessage(`❌ Error uploading: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Query Documents
  const handleQuery = async () => {
    if (!storeId) {
      setMessage('❌ Please create a store and upload documents first!');
      return;
    }
    if (!query.trim()) {
      setMessage('❌ Please enter a query!');
      return;
    }

    setLoading(true);
    setMessage('');
    setAnswer('');
    setCitations([]);

    try {
      const response = await axios.post(`${API_URL}/query`, {
        store_id: storeId,
        query: query
      });
      setAnswer(response.data.answer);
      setCitations(response.data.citations || []);
    } catch (error) {
      setMessage(`❌ Error querying: ${error.response?.data?.detail || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🤖 Gemini File Search RAG</h1>
        <p>Upload documents and query them using Google's Gemini AI</p>
      </header>

      <div className="container">
        {/* Create Store Section */}
        <div className="card">
          <h2>📦 Create Document Store</h2>
          <button 
            onClick={handleCreateStore} 
            disabled={loading || storeId}
            className="btn-primary"
          >
            {storeId ? '✅ Store Created' : '🆕 Create New Store'}
          </button>
          {storeId && (
            <div className="store-info">
              <small>Store ID: {storeId}</small>
            </div>
          )}
        </div>

        {/* Upload Documents Section */}
        <div className="card">
          <h2>📤 Upload Documents</h2>
          <input 
            type="file" 
            multiple 
            onChange={handleFileChange}
            disabled={!storeId || loading}
            accept=".txt,.pdf,.md,.docx"
          />
          <button 
            onClick={handleUpload} 
            disabled={!storeId || loading || files.length === 0}
            className="btn-primary"
          >
            {loading ? '⏳ Uploading...' : '📤 Upload'}
          </button>
        </div>

        {/* Query Documents Section */}
        <div className="card">
          <h2>🔍 Query Your Documents</h2>
          <textarea 
            placeholder="Ask a question about your uploaded documents..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={!storeId || loading}
            rows="3"
          />
          <button 
            onClick={handleQuery} 
            disabled={!storeId || loading || !query.trim()}
            className="btn-primary"
          >
            {loading ? '⏳ Searching...' : '🔍 Search'}
          </button>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {/* Answer Display */}
        {answer && (
          <div className="card answer-card">
            <h2>💡 Answer</h2>
            <div className="answer-content" dangerouslySetInnerHTML={{ __html: answer }} />
            
            {citations.length > 0 && (
              <div className="citations">
                <h3>📚 Citations</h3>
                {citations.map((citation, idx) => (
                  <div key={idx} className="citation-item">
                    <strong>Citation {citation.citation_number}:</strong>
                    <p>{citation.preview}...</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
