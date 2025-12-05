import { useState } from 'react';
import axios from 'axios';

function FileUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setMessage('');
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage('⚠️ Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setMessage('');
    
    try {
      const response = await axios.post('http://localhost:8000/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage(`✅ ${response.data.message}`);
      setFile(null);
      document.getElementById('fileInput').value = '';
      if (onUploadSuccess) onUploadSuccess();
    } catch (error) {
      setMessage(`❌ Error: ${error.response?.data?.detail || error.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h2>📤 Upload Documents</h2>
      <input 
        id="fileInput"
        type="file" 
        onChange={handleFileChange} 
        accept=".txt,.md,.pdf,.doc,.docx"
        style={styles.input}
      />
      <button 
        onClick={handleUpload} 
        disabled={uploading || !file} 
        style={{...styles.button, opacity: (uploading || !file) ? 0.6 : 1}}
      >
        {uploading ? '⏳ Uploading...' : '📤 Upload'}
      </button>
      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
}

const styles = {
  container: { 
    padding: '20px', 
    border: '2px solid #4285f4', 
    borderRadius: '8px', 
    marginBottom: '20px',
    backgroundColor: '#f8f9fa'
  },
  input: { 
    display: 'block', 
    marginBottom: '10px',
    padding: '8px'
  },
  button: { 
    padding: '10px 20px', 
    cursor: 'pointer',
    backgroundColor: '#4285f4',
    color: 'white',
    border: 'none',
    borderRadius: '5px',
    fontSize: '16px',
    fontWeight: 'bold'
  },
  message: { 
    marginTop: '15px', 
    padding: '10px',
    borderRadius: '5px',
    backgroundColor: '#e8f4f8'
  }
};

export default FileUpload;
