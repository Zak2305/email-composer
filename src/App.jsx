import { useState } from "react";

const TONES = {
  fr: [
    { id: "formal", label: "Formel", icon: "👔", desc: "Professionnel & structuré" },
    { id: "concise", label: "Concis", icon: "⚡", desc: "Court & direct" },
    { id: "warm", label: "Chaleureux", icon: "🤝", desc: "Amical & accueillant" },
    { id: "persuasive", label: "Persuasif", icon: "💡", desc: "Convaincant & impactant" },
    { id: "diplomatic", label: "Diplomatique", icon: "🕊️", desc: "Délicat & nuancé" },
    { id: "enthusiastic", label: "Enthousiaste", icon: "🚀", desc: "Dynamique & positif" },
  ],
  en: [
    { id: "formal", label: "Formal", icon: "👔", desc: "Professional & structured" },
    { id: "concise", label: "Concise", icon: "⚡", desc: "Short & to the point" },
    { id: "warm", label: "Warm", icon: "🤝", desc: "Friendly & welcoming" },
    { id: "persuasive", label: "Persuasive", icon: "💡", desc: "Convincing & impactful" },
    { id: "diplomatic", label: "Diplomatic", icon: "🕊️", desc: "Tactful & nuanced" },
    { id: "enthusiastic", label: "Enthusiastic", icon: "🚀", desc: "Dynamic & positive" },
  ],
};

const UI = {
  fr: {
    title: "Compositeur d'e-mails", subtitle: "Transformez vos idées en e-mails parfaits",
    modeNew: "✏️ Nouveau mail", modeReply: "↩️ Répondre",
    receivedLabel: "E-mail reçu", receivedPlaceholder: "Collez ici l'e-mail auquel vous souhaitez répondre...",
    thoughtsLabelNew: "Que voulez-vous dire ?", thoughtsLabelReply: "Que voulez-vous inclure dans votre réponse ?",
    thoughtsPlaceholderNew: "Écrivez librement vos idées, points clés ou ce que vous souhaitez exprimer...",
    thoughtsPlaceholderReply: "Ex : remercier pour le retour, demander un délai supplémentaire, proposer une réunion mardi...",
    toneLabel: "Choisissez un ton",
    generateBtn: "Générer l'e-mail", generateBtnReply: "Générer la réponse", generating: "Génération en cours...",
    resultTitle: "Votre e-mail", resultTitleReply: "Votre réponse",
    copyBtn: "Copier", copied: "Copié !", regenerate: "Régénérer",
    feedbackTitle: "Pas satisfait ? Affinez le résultat",
    feedbackPlaceholder: "Ex : rends-le plus court, ajoute une phrase d'accroche, supprime la partie sur les délais, change la formule de politesse...",
    feedbackBtn: "Améliorer le mail", feedbackBtnLoading: "Amélioration...",
    feedbackLabel: "Vos instructions",
    iteration: "Version",
    errorMsg: "Une erreur est survenue. Veuillez réessayer.",
    langToggle: "English", charCount: "caractères",
    requiredThoughts: "Veuillez décrire ce que vous souhaitez dire.",
    requiredTone: "Veuillez sélectionner un ton.",
    requiredReceived: "Veuillez coller l'e-mail reçu.",
    requiredFeedback: "Veuillez écrire vos instructions.",
    clear: "Effacer",
  },
  en: {
    title: "Email Composer", subtitle: "Transform your ideas into perfect emails",
    modeNew: "✏️ New email", modeReply: "↩️ Reply",
    receivedLabel: "Received email", receivedPlaceholder: "Paste the email you want to reply to here...",
    thoughtsLabelNew: "What do you want to say?", thoughtsLabelReply: "What do you want to include in your reply?",
    thoughtsPlaceholderNew: "Freely write your ideas, key points, or what you want to express...",
    thoughtsPlaceholderReply: "E.g.: thank them for their feedback, ask for more time, suggest a meeting on Tuesday...",
    toneLabel: "Choose a tone",
    generateBtn: "Generate Email", generateBtnReply: "Generate Reply", generating: "Generating...",
    resultTitle: "Your Email", resultTitleReply: "Your Reply",
    copyBtn: "Copy", copied: "Copied!", regenerate: "Regenerate",
    feedbackTitle: "Not satisfied? Refine the result",
    feedbackPlaceholder: "E.g.: make it shorter, add an opening line, remove the deadline part, change the closing...",
    feedbackBtn: "Improve the email", feedbackBtnLoading: "Improving...",
    feedbackLabel: "Your instructions",
    iteration: "Version",
    errorMsg: "An error occurred. Please try again.",
    langToggle: "Français", charCount: "characters",
    requiredThoughts: "Please describe what you want to say.",
    requiredTone: "Please select a tone.",
    requiredReceived: "Please paste the received email.",
    requiredFeedback: "Please write your instructions.",
    clear: "Clear",
  },
};

