import { useState } from 'react';
import axios from 'axios';

function QueryInterface() {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleQuery = async () => {
    if (!prompt.trim()) {
      alert('Please enter a question');
      return;
    }

    setLoading(true);
    setResult(null);
    
    try {
      const response = await axios.post('http://localhost:8000/api/query', { 
        prompt: prompt.trim() 
      });
      setResult(response.data);
    } catch (error) {
      setResult({ 
        error: error.response?.data?.detail || error.message 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleQuery();
    }
  };

  return (
    <div style={styles.container}>
      <h2>🔍 Query Your Documents</h2>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Ask a question about your uploaded documents..."
        rows="4"
        style={styles.textarea}
      />
      <button 
        onClick={handleQuery} 
        disabled={loading || !prompt.trim()} 
        style={{...styles.button, opacity: (loading || !prompt.trim()) ? 0.6 : 1}}
      >
        {loading ? '🔄 Searching...' : '🔍 Search'}
      </button>

      {result && (
        <div style={styles.result}>
          {result.error ? (
            <div style={styles.error}>
              <strong>❌ Error:</strong> {result.error}
            </div>
          ) : (
            <>
              <h3 style={styles.answerHeader}>💡 Answer:</h3>
              <div style={styles.answer}>{result.answer}</div>
              
              {result.citations && result.citations.length > 0 && (
                <>
                  <h4 style={styles.citationsHeader}>📚 Citations ({result.citations.length}):</h4>
                  {result.citations.map((citation) => (
                    <div key={citation.citation_number} style={styles.citation}>
                      <strong>Citation {citation.citation_number}</strong> 
                      <span style={styles.citationMeta}> ({citation.context_length} characters)</span>
                      <p style={styles.citationPreview}>{citation.preview}...</p>
                    </div>
                  ))}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { 
    padding: '20px', 
    border: '2px solid #4285f4', 
    borderRadius: '8px',
    backgroundColor: '#f8f9fa'
  },
  textarea: { 
    width: '100%', 
    padding: '12px', 
    marginBottom: '10px',
    borderRadius: '5px',
    border: '1px solid #ccc',
    fontSize: '14px',
    fontFamily: 'inherit',
    resize: 'vertical'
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
  result: { 
    marginTop: '20px', 
    padding: '20px', 
    backgroundColor: '#ffffff', 
    borderRadius: '8px',
    border: '1px solid #ddd'
  },
  error: {
    color: '#d32f2f',
    padding: '15px',
    backgroundColor: '#ffebee',
    borderRadius: '5px'
  },
  answerHeader: {
    color: '#1976d2',
    marginTop: 0
  },
  answer: { 
    whiteSpace: 'pre-wrap', 
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: '#f5f5f5',
    borderRadius: '5px',
    lineHeight: '1.6'
  },
  citationsHeader: {
    color: '#1976d2',
    marginTop: '20px',
    marginBottom: '10px'
  },
  citation: { 
    padding: '12px', 
    marginBottom: '10px', 
    backgroundColor: '#f8f9fa', 
    borderRadius: '5px',
    borderLeft: '4px solid #4285f4'
  },
  citationMeta: {
    fontSize: '12px',
    color: '#666',
    marginLeft: '5px'
  },
  citationPreview: {
    marginTop: '8px',
    fontSize: '13px',
    color: '#555',
    fontStyle: 'italic'
  }
};

export default QueryInterface;
