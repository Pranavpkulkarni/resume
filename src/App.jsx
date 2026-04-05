import { useState, useRef, useEffect } from "react";

const STEPS = ["Personal", "Education", "Experience", "Skills", "Projects", "Achievements", "Template"];

const TEMPLATES = [
  { id: "nova", name: "Nova", accent: "#0ea5e9", bg: "#0f172a", card: "#1e293b", text: "#f1f5f9", sub: "#94a3b8" },
  { id: "slate", name: "Slate", accent: "#6366f1", bg: "#ffffff", card: "#f8fafc", text: "#0f172a", sub: "#64748b" },
  { id: "jade", name: "Jade", accent: "#10b981", bg: "#0a0f0d", card: "#111b16", text: "#ecfdf5", sub: "#6ee7b7" },
  { id: "crimson", name: "Crimson", accent: "#f43f5e", bg: "#fafafa", card: "#fff1f2", text: "#1c1917", sub: "#78716c" },
];

const EMPTY = {
  name: "", title: "", email: "", phone: "", location: "", linkedin: "", github: "", summary: "",
  education: [{ degree: "", school: "", year: "", gpa: "" }],
  experience: [{ role: "", company: "", duration: "", bullets: "" }],
  skills: "", projects: [{ name: "", description: "", tech: "", link: "" }],
  certifications: "", achievements: "",
};

function useTypewriter(text, speed = 18) {
  const [displayed, setDisplayed] = useState("");
  useEffect(() => {
    setDisplayed("");
    if (!text) return;
    let i = 0;
    const t = setInterval(() => {
      setDisplayed(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(t);
    }, speed);
    return () => clearInterval(t);
  }, [text]);
  return displayed;
}

const Spinner = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ animation: "spin 0.8s linear infinite" }}>
    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="30 70" strokeLinecap="round" />
  </svg>
);