const inputStyle = (hasError) => ({
  width: "100%", boxSizing: "border-box", padding: "12px 14px",
  borderRadius: 12, border: hasError ? "1.5px solid #e05252" : "1.5px solid #dde3f0",
  fontSize: 14, color: "#1a2744", resize: "vertical", outline: "none",
  background: "#f8fafd", lineHeight: 1.6, fontFamily: "inherit", transition: "border 0.2s",
});

export default function App() {
  const [lang, setLang] = useState("fr");
  const [mode, setMode] = useState("new");
  const [thoughts, setThoughts] = useState("");
  const [receivedEmail, setReceivedEmail] = useState("");
  const [tone, setTone] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]); // [{version, email, feedback}]
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [feedbackError, setFeedbackError] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const t = UI[lang];
  const tones = TONES[lang];
  const iteration = history.length + 1;

  const validate = () => {
    const errs = {};
    if (!thoughts.trim()) errs.thoughts = t.requiredThoughts;
    if (!tone) errs.tone = t.requiredTone;
    if (mode === "reply" && !receivedEmail.trim()) errs.received = t.requiredReceived;
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildBasePrompt = () => {
    const toneLabel = tones.find(t2 => t2.id === tone)?.label || tone;
    const langInstruction = lang === "fr"
      ? "Réponds UNIQUEMENT en français. Rédige un e-mail professionnel complet."
      : "Reply ONLY in English. Write a complete professional email.";
    if (mode === "reply") {
      return lang === "fr"
        ? `${langInstruction}\n\nTon souhaité : ${toneLabel}\n\nE-mail reçu :\n"""\n${receivedEmail}\n"""\n\nPoints à inclure :\n"""\n${thoughts}\n"""\n\nRédige une réponse complète et polie. Uniquement l'e-mail, sans explication.`
        : `${langInstruction}\n\nDesired tone: ${toneLabel}\n\nReceived email:\n"""\n${receivedEmail}\n"""\n\nPoints to include:\n"""\n${thoughts}\n"""\n\nWrite a complete and polished reply. Only the email, no explanations.`;
    }
    return lang === "fr"
      ? `${langInstruction}\n\nTon souhaité : ${toneLabel}\n\nIdées brutes :\n"""\n${thoughts}\n"""\n\nRédige un e-mail complet avec objet et corps. Uniquement l'e-mail, sans explication.`
      : `${langInstruction}\n\nDesired tone: ${toneLabel}\n\nRaw ideas:\n"""\n${thoughts}\n"""\n\nWrite a complete email with subject and body. Only the email, no explanations.`;
  };

  const callAPI = async (prompt) => {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await res.json();
    return data.content?.map(b => b.text || "").join("") || "";
  };

  const generate = async () => {
    if (!validate()) return;
    setLoading(true); setError(""); setResult(""); setHistory([]); setFeedback("");
    try {
      const email = await callAPI(buildBasePrompt());
      setResult(email);
    } catch { setError(t.errorMsg); }
    finally { setLoading(false); }
  };

  const improve = async () => {
    if (!feedback.trim()) { setFeedbackError(t.requiredFeedback); return; }
    setFeedbackError("");
    setFeedbackLoading(true);
    const newHistory = [...history, { version: iteration, email: result, feedback }];
    setHistory(newHistory);
    const langInstruction = lang === "fr"
      ? "Réponds UNIQUEMENT en français."
      : "Reply ONLY in English.";
    const historyContext = newHistory.map(h =>
      lang === "fr"
        ? `--- Version ${h.version} ---\n${h.email}\n\nRetour de l'utilisateur : ${h.feedback}`
        : `--- Version ${h.version} ---\n${h.email}\n\nUser feedback: ${h.feedback}`
    ).join("\n\n");
    const prompt = lang === "fr"
      ? `${langInstruction}\n\nVoici l'historique des versions précédentes et les retours :\n\n${historyContext}\n\nEn tenant compte de tous ces retours, génère une nouvelle version améliorée de l'e-mail. Uniquement l'e-mail, sans explication.`
      : `${langInstruction}\n\nHere is the history of previous versions and feedback:\n\n${historyContext}\n\nTaking all feedback into account, generate an improved version of the email. Only the email, no explanations.`;
    try {
      const improved = await callAPI(prompt);
      setResult(improved);
      setFeedback("");
    } catch { setError(t.errorMsg); }
    finally { setFeedbackLoading(false); }
  };

  const copy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const switchLang = () => {
    setLang(l => l === "fr" ? "en" : "fr");
    setTone(""); setResult(""); setFieldErrors({}); setError(""); setHistory([]); setFeedback("");
  };

  const switchMode = (m) => {
    setMode(m); setResult(""); setFieldErrors({}); setError(""); setHistory([]); setFeedback("");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f0f4ff 0%, #e8edf7 50%, #f5f7fb 100%)",
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
      padding: "24px 16px 48px",
    }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: "linear-gradient(135deg, #3b6fd4, #5b8dee)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, boxShadow: "0 4px 12px rgba(59,111,212,0.35)",
              }}>✉️</div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#1a2744", letterSpacing: "-0.4px" }}>{t.title}</h1>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "#6b7a99" }}>{t.subtitle}</p>
          </div>
          <button onClick={switchLang} style={{
            padding: "8px 16px", borderRadius: 20, border: "1.5px solid #c5d0e8",
            background: "white", color: "#3b6fd4", fontWeight: 600, fontSize: 13,
            cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}>🌐 {t.langToggle}</button>
        </div>

        {/* Mode selector */}
        <div style={{
          display: "flex", gap: 10, marginBottom: 20,
          background: "white", borderRadius: 14, padding: 6,
          boxShadow: "0 2px 12px rgba(59,111,212,0.08)",
        }}>
          {["new", "reply"].map(m => (
            <button key={m} onClick={() => switchMode(m)} style={{
              flex: 1, padding: "11px", borderRadius: 10, border: "none",
              background: mode === m ? "linear-gradient(135deg, #3b6fd4, #5b8dee)" : "transparent",
              color: mode === m ? "white" : "#6b7a99",
              fontWeight: 700, fontSize: 14, cursor: "pointer",
              boxShadow: mode === m ? "0 3px 12px rgba(59,111,212,0.3)" : "none",
              transition: "all 0.2s",
            }}>{m === "new" ? t.modeNew : t.modeReply}</button>
          ))}
        </div>

        {/* Main card */}
        <div style={{
          background: "white", borderRadius: 20, padding: "28px 28px 24px",
          boxShadow: "0 4px 32px rgba(59,111,212,0.10), 0 1px 4px rgba(0,0,0,0.04)",
          marginBottom: 20,
        }}>
          {mode === "reply" && (
            <div style={{ marginBottom: 20, background: "#f0f5ff", borderRadius: 14, padding: "16px 18px", border: "1.5px solid #c5d4f5" }}>
              <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#3b6fd4", marginBottom: 10 }}>
                <span style={{ fontSize: 16 }}>📥</span> {t.receivedLabel} <span style={{ color: "#e05252" }}>*</span>
              </label>
              <textarea value={receivedEmail} onChange={e => { setReceivedEmail(e.target.value); setFieldErrors(p => ({...p, received: ""})); }}
                placeholder={t.receivedPlaceholder} rows={5}
                style={{ ...inputStyle(fieldErrors.received), background: "white" }}
                onFocus={e => e.target.style.border = "1.5px solid #3b6fd4"}
                onBlur={e => e.target.style.border = fieldErrors.received ? "1.5px solid #e05252" : "1.5px solid #dde3f0"} />
              {fieldErrors.received && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#e05252" }}>{fieldErrors.received}</p>}
              {receivedEmail && (
                <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={() => setReceivedEmail("")} style={{ background: "none", border: "none", color: "#a0aec0", fontSize: 12, cursor: "pointer", fontWeight: 500 }}>✕ {t.clear}</button>
                </div>
              )}
            </div>
          )}

          {mode === "reply" && <div style={{ textAlign: "center", marginBottom: 16, color: "#3b6fd4", fontSize: 20 }}>↓</div>}

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#3b4a6b", marginBottom: 8 }}>
              {mode === "reply" ? t.thoughtsLabelReply : t.thoughtsLabelNew} <span style={{ color: "#e05252" }}>*</span>
            </label>
            <textarea value={thoughts} onChange={e => { setThoughts(e.target.value); setFieldErrors(p => ({...p, thoughts: ""})); }}
              placeholder={mode === "reply" ? t.thoughtsPlaceholderReply : t.thoughtsPlaceholderNew} rows={4}
              style={inputStyle(fieldErrors.thoughts)}
              onFocus={e => e.target.style.border = "1.5px solid #3b6fd4"}
              onBlur={e => e.target.style.border = fieldErrors.thoughts ? "1.5px solid #e05252" : "1.5px solid #dde3f0"} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              {fieldErrors.thoughts ? <span style={{ fontSize: 12, color: "#e05252" }}>{fieldErrors.thoughts}</span> : <span />}
              <span style={{ fontSize: 11, color: "#9ba8c0" }}>{thoughts.length} {t.charCount}</span>
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#3b4a6b", marginBottom: 10 }}>
              {t.toneLabel} <span style={{ color: "#e05252" }}>*</span>
            </label>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {tones.map(t2 => (
                <button key={t2.id} onClick={() => { setTone(t2.id); setFieldErrors(p => ({...p, tone: ""})); }} style={{
                  padding: "12px 10px", borderRadius: 12, cursor: "pointer",
                  border: tone === t2.id ? "2px solid #3b6fd4" : "1.5px solid #dde3f0",
                  background: tone === t2.id ? "linear-gradient(135deg, #eef3ff, #dfe8fb)" : "#f8fafd",
                  textAlign: "center", transition: "all 0.18s",
                  boxShadow: tone === t2.id ? "0 2px 12px rgba(59,111,212,0.18)" : "none",
                }}>
                  <div style={{ fontSize: 22, marginBottom: 4 }}>{t2.icon}</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: tone === t2.id ? "#3b6fd4" : "#1a2744" }}>{t2.label}</div>
                  <div style={{ fontSize: 11, color: "#8a96b0", marginTop: 2 }}>{t2.desc}</div>
                </button>
              ))}
            </div>
            {fieldErrors.tone && <p style={{ margin: "6px 0 0", fontSize: 12, color: "#e05252" }}>{fieldErrors.tone}</p>}
          </div>

          <button onClick={generate} disabled={loading} style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: loading ? "#a0b4d6" : "linear-gradient(135deg, #3b6fd4, #5b8dee)",
            color: "white", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : "0 4px 16px rgba(59,111,212,0.38)",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s",
          }}>
            {loading ? <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⏳</span> {t.generating}</> : <>{mode === "reply" ? t.generateBtnReply : t.generateBtn} ✨</>}
          </button>
          {error && <p style={{ marginTop: 10, color: "#e05252", fontSize: 13, textAlign: "center" }}>{error}</p>}
        </div>

        {/* Result */}
        {result && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <div style={{
              background: "white", borderRadius: 20, padding: "24px 28px",
              boxShadow: "0 4px 32px rgba(59,111,212,0.10)", marginBottom: 16,
            }}>
              {/* Result header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "linear-gradient(135deg, #3b6fd4, #5b8dee)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                  }}>✉️</div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1a2744" }}>
                    {mode === "reply" ? t.resultTitleReply : t.resultTitle}
                  </h2>
                  {iteration > 1 && (
                    <span style={{
                      background: "linear-gradient(135deg, #eef3ff, #dfe8fb)",
                      color: "#3b6fd4", fontSize: 11, fontWeight: 700,
                      padding: "3px 9px", borderRadius: 20, border: "1px solid #c5d4f5",
                    }}>{t.iteration} {iteration}</span>
                  )}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {history.length > 0 && (
                    <button onClick={() => setShowHistory(s => !s)} style={{
                      padding: "7px 12px", borderRadius: 8, border: "1.5px solid #dde3f0",
                      background: showHistory ? "#f0f5ff" : "white", color: "#5b7ab8",
                      fontSize: 12, fontWeight: 600, cursor: "pointer",
                    }}>🕓 {history.length}</button>
                  )}
                  <button onClick={copy} style={{
                    padding: "7px 16px", borderRadius: 8, border: "none",
                    background: copied ? "linear-gradient(135deg, #34c785, #2db070)" : "linear-gradient(135deg, #3b6fd4, #5b8dee)",
                    color: "white", fontSize: 12, fontWeight: 700, cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(59,111,212,0.25)", transition: "all 0.2s",
                  }}>{copied ? `✓ ${t.copied}` : `📋 ${t.copyBtn}`}</button>
                </div>
              </div>

              {/* Email body */}
              <div style={{
                background: "#f8fafd", borderRadius: 12, padding: "16px 18px",
                border: "1.5px solid #dde3f0", whiteSpace: "pre-wrap",
                fontSize: 14, color: "#2c3a5a", lineHeight: 1.75,
              }}>{result}</div>
            </div>

            {/* History */}
            {showHistory && history.length > 0 && (
              <div style={{
                background: "white", borderRadius: 20, padding: "20px 28px",
                boxShadow: "0 4px 32px rgba(59,111,212,0.08)", marginBottom: 16,
                animation: "fadeIn 0.3s ease",
              }}>
                {history.map((h, i) => (
                  <div key={i} style={{ marginBottom: i < history.length - 1 ? 20 : 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{
                        background: "#f0f4ff", color: "#6b7a99", fontSize: 11,
                        fontWeight: 700, padding: "3px 9px", borderRadius: 20,
                      }}>{t.iteration} {h.version}</span>
                      <span style={{ fontSize: 12, color: "#e05252", fontStyle: "italic" }}>💬 "{h.feedback}"</span>
                    </div>
                    <div style={{
                      background: "#f8fafd", borderRadius: 10, padding: "12px 14px",
                      border: "1.5px solid #dde3f0", whiteSpace: "pre-wrap",
                      fontSize: 13, color: "#8a96b0", lineHeight: 1.7, opacity: 0.75,
                    }}>{h.email}</div>
                    {i < history.length - 1 && <div style={{ borderBottom: "1px solid #edf0f7", marginTop: 20 }} />}
                  </div>
                ))}
              </div>
            )}

            {/* Feedback card */}
            <div style={{
              background: "linear-gradient(135deg, #fff8f0, #fff4eb)",
              borderRadius: 20, padding: "22px 28px",
              boxShadow: "0 4px 24px rgba(230,140,60,0.10)",
              border: "1.5px solid #f5dfc0",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                <span style={{ fontSize: 20 }}>✍️</span>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#8a4a00" }}>{t.feedbackTitle}</h3>
              </div>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#a06030", marginBottom: 8 }}>
                {t.feedbackLabel}
              </label>
              <textarea
                value={feedback}
                onChange={e => { setFeedback(e.target.value); setFeedbackError(""); }}
                placeholder={t.feedbackPlaceholder}
                rows={3}
                style={{
                  width: "100%", boxSizing: "border-box", padding: "12px 14px",
                  borderRadius: 12, border: feedbackError ? "1.5px solid #e05252" : "1.5px solid #f0ceaa",
                  fontSize: 14, color: "#1a2744", resize: "vertical", outline: "none",
                  background: "white", lineHeight: 1.6, fontFamily: "inherit",
                }}
                onFocus={e => e.target.style.border = "1.5px solid #e07a20"}
                onBlur={e => e.target.style.border = feedbackError ? "1.5px solid #e05252" : "1.5px solid #f0ceaa"}
              />
              {feedbackError && <p style={{ margin: "4px 0 8px", fontSize: 12, color: "#e05252" }}>{feedbackError}</p>}
              <button onClick={improve} disabled={feedbackLoading} style={{
                marginTop: 12, width: "100%", padding: "13px", borderRadius: 12, border: "none",
                background: feedbackLoading ? "#d4b08a" : "linear-gradient(135deg, #e07a20, #f0a050)",
                color: "white", fontSize: 14, fontWeight: 700,
                cursor: feedbackLoading ? "not-allowed" : "pointer",
                boxShadow: feedbackLoading ? "none" : "0 4px 14px rgba(224,122,32,0.35)",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s",
              }}>
                {feedbackLoading
                  ? <><span style={{ animation: "spin 1s linear infinite", display: "inline-block" }}>⏳</span> {t.feedbackBtnLoading}</>
                  : <>{t.feedbackBtn} 🔧</>}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        * { -webkit-font-smoothing: antialiased; }
        textarea::placeholder { color: #aab3cc; }
      `}</style>
    </div>
  );
}