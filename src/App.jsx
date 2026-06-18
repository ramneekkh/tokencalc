import { useState } from 'react';

const ENGLISH_PROMPT = "The rapid evolution of artificial intelligence has introduced new challenges and opportunities in the field of software engineering. As language models become more sophisticated, they are increasingly capable of writing, debugging, and explaining code. This paradigm shift requires developers to adapt their workflows and learn how to effectively collaborate with AI assistants.";
const THAI_PROMPT = "วิวัฒนาการอย่างรวดเร็วของปัญญาประดิษฐ์ได้นำเสนอความท้าทายและโอกาสใหม่ๆ ในสาขาวิศวกรรมซอฟต์แวร์ เมื่อโมเดลภาษาซับซ้อนมากขึ้น พวกมันก็สามารถเขียน แก้จุดบกพร่อง และอธิบายโค้ดได้ดีขึ้น การเปลี่ยนกระบวนทัศน์นี้ทำให้นักพัฒนาต้องปรับตัวและเรียนรู้วิธีการทำงานร่วมกับผู้ช่วย AI อย่างมีประสิทธิภาพ";

const MODELS = [
  { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash', provider: 'gemini' },
  { id: 'gemini-3.1-flash-lite', name: 'Gemini 3.1 Flash lite', provider: 'gemini' },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6', provider: 'anthropic' },
  { id: 'claude-opus-4-8', name: 'Claude Opus 4.8', provider: 'anthropic' },
];

function App() {
  const [projectId, setProjectId] = useState('');
  const [location, setLocation] = useState('us-central1');
  const [prompt, setPrompt] = useState('');
  const [selectedModels, setSelectedModels] = useState([]);
  const [results, setResults] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleModelToggle = (modelId) => {
    setSelectedModels(prev => 
      prev.includes(modelId) 
        ? prev.filter(id => id !== modelId)
        : [...prev, modelId]
    );
  };

  const handleCountTokens = async () => {
    if (!projectId) {
      setError('Please enter a GCP Project ID.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    if (selectedModels.length === 0) {
      setError('Please select at least one model.');
      return;
    }

    setError('');
    setIsLoading(true);
    const newResults = { ...results };

    try {
      // Create promises for all selected models
      const promises = selectedModels.map(async (modelId) => {
        try {
          const res = await fetch('http://localhost:3001/api/count-tokens', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              projectId,
              location,
              prompt,
              model: modelId
            })
          });
          
          if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error || 'Request failed');
          }
          
          const data = await res.json();
          newResults[modelId] = data.tokens;
        } catch (err) {
          console.error(`Error for ${modelId}:`, err);
          newResults[modelId] = 'Error';
        }
      });

      await Promise.all(promises);
      setResults(newResults);
    } catch (err) {
      setError('An unexpected error occurred while communicating with the server.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header>
        <h1>Tokenizer Comparator</h1>
        <p className="subtitle">Analyze token consumption across Gemini and Anthropic models on Vertex AI</p>
      </header>

      <div className="grid">
        <div className="left-panel">
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 className="section-title">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              Vertex AI Configuration
            </h2>
            <div className="form-group">
              <label htmlFor="projectId">GCP Project ID</label>
              <input 
                type="text" 
                id="projectId" 
                placeholder="e.g. my-gcp-project-123" 
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="location">Location (Region)</label>
              <input 
                type="text" 
                id="location" 
                placeholder="e.g. us-central1" 
                value={location}
                onChange={e => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="glass-card">
            <h2 className="section-title">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
              Prompt Input
            </h2>
            
            <div className="prompt-actions">
              <button className="btn" onClick={() => setPrompt(ENGLISH_PROMPT)}>
                <span role="img" aria-label="UK Flag">🇬🇧</span> English Sample
              </button>
              <button className="btn" onClick={() => setPrompt(THAI_PROMPT)}>
                <span role="img" aria-label="Thai Flag">🇹🇭</span> Thai Sample
              </button>
            </div>

            <textarea 
              placeholder="Enter your prompt here to see how different tokenizers process it..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
            />
          </div>
        </div>

        <div className="right-panel">
          <div className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 className="section-title">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>
              Select Models
            </h2>
            <div className="models-grid">
              {MODELS.map(model => (
                <label key={model.id} className="model-checkbox">
                  <input 
                    type="checkbox" 
                    checked={selectedModels.includes(model.id)}
                    onChange={() => handleModelToggle(model.id)}
                  />
                  <span>{model.name}</span>
                </label>
              ))}
            </div>

            {error && (
              <div style={{ color: '#ef4444', marginTop: '1rem', fontSize: '0.875rem', fontWeight: '500' }}>
                {error}
              </div>
            )}

            <button 
              className="btn-primary" 
              onClick={handleCountTokens}
              disabled={isLoading}
            >
              {isLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <span className="loading-spinner"></span> Counting...
                </span>
              ) : 'Count Tokens'}
            </button>
          </div>

          {(Object.keys(results).length > 0 || isLoading) && (
            <div className="glass-card">
              <h2 className="section-title">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path><path d="M22 12A10 10 0 0 0 12 2v10z"></path></svg>
                Results
              </h2>
              <div className="results-container">
                {MODELS.filter(m => selectedModels.includes(m.id)).map(model => (
                  <div key={model.id} className="result-card">
                    <div className="result-model-name">
                      {model.name}
                      <span className={`provider-tag provider-${model.provider}`}>
                        {model.provider}
                      </span>
                    </div>
                    <div className="result-tokens">
                      {results[model.id] !== undefined ? (
                        <>
                          <div className="token-count">
                            {results[model.id]}
                          </div>
                          <div className="token-label">Tokens</div>
                        </>
                      ) : (
                        <div className="token-label">Pending...</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <p style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Note: Different languages (like Thai vs English) require different amounts of tokens. Thai text typically consumes more tokens per character due to vocabulary coverage in the tokenizer.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