export default function App() {
  const [page, setPage] = useState("landing");
  const [step, setStep] = useState(0);
  const [data, setData] = useState(EMPTY);
  const [template, setTemplate] = useState(TEMPLATES[0]);
  const [previewMode, setPreviewMode] = useState(false);
  const [portfolioMode, setPortfolioMode] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [aiField, setAiField] = useState("");
  const resumeRef = useRef();

  const skills = data.skills.split(",").map(s => s.trim()).filter(Boolean);

  async function callAI(prompt) {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const d = await res.json();
    return d.content?.[0]?.text || "";
  }

  async function aiImprove(field, value) {
    if (!value.trim()) return;
    setAiLoading(true); setAiField(field); setAiSuggestion("");
    try {
      const res = await callAI(
        `You are a professional resume writer. Improve this "${field}" section for a resume. Make it concise, impactful, and ATS-friendly. Return ONLY the improved text, no preamble, no quotes.\n\nOriginal: ${value}`
      );
      setAiSuggestion(res);
    } finally { setAiLoading(false); }
  }

  function applyAI(field) {
    if (field === "summary") setData(d => ({ ...d, summary: aiSuggestion }));
    else if (field === "skills") setData(d => ({ ...d, skills: aiSuggestion }));
    else if (field === "achievements") setData(d => ({ ...d, achievements: aiSuggestion }));
    setAiSuggestion(""); setAiField("");
  }

  function set(k, v) { setData(d => ({ ...d, [k]: v })); }
  function setArr(k, i, sub, v) {
    setData(d => { const arr = [...d[k]]; arr[i] = { ...arr[i], [sub]: v }; return { ...d, [k]: arr }; });
  }
  function addArr(k, empty) { setData(d => ({ ...d, [k]: [...d[k], empty] })); }
  function removeArr(k, i) { setData(d => ({ ...d, [k]: d[k].filter((_, j) => j !== i) })); }

  function downloadPDF() {
    const win = window.open("", "_blank");
    win.document.write(`<html><head><title>${data.name || "Resume"}</title>
    <style>
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'DM Sans', sans-serif; background: ${template.bg}; color: ${template.text}; padding: 40px; }
      h1 { font-size: 28px; font-weight: 700; color: ${template.text}; }
      h2 { font-size: 13px; text-transform: uppercase; letter-spacing: 2px; color: ${template.accent}; margin: 20px 0 8px; border-bottom: 1px solid ${template.accent}33; padding-bottom: 4px; }
      h3 { font-size: 15px; font-weight: 600; color: ${template.text}; }
      p, li { font-size: 13px; color: ${template.sub}; line-height: 1.6; }
      .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; }
      .contact { font-size: 12px; color: ${template.sub}; text-align: right; line-height: 1.8; }
      .title { font-size: 14px; color: ${template.accent}; font-weight: 500; margin-top: 4px; }
      .item { margin-bottom: 12px; }
      .item-header { display: flex; justify-content: space-between; }
      .skills { display: flex; flex-wrap: wrap; gap: 8px; }
      .skill { background: ${template.accent}22; color: ${template.accent}; padding: 3px 10px; border-radius: 100px; font-size: 12px; }
    </style></head><body>
    <div class="header">
      <div>
        <h1>${data.name || "Your Name"}</h1>
        <div class="title">${data.title || ""}</div>
      </div>
      <div class="contact">
        ${data.email ? `<div>${data.email}</div>` : ""}
        ${data.phone ? `<div>${data.phone}</div>` : ""}
        ${data.location ? `<div>${data.location}</div>` : ""}
        ${data.linkedin ? `<div>${data.linkedin}</div>` : ""}
        ${data.github ? `<div>${data.github}</div>` : ""}
      </div>
    </div>
    ${data.summary ? `<h2>Summary</h2><p>${data.summary}</p>` : ""}
    ${data.experience[0]?.role ? `<h2>Experience</h2>${data.experience.map(e => `
      <div class="item"><div class="item-header"><h3>${e.role}</h3><span style="font-size:12px;color:${template.sub}">${e.duration}</span></div>
      <div style="font-size:13px;color:${template.accent};margin-bottom:4px">${e.company}</div>
      <p>${e.bullets}</p></div>`).join("")}` : ""}
    ${data.education[0]?.school ? `<h2>Education</h2>${data.education.map(e => `
      <div class="item"><div class="item-header"><h3>${e.degree}</h3><span style="font-size:12px;color:${template.sub}">${e.year}</span></div>
      <p>${e.school}${e.gpa ? ` · GPA: ${e.gpa}` : ""}</p></div>`).join("")}` : ""}
    ${skills.length ? `<h2>Skills</h2><div class="skills">${skills.map(s => `<span class="skill">${s}</span>`).join("")}</div>` : ""}
    ${data.projects[0]?.name ? `<h2>Projects</h2>${data.projects.map(p => `
      <div class="item"><h3>${p.name}</h3><p>${p.description}</p>${p.tech ? `<p style="margin-top:4px;font-size:12px">${p.tech}</p>` : ""}</div>`).join("")}` : ""}
    ${data.achievements ? `<h2>Achievements</h2><p>${data.achievements}</p>` : ""}
    ${data.certifications ? `<h2>Certifications</h2><p>${data.certifications}</p>` : ""}
    </body></html>`);
    win.document.close();
    setTimeout(() => { win.print(); }, 500);
  }

  const tpl = template;

  if (portfolioMode) return <Portfolio data={data} skills={skills} tpl={tpl} onBack={() => setPortfolioMode(false)} />;

  if (page === "landing") return <Landing onStart={() => setPage("builder")} />;

  if (previewMode) return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid #ffffff1a", background: "#0a0a0f" }}>
        <button onClick={() => setPreviewMode(false)} style={btnStyle("#ffffff15", "#fff")}>← Back to Editor</button>
        <span style={{ color: "#fff", fontWeight: 600, fontSize: 15 }}>Resume Preview</span>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setPortfolioMode(true)} style={btnStyle("#6366f133", "#a5b4fc")}>Portfolio</button>
          <button onClick={downloadPDF} style={btnStyle("#0ea5e9", "#fff", true)}>⬇ Download PDF</button>
        </div>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: "32px 16px", display: "flex", justifyContent: "center" }}>
        <ResumeDoc data={data} skills={skills} tpl={tpl} ref={resumeRef} />
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Syne:wght@400;700;800&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.5 } }
        * { box-sizing: border-box; }
        input, textarea, select { background: #ffffff0d; border: 1px solid #ffffff1a; color: #f1f5f9; border-radius: 10px; padding: 10px 14px; width: 100%; font-size: 14px; font-family: inherit; outline: none; transition: border-color 0.2s; }
        input:focus, textarea:focus { border-color: #0ea5e9; }
        input::placeholder, textarea::placeholder { color: #64748b; }
        ::-webkit-scrollbar { width: 6px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: #ffffff20; border-radius: 99px; }
        label { font-size: 13px; color: #94a3b8; margin-bottom: 6px; display: block; font-weight: 500; letter-spacing: 0.3px; }
      `}</style>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 24px", borderBottom: "1px solid #ffffff0f", background: "#0a0a0f", position: "sticky", top: 0, zIndex: 50 }}>
        <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 18, color: "#fff", letterSpacing: "-0.5px" }}>
          <span style={{ color: "#0ea5e9" }}>AI</span> Resume
        </span>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => setPreviewMode(true)} style={btnStyle("#ffffff15", "#e2e8f0")}>Preview Resume</button>
          <button onClick={downloadPDF} style={btnStyle("#0ea5e9", "#fff", true)}>⬇ Download</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 0, maxWidth: 1100, margin: "0 auto", padding: "32px 16px" }}>
        <div style={{ width: 200, flexShrink: 0, paddingRight: 24 }}>
          {STEPS.map((s, i) => (
            <button key={s} onClick={() => setStep(i)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px",
              background: step === i ? "#0ea5e9" : "transparent",
              border: step === i ? "none" : "1px solid transparent",
              borderRadius: 10, color: step === i ? "#fff" : (i < step ? "#94a3b8" : "#475569"),
              fontSize: 13, fontWeight: step === i ? 600 : 400, cursor: "pointer", marginBottom: 4, textAlign: "left", transition: "all 0.2s"
            }}>
              <span style={{ width: 22, height: 22, borderRadius: "50%", background: step === i ? "#ffffff30" : (i < step ? "#0ea5e910" : "#ffffff08"), display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: step === i ? "#fff" : (i < step ? "#0ea5e9" : "#475569"), flexShrink: 0 }}>
                {i < step ? "✓" : i + 1}
              </span>
              {s}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, animation: "fadeUp 0.3s ease" }}>
          <div style={{ background: "#ffffff06", border: "1px solid #ffffff0f", borderRadius: 18, padding: "28px 28px 32px" }}>
            <FormStep step={step} data={data} set={set} setArr={setArr} addArr={addArr} removeArr={removeArr} template={template} setTemplate={setTemplate} aiImprove={aiImprove} aiLoading={aiLoading} aiField={aiField} aiSuggestion={aiSuggestion} applyAI={applyAI} setAiSuggestion={setAiSuggestion} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}>
            <button onClick={() => setStep(s => Math.max(0, s - 1))} style={btnStyle("#ffffff10", "#94a3b8")} disabled={step === 0}>← Previous</button>
            {step < STEPS.length - 1
              ? <button onClick={() => setStep(s => s + 1)} style={btnStyle("#0ea5e9", "#fff", true)}>Next →</button>
              : <button onClick={() => setPreviewMode(true)} style={btnStyle("#10b981", "#fff", true)}>Preview Resume ✦</button>
            }
          </div>
        </div>
      </div>
    </div>
  );
}

function FormStep({ step, data, set, setArr, addArr, removeArr, template, setTemplate, aiImprove, aiLoading, aiField, aiSuggestion, applyAI, setAiSuggestion }) {
  const AiBtn = ({ field, value }) => (
    <button type="button" onClick={() => aiImprove(field, value)} disabled={aiLoading} style={{ ...btnStyle("#6366f122", "#a5b4fc"), fontSize: 12, padding: "5px 12px", marginTop: 6 }}>
      {aiLoading && aiField === field ? <><Spinner /> Improving...</> : "✦ AI Improve"}
    </button>
  );

  const Suggestion = ({ field }) => aiSuggestion && aiField === field ? (
    <div style={{ marginTop: 10, background: "#6366f115", border: "1px solid #6366f133", borderRadius: 10, padding: 14 }}>
      <p style={{ fontSize: 12, color: "#a5b4fc", marginBottom: 8, fontWeight: 600 }}>✦ AI Suggestion</p>
      <p style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.6 }}>{aiSuggestion}</p>
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button onClick={() => applyAI(field)} style={btnStyle("#6366f1", "#fff", true, 12)}>Apply</button>
        <button onClick={() => setAiSuggestion("")} style={btnStyle("#ffffff10", "#94a3b8", false, 12)}>Dismiss</button>
      </div>
    </div>
  ) : null;

  const heads = [
    "Personal Details", "Education", "Work Experience", "Skills & Expertise",
    "Projects", "Achievements & Certs", "Choose Template"
  ];

  return (
    <>
      <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 22, fontWeight: 700, color: "#f1f5f9", marginBottom: 24 }}>{heads[step]}</h2>
      {step === 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[["Full Name", "name", "Jane Doe"], ["Professional Title", "title", "Full-Stack Developer"], ["Email", "email", "jane@example.com"], ["Phone", "phone", "+1 555 000 0000"], ["Location", "location", "San Francisco, CA"], ["LinkedIn URL", "linkedin", "linkedin.com/in/jane"], ["GitHub URL", "github", "github.com/jane"]].map(([label, key, ph]) => (
            <div key={key} style={key === "name" || key === "title" ? { gridColumn: "1/-1" } : {}}>
              <label>{label}</label>
              <input placeholder={ph} value={data[key]} onChange={e => set(key, e.target.value)} />
            </div>
          ))}
          <div style={{ gridColumn: "1/-1" }}>
            <label>Professional Summary</label>
            <textarea rows={4} placeholder="A passionate developer with 5+ years of experience..." value={data.summary} onChange={e => set("summary", e.target.value)} style={{ resize: "vertical" }} />
            <AiBtn field="summary" value={data.summary} />
            <Suggestion field="summary" />
          </div>
        </div>
      )}
      {step === 1 && (
        <>
          {data.education.map((edu, i) => (
            <div key={i} style={{ marginBottom: 20, padding: 18, background: "#ffffff06", borderRadius: 12, border: "1px solid #ffffff0a" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>Education {i + 1}</span>
                {i > 0 && <button onClick={() => removeArr("education", i)} style={{ background: "none", border: "none", color: "#f43f5e", cursor: "pointer", fontSize: 13 }}>Remove</button>}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Degree / Program", "degree", "B.S. Computer Science"], ["School / University", "school", "MIT"], ["Year", "year", "2020–2024"], ["GPA (optional)", "gpa", "3.9"]].map(([l, k, p]) => (
                  <div key={k}><label>{l}</label><input placeholder={p} value={edu[k]} onChange={e => setArr("education", i, k, e.target.value)} /></div>
                ))}
              </div>
            </div>
          ))}
          <button onClick={() => addArr("education", { degree: "", school: "", year: "", gpa: "" })} style={btnStyle("#ffffff10", "#94a3b8")}>+ Add Education</button>
        </>
      )}
      {step === 2 && (
        <>
          {data.experience.map((exp, i) => (
            <div key={i} style={{ marginBottom: 20, padding: 18, background: "#ffffff06", borderRadius: 12, border: "1px solid #ffffff0a" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>Position {i + 1}</span>
                {i > 0 && <button onClick={() => removeArr("experience", i)} style={{ background: "none", border: "none", color: "#f43f5e", cursor: "pointer", fontSize: 13 }}>Remove</button>}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Job Title", "role", "Senior Developer"], ["Company", "company", "Acme Corp"], ["Duration", "duration", "Jan 2022 – Present"]].map(([l, k, p]) => (
                  <div key={k} style={k === "role" ? { gridColumn: "1/-1" } : {}}><label>{l}</label><input placeholder={p} value={exp[k]} onChange={e => setArr("experience", i, k, e.target.value)} /></div>
                ))}
                <div style={{ gridColumn: "1/-1" }}>
                  <label>Key Responsibilities & Achievements</label>
                  <textarea rows={3} placeholder="• Led a team of 5 engineers to deliver..." value={exp.bullets} onChange={e => setArr("experience", i, "bullets", e.target.value)} style={{ resize: "vertical" }} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => addArr("experience", { role: "", company: "", duration: "", bullets: "" })} style={btnStyle("#ffffff10", "#94a3b8")}>+ Add Experience</button>
        </>
      )}
      {step === 3 && (
        <>
          <label>Skills (comma separated)</label>
          <textarea rows={4} placeholder="React, TypeScript, Node.js, Python, AWS, Docker, PostgreSQL..." value={data.skills} onChange={e => set("skills", e.target.value)} />
          <AiBtn field="skills" value={data.skills} />
          <Suggestion field="skills" />
        </>
      )}
      {step === 4 && (
        <>
          {data.projects.map((proj, i) => (
            <div key={i} style={{ marginBottom: 20, padding: 18, background: "#ffffff06", borderRadius: 12, border: "1px solid #ffffff0a" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                <span style={{ color: "#94a3b8", fontSize: 13 }}>Project {i + 1}</span>
                {i > 0 && <button onClick={() => removeArr("projects", i)} style={{ background: "none", border: "none", color: "#f43f5e", cursor: "pointer", fontSize: 13 }}>Remove</button>}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["Project Name", "name", "Portfolio Builder"], ["Tech Stack", "tech", "React, Node, MongoDB"], ["Live Link", "link", "https://myproject.com"]].map(([l, k, p]) => (
                  <div key={k}><label>{l}</label><input placeholder={p} value={proj[k]} onChange={e => setArr("projects", i, k, e.target.value)} /></div>
                ))}
                <div style={{ gridColumn: "1/-1" }}>
                  <label>Description</label>
                  <textarea rows={2} placeholder="A web app that..." value={proj.description} onChange={e => setArr("projects", i, "description", e.target.value)} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => addArr("projects", { name: "", description: "", tech: "", link: "" })} style={btnStyle("#ffffff10", "#94a3b8")}>+ Add Project</button>
        </>
      )}
      {step === 5 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div>
            <label>Certifications</label>
            <textarea rows={3} placeholder="AWS Solutions Architect, Google Cloud Professional..." value={data.certifications} onChange={e => set("certifications", e.target.value)} />
          </div>
          <div>
            <label>Achievements & Awards</label>
            <textarea rows={3} placeholder="Won Hackathon 2023, Top 1% contributor, Published paper on..." value={data.achievements} onChange={e => set("achievements", e.target.value)} />
            <AiBtn field="achievements" value={data.achievements} />
            <Suggestion field="achievements" />
          </div>
        </div>
      )}
      {step === 6 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {TEMPLATES.map(t => (
            <button key={t.id} onClick={() => setTemplate(t)} style={{
              background: t.bg, border: template.id === t.id ? `2px solid ${t.accent}` : "2px solid transparent",
              borderRadius: 14, padding: 20, cursor: "pointer", textAlign: "left", transition: "all 0.2s",
              transform: template.id === t.id ? "scale(1.02)" : "scale(1)"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <div style={{ width: 14, height: 14, borderRadius: "50%", background: t.accent }} />
                <span style={{ color: t.text, fontWeight: 700, fontSize: 15, fontFamily: "Syne, sans-serif" }}>{t.name}</span>
                {template.id === t.id && <span style={{ marginLeft: "auto", background: t.accent, color: "#fff", fontSize: 10, padding: "2px 8px", borderRadius: 99, fontWeight: 600 }}>SELECTED</span>}
              </div>
              <div style={{ background: t.card, borderRadius: 8, padding: 12 }}>
                <div style={{ height: 8, background: t.accent, borderRadius: 4, width: "60%", marginBottom: 6 }} />
                <div style={{ height: 5, background: t.sub + "40", borderRadius: 3, width: "80%", marginBottom: 4 }} />
                <div style={{ height: 5, background: t.sub + "40", borderRadius: 3, width: "65%" }} />
              </div>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

const ResumeDoc = ({ data, skills, tpl }) => (
  <div style={{
    width: 794, minHeight: 1123, background: tpl.bg, color: tpl.text, fontFamily: "'DM Sans', sans-serif",
    boxShadow: "0 25px 80px #00000060", borderRadius: 4, padding: "52px 56px", fontSize: 13, lineHeight: 1.6
  }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 32, paddingBottom: 20, borderBottom: `1px solid ${tpl.accent}33` }}>
      <div>
        <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: 34, fontWeight: 800, color: tpl.text, lineHeight: 1 }}>{data.name || "Your Name"}</h1>
        {data.title && <p style={{ color: tpl.accent, fontSize: 15, fontWeight: 500, marginTop: 6 }}>{data.title}</p>}
      </div>
      <div style={{ textAlign: "right", lineHeight: 1.9, fontSize: 12, color: tpl.sub }}>
        {data.email && <div>{data.email}</div>}
        {data.phone && <div>{data.phone}</div>}
        {data.location && <div>{data.location}</div>}
        {data.linkedin && <div style={{ color: tpl.accent }}>{data.linkedin}</div>}
        {data.github && <div style={{ color: tpl.accent }}>{data.github}</div>}
      </div>
    </div>
    {data.summary && <Section title="Summary" tpl={tpl}><p style={{ color: tpl.sub }}>{data.summary}</p></Section>}
    {data.experience[0]?.role && (
      <Section title="Experience" tpl={tpl}>
        {data.experience.map((e, i) => e.role && (
          <div key={i} style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: tpl.text }}>{e.role}</span>
              <span style={{ color: tpl.sub, fontSize: 12 }}>{e.duration}</span>
            </div>
            <div style={{ color: tpl.accent, fontSize: 12, marginBottom: 4 }}>{e.company}</div>
            <p style={{ color: tpl.sub, whiteSpace: "pre-wrap" }}>{e.bullets}</p>
          </div>
        ))}
      </Section>
    )}
    {data.education[0]?.school && (
      <Section title="Education" tpl={tpl}>
        {data.education.map((e, i) => e.school && (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: tpl.text }}>{e.degree}</span>
              <span style={{ color: tpl.sub, fontSize: 12 }}>{e.year}</span>
            </div>
            <p style={{ color: tpl.sub }}>{e.school}{e.gpa ? ` · GPA: ${e.gpa}` : ""}</p>
          </div>
        ))}
      </Section>
    )}
    {skills.length > 0 && (
      <Section title="Skills" tpl={tpl}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {skills.map(s => <span key={s} style={{ background: tpl.accent + "22", color: tpl.accent, padding: "3px 12px", borderRadius: 100, fontSize: 12 }}>{s}</span>)}
        </div>
      </Section>
    )}
    {data.projects[0]?.name && (
      <Section title="Projects" tpl={tpl}>
        {data.projects.map((p, i) => p.name && (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600, fontSize: 14, color: tpl.text }}>{p.name}</span>
              {p.link && <span style={{ color: tpl.accent, fontSize: 12 }}>{p.link}</span>}
            </div>
            {p.tech && <span style={{ color: tpl.accent, fontSize: 11 }}>{p.tech}</span>}
            <p style={{ color: tpl.sub }}>{p.description}</p>
          </div>
        ))}
      </Section>
    )}
    {data.achievements && <Section title="Achievements" tpl={tpl}><p style={{ color: tpl.sub, whiteSpace: "pre-wrap" }}>{data.achievements}</p></Section>}
    {data.certifications && <Section title="Certifications" tpl={tpl}><p style={{ color: tpl.sub, whiteSpace: "pre-wrap" }}>{data.certifications}</p></Section>}
  </div>
);

const Section = ({ title, tpl, children }) => (
  <div style={{ marginBottom: 22 }}>
    <h2 style={{ fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: tpl.accent, borderBottom: `1px solid ${tpl.accent}33`, paddingBottom: 6, marginBottom: 12 }}>{title}</h2>
    {children}
  </div>
);

function Portfolio({ data, skills, tpl, onBack }) {
  const typed = useTypewriter(`Hi, I'm ${data.name || "a developer"}.`);
  const [activeSection, setActiveSection] = useState("about");

  return (
    <div style={{ minHeight: "100vh", background: "#060611", color: "#e2e8f0", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@400;700;800&display=swap');
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:none; } }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes gradient { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-thumb { background: ${tpl.accent}44; border-radius: 9px; }
      `}</style>

      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 48px", background: "#06061199", backdropFilter: "blur(16px)", borderBottom: "1px solid #ffffff0a" }}>
        <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 20, background: `linear-gradient(90deg, ${tpl.accent}, #a78bfa)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          {(data.name || "Portfolio").split(" ")[0]}
        </span>
        <div style={{ display: "flex", gap: 32 }}>
          {["about", "skills", "projects", "experience", "contact"].map(s => (
            <a key={s} href={`#${s}`} onClick={() => setActiveSection(s)} style={{ color: activeSection === s ? tpl.accent : "#94a3b8", fontSize: 14, textDecoration: "none", fontWeight: 500, textTransform: "capitalize", transition: "color 0.2s" }}>{s}</a>
          ))}
        </div>
        <button onClick={onBack} style={{ background: "#ffffff10", border: "1px solid #ffffff15", color: "#94a3b8", padding: "7px 16px", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>← Editor</button>
      </nav>

      <section id="about" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "120px 24px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${tpl.accent}18, transparent)`, pointerEvents: "none" }} />
        <div style={{ animation: "fadeUp 0.8s ease", maxWidth: 680 }}>
          <div style={{ width: 96, height: 96, borderRadius: "50%", background: `linear-gradient(135deg, ${tpl.accent}, #6366f1)`, margin: "0 auto 28px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 700, color: "#fff", animation: "float 3s ease-in-out infinite" }}>
            {(data.name || "?")[0]}
          </div>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: "clamp(36px, 6vw, 64px)", fontWeight: 800, lineHeight: 1.1, marginBottom: 16, color: "#f1f5f9" }}>
            {typed}<span style={{ color: tpl.accent, animation: "pulse 1s step-end infinite" }}>|</span>
          </h1>
          {data.title && <p style={{ fontSize: 20, color: tpl.accent, fontWeight: 500, marginBottom: 20 }}>{data.title}</p>}
          {data.summary && <p style={{ fontSize: 16, color: "#94a3b8", lineHeight: 1.8, maxWidth: 560, margin: "0 auto 32px" }}>{data.summary}</p>}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            {data.email && <a href={`mailto:${data.email}`} style={portBtn(tpl.accent)}>{data.email}</a>}
            {data.github && <a href={`https://${data.github}`} target="_blank" style={portBtn("#ffffff20", "white")}>GitHub ↗</a>}
          </div>
        </div>
      </section>

      {skills.length > 0 && (
        <section id="skills" style={{ padding: "80px 48px", maxWidth: 960, margin: "0 auto" }}>
          <SectionHeader title="Skills" accent={tpl.accent} />
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}>
            {skills.map(s => (
              <span key={s} style={{ background: tpl.accent + "18", color: tpl.accent, border: `1px solid ${tpl.accent}33`, padding: "8px 20px", borderRadius: 100, fontSize: 14, fontWeight: 500, transition: "all 0.2s", cursor: "default" }}>{s}</span>
            ))}
          </div>
        </section>
      )}

      {data.projects[0]?.name && (
        <section id="projects" style={{ padding: "80px 48px", maxWidth: 960, margin: "0 auto" }}>
          <SectionHeader title="Projects" accent={tpl.accent} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20, marginTop: 32 }}>
            {data.projects.filter(p => p.name).map((p, i) => (
              <div key={i} style={{ background: "#0e0e1c", border: "1px solid #ffffff0f", borderRadius: 16, padding: 24, transition: "border-color 0.2s, transform 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = tpl.accent + "44"; e.currentTarget.style.transform = "translateY(-4px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "#ffffff0f"; e.currentTarget.style.transform = "none"; }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: tpl.accent + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 14 }}>◆</div>
                <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 17, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>{p.name}</h3>
                <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.7, marginBottom: 12 }}>{p.description}</p>
                {p.tech && <p style={{ fontSize: 12, color: tpl.accent + "cc" }}>{p.tech}</p>}
                {p.link && <a href={p.link} target="_blank" style={{ color: tpl.accent, fontSize: 13, textDecoration: "none", display: "block", marginTop: 12 }}>View Project ↗</a>}
              </div>
            ))}
          </div>
        </section>
      )}

      {data.experience[0]?.role && (
        <section id="experience" style={{ padding: "80px 48px", maxWidth: 960, margin: "0 auto" }}>
          <SectionHeader title="Experience" accent={tpl.accent} />
          <div style={{ marginTop: 32, borderLeft: `2px solid ${tpl.accent}33`, paddingLeft: 28 }}>
            {data.experience.filter(e => e.role).map((e, i) => (
              <div key={i} style={{ position: "relative", marginBottom: 32, paddingBottom: 32, borderBottom: "1px solid #ffffff0a" }}>
                <div style={{ position: "absolute", left: -37, top: 4, width: 12, height: 12, borderRadius: "50%", background: tpl.accent, border: `2px solid #060611` }} />
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>{e.role}</h3>
                    <p style={{ color: tpl.accent, fontSize: 14, fontWeight: 500 }}>{e.company}</p>
                  </div>
                  <span style={{ background: "#ffffff08", color: "#94a3b8", fontSize: 12, padding: "4px 12px", borderRadius: 8, height: "fit-content" }}>{e.duration}</span>
                </div>
                <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.8, marginTop: 10, whiteSpace: "pre-wrap" }}>{e.bullets}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" style={{ padding: "80px 48px", textAlign: "center" }}>
        <SectionHeader title="Contact" accent={tpl.accent} center />
        <p style={{ color: "#94a3b8", fontSize: 16, marginTop: 16, marginBottom: 32 }}>Let's build something amazing together.</p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          {data.email && <a href={`mailto:${data.email}`} style={portBtn(tpl.accent)}>{data.email}</a>}
          {data.linkedin && <a href={`https://${data.linkedin}`} target="_blank" style={portBtn("#ffffff10", "#e2e8f0")}>LinkedIn ↗</a>}
          {data.github && <a href={`https://${data.github}`} target="_blank" style={portBtn("#ffffff10", "#e2e8f0")}>GitHub ↗</a>}
        </div>
      </section>

      <footer style={{ textAlign: "center", padding: "24px", borderTop: "1px solid #ffffff08", color: "#334155", fontSize: 12 }}>
        Built with AI Resume Builder ✦
      </footer>
    </div>
  );
}

const SectionHeader = ({ title, accent, center }) => (
  <div style={{ textAlign: center ? "center" : "left" }}>
    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: accent }}>{title}</span>
    <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 32, fontWeight: 800, color: "#f1f5f9", marginTop: 6 }}>{title}</h2>
  </div>
);

function Landing({ onStart }) {
  return (
    <div style={{ minHeight: "100vh", background: "#060611", fontFamily: "'DM Sans', sans-serif", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=Syne:wght@400;700;800&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none} }
        @keyframes gradient { 0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%} }
        @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
      `}</style>
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 48px", borderBottom: "1px solid #ffffff08" }}>
        <span style={{ fontFamily: "Syne, sans-serif", fontWeight: 800, fontSize: 20, background: "linear-gradient(90deg,#0ea5e9,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>AI Resume</span>
        <button onClick={onStart} style={portBtn("#0ea5e9")}>Get Started →</button>
      </nav>

      <section style={{ textAlign: "center", padding: "100px 24px 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 50% at 50% 30%, #0ea5e918, transparent)", pointerEvents: "none" }} />
        <div style={{ animation: "fadeUp 0.7s ease" }}>
          <span style={{ background: "#0ea5e915", color: "#0ea5e9", border: "1px solid #0ea5e933", padding: "6px 18px", borderRadius: 100, fontSize: 13, fontWeight: 600, letterSpacing: 0.5 }}>✦ AI-Powered Resume Builder</span>
          <h1 style={{ fontFamily: "Syne, sans-serif", fontSize: "clamp(42px, 7vw, 80px)", fontWeight: 800, lineHeight: 1.05, margin: "24px 0 20px", color: "#f8fafc" }}>
            Your career story,<br /><span style={{ background: "linear-gradient(90deg, #0ea5e9, #6366f1, #a78bfa)", backgroundSize: "200% auto", animation: "gradient 3s ease infinite", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>beautifully told.</span>
          </h1>
          <p style={{ fontSize: 18, color: "#94a3b8", maxWidth: 560, margin: "0 auto 40px", lineHeight: 1.7 }}>
            Fill out a simple form. Get a stunning resume PDF and a live portfolio website — powered by AI.
          </p>
          <button onClick={onStart} style={{ ...portBtn("#0ea5e9"), fontSize: 16, padding: "14px 36px", animation: "float 3s ease-in-out infinite" }}>Build My Resume →</button>
        </div>
      </section>

      <section style={{ padding: "60px 48px", maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 20 }}>
          {[
            ["✦", "AI Suggestions", "Let AI improve your resume content with one click"],
            ["◆", "4 Templates", "Choose from stunning dark and light themes"],
            ["⬇", "PDF Download", "Export a print-ready PDF in seconds"],
            ["⬡", "Portfolio Site", "Auto-generate a personal portfolio from the same data"],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ background: "#0e0e1c", border: "1px solid #ffffff0a", borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 24, color: "#0ea5e9", marginBottom: 12 }}>{icon}</div>
              <h3 style={{ fontFamily: "Syne, sans-serif", fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.7 }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={{ textAlign: "center", padding: "60px 24px 100px" }}>
        <h2 style={{ fontFamily: "Syne, sans-serif", fontSize: 36, fontWeight: 800, color: "#f1f5f9", marginBottom: 16 }}>Ready to stand out?</h2>
        <p style={{ color: "#64748b", marginBottom: 32 }}>Takes less than 5 minutes. No account needed.</p>
        <button onClick={onStart} style={{ ...portBtn("#0ea5e9"), fontSize: 15, padding: "13px 32px" }}>Start Building Free →</button>
      </section>
    </div>
  );
}

function btnStyle(bg, color, solid, fs = 13) {
  return {
    background: bg, color, border: solid ? "none" : `1px solid ${color}33`,
    borderRadius: 9, padding: `8px 16px`, fontSize: fs, fontWeight: 500,
    cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 6, transition: "opacity 0.2s", fontFamily: "inherit"
  };
}

function portBtn(bg, color = "#fff") {
  return {
    background: bg, color, border: "none", borderRadius: 10, padding: "10px 22px",
    fontSize: 14, fontWeight: 600, cursor: "pointer", textDecoration: "none",
    display: "inline-flex", alignItems: "center", gap: 6, transition: "opacity 0.15s", fontFamily: "inherit"
  };
}
