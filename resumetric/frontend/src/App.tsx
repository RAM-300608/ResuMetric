import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, ArrowUpRight, Bell, BriefcaseBusiness, Check, ChevronDown, CircleHelp, ClipboardCheck, FileText, Gauge, LayoutDashboard, LoaderCircle, Menu, MousePointer2, Plus, Search, Settings, ShieldCheck, Sparkles, Target, UploadCloud, X, Zap } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

type Analysis = {
  score:number; score_label:string; breakdown:Record<string,number>;
  profile:{email:string|null;phone:string|null;word_count:number;sections:Record<string,boolean>};
  skills:{found:string[];job_required:string[];matched:string[];missing:string[]};
  sections:Record<string,boolean>; similarity:number|null; recommendations:string[];
  disclaimer:string; filename:string; extracted_text_preview:string;
};
const API = 'https://resumetric-api.onrender.com';
const nav = [
  {name:'Overview', icon:LayoutDashboard}, {name:'Resume Analyzer',icon:FileText},
  {name:'Job Matching',icon:BriefcaseBusiness}, {name:'Skill Gap',icon:Target},
  {name:'Analysis History',icon:Activity}
];
function App(){
  const [active,setActive]=useState('Resume Analyzer');
  const [file,setFile]=useState<File|null>(null);
  const [job,setJob]=useState('');
  const [result,setResult]=useState<Analysis|null>(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [drag,setDrag]=useState(false);
  const [mobile,setMobile]=useState(false);
  const [toast,setToast]=useState('');
  const [cursor,setCursor]=useState({x:-100,y:-100});
  const inputRef=useRef<HTMLInputElement>(null);
  const [showPreview,setShowPreview]=useState(false);

  useEffect(()=>{
    const move=(e:MouseEvent)=>setCursor({x:e.clientX,y:e.clientY});
    window.addEventListener('mousemove',move);
    return ()=>window.removeEventListener('mousemove',move);
  },[]);
  useEffect(()=>{
    if(!toast)return; const t=window.setTimeout(()=>setToast(''),2800); return ()=>window.clearTimeout(t);
  },[toast]);

  const chooseFile=(f?:File)=>{
    if(!f)return;
    if(!/\.(pdf|docx)$/i.test(f.name)){setError('Please choose a PDF or DOCX file.');return;}
    if(f.size>8*1024*1024){setError('File exceeds the 8 MB limit.');return;}
    setError('');setFile(f);setResult(null);
  };
  const analyze=async()=>{
    if(!file){setError('Upload your resume before starting the analysis.');return;}
    setLoading(true);setError('');setResult(null);
    const data=new FormData();data.append('resume',file);data.append('job_description',job);
    try{
      const response=await fetch(`${API}/api/analyze`,{method:'POST',body:data});
      const payload=await response.json();
      if(!response.ok)throw new Error(payload.detail||'Analysis could not be completed.');
      setResult(payload);setToast('Your resume analysis is ready.');
    }catch(e){setError(e instanceof Error?e.message:'Could not connect to the backend.');}
    finally{setLoading(false);}
  };
  const copy=(text:string)=>{navigator.clipboard.writeText(text);setToast('Copied to clipboard.');};
  const download=()=>{
    if(!result)return;
    const blob=new Blob([JSON.stringify(result,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='resumetric-analysis.json';a.click();URL.revokeObjectURL(url);
  };
  const radar=useMemo(()=>result?[
    {subject:'Skills',score:result.breakdown['Skills alignment']??(result.skills.found.length?70:20)},
    {subject:'Sections',score:result.breakdown['Section completeness']??0},
    {subject:'Relevance',score:result.similarity??(result.profile.word_count>150?70:35)},
    {subject:'Keywords',score:result.skills.job_required.length?Math.round(result.skills.matched.length/result.skills.job_required.length*100):55},
    {subject:'Content',score:Math.min(100,Math.round(result.profile.word_count/5))}
  ]:[] ,[result]);
  const scoreColor=result&&result.score>=75?'#16A34A':result&&result.score>=50?'#1D4ED8':'#D97706';

  return <div className="app-shell">
    <div className="cursor-ring" style={{left:cursor.x,top:cursor.y}}/><div className="cursor-dot" style={{left:cursor.x,top:cursor.y}}/>
    <aside className={`sidebar ${mobile?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Zap size={21} fill="currentColor"/></div><span>Resu<span className="brand-light">Metric</span><sup>™</sup></span><button className="mobile-close" onClick={()=>setMobile(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(item=><button key={item.name} className={`nav-item ${active===item.name?'active':''}`} onClick={()=>{setActive(item.name);setMobile(false);}}><item.icon size={18}/><span>{item.name}</span>{item.name==='Analysis History'&&result&&<small>1</small>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="pro-card"><div className="pro-icon"><Sparkles size={17}/></div><b>Make your next move</b><p>Turn insights into a stronger application.</p><button onClick={()=>setToast('You are using the portfolio starter edition.')}>Explore Pro <ArrowUpRight size={14}/></button></div>
        <button className="nav-item"><Settings size={18}/>Settings</button>
        <div className="user-row"><div className="avatar">RV</div><div><b>Student Workspace</b><small>Free plan</small></div><ChevronDown size={16}/></div>
      </div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(true)}><Menu/></button><div className="crumb">Workspace <span>/</span> <b>{active}</b></div><div className="top-actions"><div className="status-pill"><i/> All systems operational</div><button className="icon-button" title="Notifications" onClick={()=>setToast('You are all caught up.')}><Bell size={18}/><i/></button><div className="top-avatar">RV</div></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> RESUME INTELLIGENCE</div><h1>Make your next move <span>count.</span></h1><p className="subheading">A clearer picture of your strengths. A smarter path to your next opportunity.</p></div><div className="date-chip"><ShieldCheck size={16}/> Private by design</div></section>

        <section className="hero-strip"><div className="hero-copy"><div className="hero-tag"><Sparkles size={13}/> YOUR CAREER, IN FOCUS</div><h2>One resume. <em>More possibilities.</em></h2><p>Get practical insights, uncover skill gaps and understand how your experience aligns with your next role.</p><button className="yellow-button" onClick={()=>document.getElementById('analyzer')?.scrollIntoView({behavior:'smooth'})}>Analyze my resume <ArrowUpRight size={17}/></button></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="floating-sheet"><div className="sheet-top"><span/><span/><span/></div><div className="sheet-avatar">JD</div><div className="sheet-line long"/><div className="sheet-line medium"/><div className="sheet-section">EXPERIENCE</div><div className="sheet-line long"/><div className="sheet-line short"/><div className="sheet-section">SKILLS</div><div className="skill-pills"><i/><i/><i/></div></div><div className="floating-score"><div className="mini-score"><Gauge size={17}/></div><div><b>{result?`${result.score}/100`:'92/100'}</b><small>{result?'Your score':'Sample score'}</small></div><span>↗</span></div><div className="sparkle s1">✳</div><div className="sparkle s2">✦</div></div></section>

        <div className="section-heading" id="analyzer"><div><span className="eyebrow">LET'S GET STARTED</span><h2>Analyze your resume</h2><p>Upload your latest resume and add a target job for a more relevant analysis.</p></div><div className="step-indicator"><span className="step-active">01</span><i/><span>02</span><i/><span>03</span></div></div>

        <section className="work-grid">
          <div className="panel upload-panel"><div className="panel-heading"><div><span className="number-badge">01</span><h3>Upload your resume</h3></div><span className="required">REQUIRED</span></div>
            <div className={`dropzone ${drag?'dragging':''} ${file?'has-file':''}`} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);chooseFile(e.dataTransfer.files[0]);}} onClick={()=>inputRef.current?.click()}>
              <input ref={inputRef} type="file" accept=".pdf,.docx" hidden onChange={e=>chooseFile(e.target.files?.[0])}/>
              {file?<><div className="file-icon"><FileText size={25}/></div><b className="file-name">{file.name}</b><span>{(file.size/1024/1024).toFixed(2)} MB · Ready to analyze</span><button className="text-button" onClick={e=>{e.stopPropagation();setFile(null);setResult(null);}}>Remove file</button></>:<><div className="upload-icon"><UploadCloud size={27}/></div><b>Drop your resume here</b><span>or <u>browse files</u> from your device</span><small>PDF or DOCX · Maximum 8 MB</small></>}
            </div>
            <div className="privacy-note"><ShieldCheck size={16}/><span>Your file is processed for this analysis and is not stored by this starter backend.</span></div>
          </div>
          <div className="panel job-panel"><div className="panel-heading"><div><span className="number-badge">02</span><h3>Target a role <small>OPTIONAL</small></h3></div><BriefcaseBusiness size={19} className="muted-icon"/></div><label className="field-label" htmlFor="jobdesc">JOB DESCRIPTION</label><textarea id="jobdesc" value={job} onChange={e=>setJob(e.target.value)} placeholder={"Paste a job description here...\n\nExample: We're looking for a Python developer with experience in REST APIs, SQL, Git and problem-solving."}/><div className="textarea-footer"><span>{job.length.toLocaleString()} characters</span><button className="text-button" onClick={()=>setJob('')}>Clear</button></div><div className="job-tip"><Zap size={15}/> Add a job description to unlock skill matching and relevance insights.</div></div>
        </section>
        {error&&<div className="error-banner"><CircleHelp size={17}/>{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
        <div className="analyze-row"><div className="fine-print"><ShieldCheck size={15}/> Your resume stays in your control.</div><button className="primary-button" disabled={loading||!file} onClick={analyze}>{loading?<><LoaderCircle className="spin" size={18}/> Analyzing resume...</>:<>Run AI analysis <Sparkles size={17}/></>}</button></div>

        {loading&&<div className="loading-panel"><div className="loader-orb"><LoaderCircle className="spin" size={28}/></div><b>Reading between the lines...</b><p>Extracting resume content and evaluating relevant signals.</p><div className="loading-track"><i/></div></div>}

        {result&&<section className="results" id="results">
          <div className="results-title"><div><div className="eyebrow"><span className="eyebrow-line"/> ANALYSIS COMPLETE</div><h2>Your resume snapshot</h2><p>Here are the signals we found in <b>{result.filename}</b>.</p></div><button className="outline-button" onClick={download}>Export report <ArrowUpRight size={16}/></button></div>
          <div className="metric-grid">
            <div className="metric-card score-card"><div className="metric-top"><span>OVERALL SCORE</span><Gauge size={17}/></div><div className="score-flex"><div className="score-ring" style={{background:`conic-gradient(${scoreColor} ${result.score*3.6}deg,#E8EEF8 0deg)`}}><div><strong>{result.score}</strong><small>/100</small></div></div><div><b>{result.score>=75?'Strong foundation':result.score>=50?'Room to improve':'Needs attention'}</b><p>{result.score_label}</p></div></div><small className="metric-foot">Heuristic estimate · Not an ATS prediction</small></div>
            <div className="metric-card"><div className="metric-top"><span>SKILLS IDENTIFIED</span><Target size={17}/></div><strong className="big-number">{result.skills.found.length}</strong><p>Skills detected in your resume</p><div className="mini-tags">{result.skills.found.slice(0,4).map(s=><i key={s}>{s}</i>)}</div></div>
            <div className="metric-card"><div className="metric-top"><span>WORD COUNT</span><FileText size={17}/></div><strong className="big-number">{result.profile.word_count.toLocaleString()}</strong><p>Words extracted from your file</p><div className="metric-note"><Check size={14}/> Text extraction complete</div></div>
          </div>
          <div className="result-grid">
            <div className="panel chart-panel"><div className="panel-heading"><div><h3>Resume strengths</h3><p>Signals across key dimensions</p></div><span className="chart-label">LIVE ANALYSIS</span></div><div className="radar-wrap"><ResponsiveContainer width="100%" height={260}><RadarChart data={radar}><PolarGrid stroke="#E7ECF4"/><PolarAngleAxis dataKey="subject" tick={{fill:'#64748B',fontSize:12}}/><Radar dataKey="score" stroke="#1D4ED8" fill="#1D4ED8" fillOpacity={0.18} strokeWidth={2} isAnimationActive/><Tooltip/></RadarChart></ResponsiveContainer></div></div>
            <div className="panel breakdown-panel"><div className="panel-heading"><div><h3>Score breakdown</h3><p>How this estimate is calculated</p></div></div>{Object.entries(result.breakdown).map(([k,v])=><div className="break-row" key={k}><div><span>{k}</span><b>{v}%</b></div><div className="bar-track"><i style={{width:`${v}%`}}/></div></div>)}<div className="break-foot"><CircleHelp size={14}/>{result.disclaimer}</div></div>
          </div>
          <div className="result-grid lower">
            <div className="panel"><div className="panel-heading"><div><h3>Skill gap overview</h3><p>Based on the job description provided</p></div></div>{!job.trim()?<div className="empty-state"><Target size={23}/><b>Add a target job to see your skill gaps</b><span>Run another analysis with a job description.</span></div>:<><div className="skill-summary"><div><b className="green">{result.skills.matched.length}</b><span>Matched</span></div><div><b className="red">{result.skills.missing.length}</b><span>Missing</span></div><div><b>{result.skills.job_required.length}</b><span>Detected</span></div></div><div className="skill-list">{result.skills.matched.map(s=><span className="skill-chip matched" key={s}><Check size={13}/>{s}</span>)}{result.skills.missing.map(s=><span className="skill-chip missing" key={s}><Plus size={13}/>{s}</span>)}</div></>}</div>
            <div className="panel"><div className="panel-heading"><div><h3>Recommended next steps</h3><p>Practical improvements to consider</p></div><Sparkles size={18} className="yellow-icon"/></div><div className="recommendations">{result.recommendations.map((r,i)=><div className="recommendation" key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{r}</p><button title="Copy recommendation" onClick={()=>copy(r)}><ClipboardCheck size={15}/></button></div>)}</div></div>
          </div>
          <div className="panel extracted-panel"><button className="preview-toggle" onClick={()=>setShowPreview(!showPreview)}><span><FileText size={17}/> Extracted resume text preview</span><ChevronDown className={showPreview?'rotate':''} size={17}/></button>{showPreview&&<pre>{result.extracted_text_preview}</pre>}</div>
        </section>}
        <footer><div className="footer-brand"><div className="brand-mark small"><Zap size={14} fill="currentColor"/></div> ResuMetric</div><span>Built to make your next move clearer.</span><span>© 2026 ResuMetric · Portfolio edition</span></footer>
      </div>
    </main>
    {toast&&<div className="toast"><Check size={17}/>{toast}</div>}
    <div className="help-fab" title="Help" onClick={()=>setToast('Upload a PDF or DOCX, optionally paste a job description, then run analysis.')}><CircleHelp size={20}/></div>
  </div>
}
export default App;
