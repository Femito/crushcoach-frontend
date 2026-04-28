import { useState, useRef, useEffect } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

export default function App() {
  const [screen, setScreen] = useState("home"); // home | analyze | result | history
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [result, setResult] = useState(null);
  const [interactionId, setInteractionId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [feedbackDone, setFeedbackDone] = useState(false);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [history, setHistory] = useState([]);
  const fileRef = useRef();

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
      setImageBase64(ev.target.result.split(",")[1]);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!description.trim() && !imageBase64) {
      setError("Descreva a situação ou envie um print.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, imageBase64 }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setInteractionId(data.interactionId);
      setScreen("result");
    } catch (err) {
      setError(err.message || "Erro ao analisar.");
    } finally {
      setLoading(false);
    }
  };

  const sendFeedback = async (feedback, msgId, msgText) => {
    try {
      await fetch(`${API_URL}/api/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interactionId,
          feedback,
          chosenMessageId: msgId,
          chosenMessageText: msgText,
          note: feedbackNote,
        }),
      });
      setFeedbackDone(true);
      setShowNoteInput(false);
    } catch {}
  };

  const loadHistory = async () => {
    try {
      const res = await fetch(`${API_URL}/api/history`);
      const data = await res.json();
      setHistory(data);
      setScreen("history");
    } catch {}
  };

  const reset = () => {
    setScreen("home");
    setDescription("");
    setImagePreview(null);
    setImageBase64(null);
    setResult(null);
    setInteractionId(null);
    setFeedbackDone(false);
    setFeedbackNote("");
    setShowNoteInput(false);
    setError("");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0a0a0f; font-family: 'DM Sans', sans-serif; color: #fff; }

        .app {
          min-height: 100vh;
          max-width: 480px;
          margin: 0 auto;
          padding: 24px 18px 48px;
          background: radial-gradient(ellipse 90% 50% at 50% -5%, rgba(255,60,120,0.15) 0%, transparent 55%), #0a0a0f;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 36px;
        }

        .logo {
          font-family: 'Syne', sans-serif;
          font-size: 1.2rem;
          font-weight: 800;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .logo .pink { color: #ff3c78; }

        .hist-btn {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 7px 14px;
          color: rgba(255,255,255,0.5);
          font-size: 0.8rem;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .hist-btn:hover { color: #fff; background: rgba(255,255,255,0.1); }

        /* HOME */
        .hero-title {
          font-family: 'Syne', sans-serif;
          font-size: 2.4rem;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 14px;
        }
        .hero-title em {
          font-style: normal;
          background: linear-gradient(90deg, #ff3c78, #c23aff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .hero-sub {
          color: rgba(255,255,255,0.45);
          line-height: 1.65;
          margin-bottom: 36px;
          font-size: 0.95rem;
        }

        .features {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 32px;
        }
        .feature {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 14px;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          gap: 14px;
          font-size: 0.88rem;
          color: rgba(255,255,255,0.65);
        }
        .feature .icon { font-size: 1.4rem; flex-shrink: 0; }
        .feature strong { color: #fff; display: block; margin-bottom: 2px; font-size: 0.92rem; }

        .start-btn {
          width: 100%;
          background: linear-gradient(135deg, #ff3c78, #c23aff);
          border: none;
          border-radius: 16px;
          padding: 17px;
          color: #fff;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.15s;
        }
        .start-btn:hover { opacity: 0.88; transform: translateY(-1px); }

        /* ANALYZE */
        .back-btn {
          background: none;
          border: none;
          color: rgba(255,255,255,0.35);
          cursor: pointer;
          font-size: 0.85rem;
          font-family: 'DM Sans', sans-serif;
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 24px;
          transition: color 0.2s;
        }
        .back-btn:hover { color: #fff; }

        .section-title {
          font-family: 'Syne', sans-serif;
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 6px;
        }
        .section-sub {
          color: rgba(255,255,255,0.4);
          font-size: 0.85rem;
          margin-bottom: 24px;
        }

        .upload-zone {
          border: 1.5px dashed rgba(255,255,255,0.12);
          border-radius: 16px;
          padding: 28px 20px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 14px;
          overflow: hidden;
        }
        .upload-zone:hover { border-color: rgba(255,60,120,0.4); background: rgba(255,60,120,0.04); }
        .upload-zone img { width: 100%; max-height: 200px; object-fit: contain; border-radius: 10px; }
        .up-icon { font-size: 2rem; margin-bottom: 8px; }
        .up-text { color: rgba(255,255,255,0.35); font-size: 0.85rem; }
        .up-text strong { color: #ff3c78; font-weight: 500; }

        .label {
          display: block;
          font-size: 0.72rem;
          color: rgba(255,255,255,0.35);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 8px;
        }

        textarea {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 13px 15px;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.92rem;
          resize: none;
          outline: none;
          transition: border-color 0.2s;
          margin-bottom: 18px;
          line-height: 1.55;
        }
        textarea:focus { border-color: rgba(255,60,120,0.45); }
        textarea::placeholder { color: rgba(255,255,255,0.18); }

        .action-btn {
          width: 100%;
          background: linear-gradient(135deg, #ff3c78, #c23aff);
          border: none;
          border-radius: 14px;
          padding: 15px;
          color: #fff;
          font-family: 'Syne', sans-serif;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          transition: opacity 0.2s;
        }
        .action-btn:disabled { opacity: 0.35; cursor: not-allowed; }
        .action-btn:hover:not(:disabled) { opacity: 0.88; }

        .error { color: #ff6b6b; font-size: 0.82rem; text-align: center; margin-top: 10px; }

        /* LOADING */
        .loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          padding: 60px 0;
          color: rgba(255,255,255,0.4);
          font-size: 0.9rem;
        }
        .spinner {
          width: 38px; height: 38px;
          border: 3px solid rgba(255,255,255,0.07);
          border-top-color: #ff3c78;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* RESULT */
        .tag {
          display: inline-block;
          background: linear-gradient(135deg, #ff3c78, #c23aff);
          border-radius: 8px;
          padding: 4px 12px;
          font-family: 'Syne', sans-serif;
          font-size: 0.7rem;
          font-weight: 700;
          letter-spacing: 1px;
          margin-bottom: 16px;
        }

        .analysis-box {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 16px;
          font-size: 0.88rem;
          color: rgba(255,255,255,0.7);
          line-height: 1.65;
          margin-bottom: 20px;
        }

        .messages-title {
          font-family: 'Syne', sans-serif;
          font-size: 0.85rem;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
          letter-spacing: 1.5px;
          margin-bottom: 10px;
        }

        .msg-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 14px 16px;
          margin-bottom: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }
        .msg-card:hover { border-color: rgba(255,60,120,0.4); background: rgba(255,60,120,0.06); }
        .msg-card.selected { border-color: #ff3c78; background: rgba(255,60,120,0.1); }

        .msg-style {
          font-size: 0.68rem;
          color: #ff7aaa;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 6px;
          font-weight: 500;
        }
        .msg-text {
          font-size: 0.92rem;
          color: rgba(255,255,255,0.88);
          line-height: 1.55;
        }

        .copy-hint {
          font-size: 0.72rem;
          color: rgba(255,255,255,0.25);
          text-align: right;
          margin-top: 4px;
        }

        .tip-box {
          background: rgba(255,193,7,0.07);
          border: 1px solid rgba(255,193,7,0.2);
          border-radius: 14px;
          padding: 14px 16px;
          margin: 20px 0;
          font-size: 0.88rem;
          color: rgba(255,255,255,0.75);
          line-height: 1.6;
        }
        .tip-box .tip-label {
          color: #ffc107;
          font-weight: 600;
          font-size: 0.8rem;
          margin-bottom: 4px;
          display: block;
        }

        /* FEEDBACK */
        .feedback-section { margin-top: 24px; }
        .fb-title {
          font-size: 0.82rem;
          color: rgba(255,255,255,0.35);
          text-align: center;
          margin-bottom: 12px;
        }
        .fb-btns { display: flex; gap: 10px; margin-bottom: 12px; }
        .fb-btn {
          flex: 1;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          padding: 11px;
          color: rgba(255,255,255,0.55);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s;
        }
        .fb-btn:hover { background: rgba(255,255,255,0.1); color: #fff; }
        .fb-btn.pos:hover { border-color: #4caf50; color: #4caf50; }
        .fb-btn.neg:hover { border-color: #f44336; color: #f44336; }

        .note-input {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 10px;
          padding: 10px 13px;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem;
          outline: none;
          margin-bottom: 8px;
        }
        .note-input::placeholder { color: rgba(255,255,255,0.2); }

        .feedback-done {
          text-align: center;
          padding: 14px;
          background: rgba(76,175,80,0.08);
          border: 1px solid rgba(76,175,80,0.2);
          border-radius: 12px;
          color: #81c784;
          font-size: 0.88rem;
        }

        /* HISTORY */
        .hist-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 14px 16px;
          margin-bottom: 12px;
        }
        .hist-meta {
          font-size: 0.72rem;
          color: rgba(255,255,255,0.25);
          margin-bottom: 8px;
          display: flex;
          justify-content: space-between;
        }
        .hist-feedback {
          font-size: 0.72rem;
          padding: 2px 8px;
          border-radius: 6px;
        }
        .hist-feedback.positive { background: rgba(76,175,80,0.15); color: #81c784; }
        .hist-feedback.negative { background: rgba(244,67,54,0.15); color: #e57373; }
        .hist-analysis {
          font-size: 0.85rem;
          color: rgba(255,255,255,0.6);
          line-height: 1.55;
          margin-bottom: 8px;
        }
        .hist-chosen {
          font-size: 0.82rem;
          color: rgba(255,255,255,0.4);
          font-style: italic;
        }
        .hist-chosen strong { color: #ff7aaa; font-style: normal; }

        .empty {
          text-align: center;
          padding: 40px 0;
          color: rgba(255,255,255,0.25);
          font-size: 0.9rem;
        }
      `}</style>

      <div className="app">
        <div className="header">
          <div className="logo">❤️ <span className="pink">Crush</span>Coach</div>
          {screen !== "history" && (
            <button className="hist-btn" onClick={loadHistory}>📊 Histórico</button>
          )}
        </div>

        {/* HOME */}
        {screen === "home" && (
          <>
            <h1 className="hero-title">
              Não sabe o que<br /><em>falar pra ela?</em>
            </h1>
            <p className="hero-sub">
              Descreva o perfil ou a situação. A IA analisa e sugere mensagens — e aprende com o que funciona pra você.
            </p>

            <div className="features">
              <div className="feature">
                <span className="icon">🧠</span>
                <div>
                  <strong>Aprende com você</strong>
                  Cada feedback melhora as próximas sugestões
                </div>
              </div>
              <div className="feature">
                <span className="icon">💬</span>
                <div>
                  <strong>3 estilos de mensagem</strong>
                  Direto, curioso e bem-humorado
                </div>
              </div>
              <div className="feature">
                <span className="icon">📸</span>
                <div>
                  <strong>Aceita prints</strong>
                  Envie screenshot do perfil ou conversa
                </div>
              </div>
            </div>

            <button className="start-btn" onClick={() => setScreen("analyze")}>
              ✨ Analisar agora
            </button>
          </>
        )}

        {/* ANALYZE */}
        {screen === "analyze" && !loading && (
          <>
            <button className="back-btn" onClick={reset}>← Voltar</button>
            <h2 className="section-title">📋 Nova análise</h2>
            <p className="section-sub">Envie um print ou descreva a situação (ou os dois).</p>

            <div className="upload-zone" onClick={() => fileRef.current?.click()}>
              {imagePreview
                ? <img src={imagePreview} alt="preview" />
                : <>
                    <div className="up-icon">📸</div>
                    <p className="up-text"><strong>Toque para enviar</strong> um print</p>
                    <p className="up-text">Perfil ou conversa</p>
                  </>
              }
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImage} />

            <label className="label">Descreva a situação</label>
            <textarea
              rows={4}
              placeholder="Ex: Ela tem 27 anos, ama cachorros, postou sobre viagem no perfil. Nunca conversamos..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button className="action-btn" onClick={analyze} disabled={loading}>
              ✨ Analisar
            </button>
            {error && <p className="error">{error}</p>}
          </>
        )}

        {/* LOADING */}
        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>A IA está analisando...</p>
          </div>
        )}

        {/* RESULT */}
        {screen === "result" && result && !loading && (
          <>
            <button className="back-btn" onClick={reset}>← Nova análise</button>
            <span className="tag">ANÁLISE</span>

            <div className="analysis-box">{result.analysis}</div>

            <p className="messages-title">💬 Mensagens sugeridas — toque para copiar</p>

            {result.messages?.map((msg) => (
              <div
                key={msg.id}
                className="msg-card"
                onClick={() => {
                  navigator.clipboard?.writeText(msg.text);
                  if (!feedbackDone) setShowNoteInput(true);
                  sendFeedback("positive", msg.id, msg.text);
                }}
              >
                <div className="msg-style">{msg.style}</div>
                <div className="msg-text">{msg.text}</div>
                <div className="copy-hint">toque para copiar ✓</div>
              </div>
            ))}

            <div className="tip-box">
              <span className="tip-label">💡 Dica de ouro</span>
              {result.tip}
            </div>

            <div className="feedback-section">
              {!feedbackDone ? (
                <>
                  <p className="fb-title">Isso ajudou? Seu feedback melhora a IA</p>
                  <div className="fb-btns">
                    <button className="fb-btn pos" onClick={() => { setShowNoteInput(true); }}>
                      👍 Funcionou
                    </button>
                    <button className="fb-btn neg" onClick={() => sendFeedback("negative", null, null)}>
                      👎 Não ajudou
                    </button>
                  </div>
                  {showNoteInput && (
                    <>
                      <input
                        className="note-input"
                        placeholder="O que aconteceu? (opcional)"
                        value={feedbackNote}
                        onChange={(e) => setFeedbackNote(e.target.value)}
                      />
                      <button className="action-btn" onClick={() => sendFeedback("positive", null, null)}>
                        Enviar feedback
                      </button>
                    </>
                  )}
                </>
              ) : (
                <div className="feedback-done">
                  ✅ Feedback salvo! A IA vai aprender com isso.
                </div>
              )}
            </div>
          </>
        )}

        {/* HISTORY */}
        {screen === "history" && (
          <>
            <button className="back-btn" onClick={reset}>← Voltar</button>
            <h2 className="section-title">📊 Histórico</h2>
            <p className="section-sub">Suas últimas análises e o que funcionou.</p>

            {history.length === 0
              ? <div className="empty">Nenhuma análise ainda.</div>
              : history.map((item) => (
                <div key={item.id} className="hist-card">
                  <div className="hist-meta">
                    <span>{new Date(item.created_at).toLocaleDateString("pt-BR")}</span>
                    {item.feedback && (
                      <span className={`hist-feedback ${item.feedback}`}>
                        {item.feedback === "positive" ? "👍 Funcionou" : "👎 Não ajudou"}
                      </span>
                    )}
                  </div>
                  <div className="hist-analysis">{item.analysis}</div>
                  {item.chosen_message && (
                    <div className="hist-chosen">
                      <strong>Mensagem usada:</strong> "{item.chosen_message}"
                    </div>
                  )}
                </div>
              ))
            }
          </>
        )}
      </div>
    </>
  );
}
