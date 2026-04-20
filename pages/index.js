import { useState, useRef, useEffect } from 'react';
import {
  Copy, Upload, Settings, Sparkles, Check, X,
  Image as ImageIcon, Zap, Loader2, RefreshCw, Wand2, ChevronRight
} from 'lucide-react';

const DEFAULT_PROPERTY = {
  name: '',
  location: '',
  checkIn: '3:00 PM',
  checkOut: '11:00 AM',
  pricePerNight: '',
  maxGuests: '',
  bedrooms: '',
  amenities: 'High-speed Wi-Fi, fully equipped kitchen, air conditioning, premium linens, 24/7 host support',
  houseRules: 'No smoking inside. No parties or events. Respectful noise levels after 10 PM.',
  cancellation: 'Moderate (free cancellation up to 5 days before check-in)',
  hostName: '',
  teamMembers: 'Ali, Uzair',
  specialNotes: ''
};

export default function Home() {
  const [showSettings, setShowSettings] = useState(false);
  const [property, setProperty] = useState(DEFAULT_PROPERTY);
  const [hydrated, setHydrated] = useState(false);

  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [inquiryText, setInquiryText] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState('english');
  const [copied, setCopied] = useState(false);
  const [instantCopied, setInstantCopied] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  // Load saved settings from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('airbnb_reply_property');
      if (saved) setProperty({ ...DEFAULT_PROPERTY, ...JSON.parse(saved) });
      const lang = localStorage.getItem('airbnb_reply_language');
      if (lang) setLanguage(lang);
    } catch {}
    setHydrated(true);
  }, []);

  // Persist settings whenever they change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem('airbnb_reply_property', JSON.stringify(property)); } catch {}
  }, [property, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem('airbnb_reply_language', language); } catch {}
  }, [language, hydrated]);

  // ===== Instant greeting =====
  const formatTeamNames = (raw, connector) => {
    if (!raw) return 'our team';
    const parts = raw.split(/[,/&]|\band\b|\bor\b/i).map(s => s.trim()).filter(Boolean);
    if (parts.length === 0) return raw;
    if (parts.length === 1) return parts[0];
    if (parts.length === 2) return `${parts[0]} ${connector} ${parts[1]}`;
    return `${parts.slice(0, -1).join(', ')} ${connector} ${parts[parts.length - 1]}`;
  };
  const teamEN = formatTeamNames(property.teamMembers, 'or');
  const teamUR = formatTeamNames(property.teamMembers, 'ya');
  const signatureName = property.name || property.hostName || 'The Host Team';

  const instantGreetings = {
    english: `Assalam o Alaikum,

Thank you very much for your inquiry. Please note that this is an automated acknowledgement — I am an AI assistant.

${teamEN} will personally review your message and respond with complete details within the next few minutes.

Kind regards,
${signatureName}`,
    urdu: `Assalam o Alaikum,

Ap ki inquiry ke liye bohat shukriya. Baraye meherbani note kar lein ke ye automated message hai — ma AI hun.

Thori hi dair me ${teamUR} ap ko personally tafseeli reply karenge.

Best regards,
${signatureName}`
  };

  // ===== File / clipboard handlers =====
  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, etc.)');
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(',')[1];
      setScreenshot({ base64, mediaType: file.type });
      setScreenshotPreview(e.target.result);
      setReply('');
    };
    reader.readAsDataURL(file);
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        handleFile(item.getAsFile());
        e.preventDefault();
        break;
      }
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const copyToClipboard = async (text, setter) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2200);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setter(true);
      setTimeout(() => setter(false), 2200);
    }
  };

  // ===== API calls =====
  const generateReply = async () => {
    if (!screenshot && !inquiryText.trim()) {
      setError('Pehle screenshot upload karein ya inquiry text likhein');
      return;
    }
    setLoading(true);
    setError('');
    setReply('');
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          screenshot,
          inquiryText,
          language,
          property,
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `API returned ${response.status}`);
      setReply(data.reply);
    } catch (err) {
      setError(`Reply generate nahi ho saka: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const refineReply = async (instruction) => {
    if (!reply) return;
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reply, instruction })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || `API returned ${response.status}`);
      setReply(data.reply);
    } catch (err) {
      setError(`Refine nahi ho saka: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const clearScreenshot = () => {
    setScreenshot(null);
    setScreenshotPreview(null);
    setReply('');
    setError('');
  };

  const clearAll = () => {
    setScreenshot(null);
    setScreenshotPreview(null);
    setInquiryText('');
    setReply('');
    setError('');
  };

  // ===== Render =====
  return (
    <div onPaste={handlePaste} className="min-h-screen" style={{ background: 'var(--bg)', color: 'var(--ink)', fontFamily: 'var(--font-body)' }}>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Geist:wght@300;400;500;600;700&display=swap');
        :root {
          --bg: #FAF6EF;
          --bg-card: #FFFFFF;
          --bg-soft: #F4EEE3;
          --ink: #1C1917;
          --ink-soft: #57534E;
          --ink-muted: #A8A29E;
          --accent: #B8502E;
          --accent-dark: #8F3E23;
          --accent-soft: #F5E6DE;
          --border: #E7E0D4;
          --border-strong: #D6CDBE;
          --sage: #4A5D4A;
          --font-display: 'Fraunces', 'Georgia', serif;
          --font-body: 'Geist', -apple-system, sans-serif;
        }
        .font-display { font-family: var(--font-display); font-optical-sizing: auto; font-variation-settings: "SOFT" 50, "WONK" 0; }
        .btn-press { transition: transform .15s ease, background .2s ease, box-shadow .2s ease; }
        .btn-press:active { transform: translateY(1px); }
        .ring-focus:focus { outline: none; box-shadow: 0 0 0 3px rgba(184,80,46,.2); border-color: var(--accent); }
        textarea, input { font-family: var(--font-body); }
        .scroll-area::-webkit-scrollbar { width: 6px; }
        .scroll-area::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 3px; }
        .paper-texture { background-image: radial-gradient(rgba(184,80,46,.04) 1px, transparent 1px); background-size: 20px 20px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn .4s ease both; }
        @keyframes pulse-glow { 0%,100% { box-shadow: 0 0 0 0 rgba(184,80,46,.35);} 50% { box-shadow: 0 0 0 8px rgba(184,80,46,0);} }
        .pulse-glow { animation: pulse-glow 2s infinite; }
      `}</style>

      <header className="border-b paper-texture" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)', color: 'white' }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L2 9v13h6v-7h8v7h6V9z"/></svg>
            </div>
            <div>
              <h1 className="font-display text-2xl leading-none" style={{ fontWeight: 500, letterSpacing: '-0.01em' }}>Host Concierge</h1>
              <div className="text-xs mt-1 tracking-wide uppercase" style={{ color: 'var(--ink-muted)', letterSpacing: '0.12em' }}>Airbnb Reply Assistant</div>
            </div>
          </div>
          <button onClick={() => setShowSettings(true)} className="btn-press flex items-center gap-2 px-4 py-2 rounded-lg border text-sm" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
            <Settings size={15} />
            <span className="hidden sm:inline">Property Settings</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8 space-y-6">

        <section className="rounded-2xl border overflow-hidden fade-in" style={{ borderColor: 'var(--border-strong)', background: 'linear-gradient(135deg, #FFF8F0 0%, #FBEFE3 100%)' }}>
          <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full flex items-center justify-center pulse-glow" style={{ background: 'var(--accent)', color: 'white' }}>
                <Zap size={16} fill="currentColor" />
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--accent-dark)', letterSpacing: '0.14em' }}>Step 1 — Instant Reply</div>
                <h2 className="font-display text-xl mt-1" style={{ fontWeight: 500 }}>Send this the moment inquiry arrives</h2>
                <p className="text-sm mt-1" style={{ color: 'var(--ink-soft)' }}>Zero delay. One click copy — paste in Airbnb straight away.</p>
              </div>
            </div>
            <div className="inline-flex rounded-lg p-1 border text-sm" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
              <button onClick={() => setLanguage('english')} className="btn-press px-3 py-1.5 rounded-md font-medium" style={{ background: language === 'english' ? 'var(--ink)' : 'transparent', color: language === 'english' ? 'white' : 'var(--ink-soft)' }}>English</button>
              <button onClick={() => setLanguage('urdu')} className="btn-press px-3 py-1.5 rounded-md font-medium" style={{ background: language === 'urdu' ? 'var(--ink)' : 'transparent', color: language === 'urdu' ? 'white' : 'var(--ink-soft)' }}>Roman Urdu</button>
            </div>
          </div>
          <div className="mx-6 mb-6 rounded-xl border p-5" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
            <pre className="whitespace-pre-wrap text-[15px] leading-relaxed font-sans m-0" style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}>{instantGreetings[language]}</pre>
            <div className="mt-4 pt-4 border-t flex items-center justify-between flex-wrap gap-3" style={{ borderColor: 'var(--border)' }}>
              <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>Paste into Airbnb chat · then move to Step 2 below</div>
              <button onClick={() => copyToClipboard(instantGreetings[language], setInstantCopied)} className="btn-press inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium" style={{ background: instantCopied ? 'var(--sage)' : 'var(--accent)', color: 'white' }}>
                {instantCopied ? <><Check size={15} /> Copied to clipboard</> : <><Copy size={15} /> Copy Instant Reply</>}
              </button>
            </div>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
            <div className="px-6 pt-6 pb-3">
              <div className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--accent-dark)', letterSpacing: '0.14em' }}>Step 2 — Guest Inquiry</div>
              <h2 className="font-display text-xl mt-1" style={{ fontWeight: 500 }}>Upload screenshot or paste text</h2>
              <p className="text-sm mt-1" style={{ color: 'var(--ink-soft)' }}>Koi ek ya dono. Text field me extra notes bhi likh sakte hain.</p>
            </div>
            <div className="px-6 pb-6">
              {!screenshotPreview ? (
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                  className="btn-press border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
                  style={{
                    borderColor: dragOver ? 'var(--accent)' : 'var(--border-strong)',
                    background: dragOver ? 'var(--accent-soft)' : 'var(--bg-soft)'
                  }}
                >
                  <div className="w-14 h-14 mx-auto rounded-full flex items-center justify-center mb-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                    <Upload size={20} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div className="font-display text-lg" style={{ fontWeight: 500 }}>Drop screenshot here</div>
                  <div className="text-sm mt-1" style={{ color: 'var(--ink-soft)' }}>or click to upload · paste with Ctrl+V</div>
                  <div className="text-xs mt-3" style={{ color: 'var(--ink-muted)' }}>PNG · JPG · WEBP</div>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
                  <img src={screenshotPreview} alt="Inquiry" className="w-full block max-h-[500px] object-contain" style={{ background: 'var(--bg-soft)' }} />
                  <button onClick={clearScreenshot} className="btn-press absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(28,25,23,0.85)', color: 'white', backdropFilter: 'blur(6px)' }}>
                    <X size={15} />
                  </button>
                </div>
              )}

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--ink-soft)', letterSpacing: '0.08em' }}>
                    {screenshot ? 'Extra notes (optional)' : 'Or paste inquiry text here'}
                  </label>
                  {inquiryText && (
                    <button onClick={() => setInquiryText('')} className="text-xs" style={{ color: 'var(--ink-muted)' }}>Clear</button>
                  )}
                </div>
                <textarea
                  value={inquiryText}
                  onChange={(e) => setInquiryText(e.target.value)}
                  rows={screenshot ? 2 : 5}
                  placeholder={screenshot
                    ? 'e.g., "Returning guest — offer 5% loyalty discount"'
                    : 'Paste the guest\u2019s message here, or type details like dates, number of guests, and their questions\u2026'}
                  className="w-full px-4 py-3 rounded-xl border text-[14px] resize-y ring-focus leading-relaxed"
                  style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-soft)', color: 'var(--ink)', minHeight: screenshot ? '64px' : '140px' }}
                />
              </div>

              <button
                onClick={generateReply}
                disabled={(!screenshot && !inquiryText.trim()) || loading}
                className="btn-press w-full mt-4 py-3.5 rounded-xl font-medium text-[15px] inline-flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: 'var(--ink)', color: 'white' }}
              >
                {loading ? <><Loader2 size={16} className="animate-spin" /> Reply generate ho raha hai…</> : <><Sparkles size={16} /> Generate Professional Reply</>}
              </button>

              {(screenshot || inquiryText) && !loading && (
                <button onClick={clearAll} className="btn-press w-full mt-2 py-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
                  Clear everything & start over
                </button>
              )}

              {error && (
                <div className="mt-3 rounded-lg border px-4 py-3 text-sm" style={{ borderColor: '#E8C4B8', background: '#FBEDE6', color: '#8F3E23' }}>
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
            <div className="px-6 pt-6 pb-3 flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="text-xs uppercase tracking-widest font-medium" style={{ color: 'var(--accent-dark)', letterSpacing: '0.14em' }}>Step 3 — Your Reply</div>
                <h2 className="font-display text-xl mt-1" style={{ fontWeight: 500 }}>Ready-to-paste message</h2>
              </div>
              {reply && (
                <button onClick={() => copyToClipboard(reply, setCopied)} className="btn-press inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium" style={{ background: copied ? 'var(--sage)' : 'var(--accent)', color: 'white' }}>
                  {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy Reply</>}
                </button>
              )}
            </div>
            <div className="px-6 pb-6">
              <div className="rounded-xl border min-h-[320px] p-5" style={{ borderColor: 'var(--border)', background: 'var(--bg-soft)' }}>
                {loading && !reply && (
                  <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center" style={{ color: 'var(--ink-muted)' }}>
                    <Loader2 size={22} className="animate-spin mb-3" style={{ color: 'var(--accent)' }} />
                    <div className="text-sm">Guest ka message analyze ho raha hai…</div>
                    <div className="text-xs mt-1">Professional reply tayyar ki ja rahi hai</div>
                  </div>
                )}
                {!loading && !reply && (
                  <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center" style={{ color: 'var(--ink-muted)' }}>
                    <ImageIcon size={22} className="mb-3" />
                    <div className="font-display text-lg" style={{ fontWeight: 500, color: 'var(--ink-soft)' }}>Reply yahan show hogi</div>
                    <div className="text-xs mt-1 max-w-xs">Screenshot upload karein ya text likhein aur "Generate Professional Reply" dabaein</div>
                  </div>
                )}
                {reply && (
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    className="w-full h-full min-h-[280px] bg-transparent border-0 resize-none text-[15px] leading-relaxed ring-focus fade-in"
                    style={{ color: 'var(--ink)', outline: 'none' }}
                  />
                )}
              </div>

              {reply && !loading && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <div className="text-xs font-medium uppercase tracking-wider w-full mb-1" style={{ color: 'var(--ink-muted)', letterSpacing: '0.1em' }}>Quick adjust</div>
                  {[
                    { label: 'Make shorter', instr: 'Make this reply significantly shorter and more concise while keeping the hotel-style professional tone and call-to-action.' },
                    { label: 'More warmth', instr: 'Increase the warmth and hospitality feel slightly, while staying strictly professional hotel-style (no casual tone or emojis).' },
                    { label: 'Stronger closing', instr: 'Strengthen the closing call-to-action so it more clearly and confidently guides the guest toward confirming the booking.' },
                    { label: 'Add availability question', instr: 'Politely add a question confirming the exact dates and number of guests if not already included, in professional tone.' },
                  ].map(o => (
                    <button
                      key={o.label}
                      onClick={() => refineReply(o.instr)}
                      disabled={loading}
                      className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border disabled:opacity-40"
                      style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)', color: 'var(--ink-soft)' }}
                    >
                      <Wand2 size={11} /> {o.label}
                    </button>
                  ))}
                  <button onClick={generateReply} disabled={loading} className="btn-press inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border disabled:opacity-40" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)', color: 'var(--ink-soft)' }}>
                    <RefreshCw size={11} /> Regenerate fresh
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border p-6" style={{ borderColor: 'var(--border)', background: 'var(--bg-soft)' }}>
          <div className="grid sm:grid-cols-3 gap-5">
            {[
              { n: '01', t: 'Speed wins bookings', d: 'Airbnb ranks fast responders higher. Instant Reply bhejna response rate strong rakhe ga.' },
              { n: '02', t: 'Personalize before sending', d: 'AI reply ko parh lein — guest ka specific sawal chhut gaya ho to add kar dein.' },
              { n: '03', t: 'Settings complete rakhein', d: 'Jitni property info save hogi, utni accurate aur detailed reply milegi.' },
            ].map(x => (
              <div key={x.n}>
                <div className="font-display text-2xl mb-1" style={{ color: 'var(--accent)', fontWeight: 500 }}>{x.n}</div>
                <div className="font-medium text-sm mb-1">{x.t}</div>
                <div className="text-xs leading-relaxed" style={{ color: 'var(--ink-soft)' }}>{x.d}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {showSettings && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0" style={{ background: 'rgba(28,25,23,0.4)', backdropFilter: 'blur(4px)' }} onClick={() => setShowSettings(false)} />
          <div className="relative w-full max-w-md h-full overflow-y-auto scroll-area fade-in" style={{ background: 'var(--bg)' }}>
            <div className="sticky top-0 z-10 px-6 py-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)', background: 'var(--bg)' }}>
              <div>
                <div className="text-xs uppercase tracking-widest" style={{ color: 'var(--ink-muted)', letterSpacing: '0.14em' }}>Configuration</div>
                <h3 className="font-display text-xl mt-0.5" style={{ fontWeight: 500 }}>Property Settings</h3>
              </div>
              <button onClick={() => setShowSettings(false)} className="btn-press w-9 h-9 rounded-full flex items-center justify-center border" style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)' }}>
                <X size={16} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>Settings browser me save ho jati hain — dobara bharne ki zarurat nahi.</p>

              {[
                { key: 'name', label: 'Property Name', ph: 'e.g., The Indus Suites · Apartment 4B' },
                { key: 'hostName', label: 'Primary Host Name', ph: 'e.g., Ahmed Khan' },
                { key: 'teamMembers', label: 'Team Members (for instant greeting)', ph: 'e.g., Ali, Uzair' },
                { key: 'location', label: 'Location / Area', ph: 'e.g., DHA Phase 6, Karachi' },
                { key: 'pricePerNight', label: 'Price Per Night', ph: 'e.g., PKR 12,000 / USD 45' },
                { key: 'maxGuests', label: 'Maximum Guests', ph: 'e.g., 4' },
                { key: 'bedrooms', label: 'Bedrooms', ph: 'e.g., 2 bedrooms, 1 living area' },
                { key: 'checkIn', label: 'Check-in Time', ph: '3:00 PM' },
                { key: 'checkOut', label: 'Check-out Time', ph: '11:00 AM' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium mb-1.5 uppercase tracking-wider" style={{ color: 'var(--ink-soft)', letterSpacing: '0.08em' }}>{f.label}</label>
                  <input
                    type="text"
                    value={property[f.key]}
                    onChange={(e) => setProperty({ ...property, [f.key]: e.target.value })}
                    placeholder={f.ph}
                    className="w-full px-4 py-2.5 rounded-lg border text-[14px] ring-focus"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)', color: 'var(--ink)' }}
                  />
                </div>
              ))}

              {[
                { key: 'amenities', label: 'Amenities' },
                { key: 'houseRules', label: 'House Rules' },
                { key: 'cancellation', label: 'Cancellation Policy' },
                { key: 'specialNotes', label: 'Special Notes (airport transfer, pets, etc.)' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium mb-1.5 uppercase tracking-wider" style={{ color: 'var(--ink-soft)', letterSpacing: '0.08em' }}>{f.label}</label>
                  <textarea
                    value={property[f.key]}
                    onChange={(e) => setProperty({ ...property, [f.key]: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-lg border text-[14px] resize-none ring-focus"
                    style={{ borderColor: 'var(--border-strong)', background: 'var(--bg-card)', color: 'var(--ink)' }}
                  />
                </div>
              ))}

              <button onClick={() => setShowSettings(false)} className="btn-press w-full py-3 rounded-lg font-medium text-[14px] mt-2" style={{ background: 'var(--ink)', color: 'white' }}>
                Save & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
