import { useEffect, useMemo, useState } from 'react'
import { TOOLS, audit, encodeShare, decodeShare, type AuditInput, type ToolInput } from './audit'

const KEY='credex-audit-v1', LEADS='credex-audit-leads'
const blank=():ToolInput[]=>TOOLS.map(t=>({id:t.id,plan:t.plans[1]?.name||t.plans[0].name,monthlySpend:0,seats:0}))
const money=(n:number)=>'$'+n.toLocaleString(undefined,{maximumFractionDigits:0})

export default function App(){
  const [teamSize,setTeamSize]=useState(10)
  const [useCase,setUseCase]=useState('Software development')
  const [tools,setTools]=useState<ToolInput[]>(blank)
  const [show,setShow]=useState(false)
  const [email,setEmail]=useState(''); const [leadMsg,setLeadMsg]=useState('')
  const [copied,setCopied]=useState(false)

  useEffect(()=>{
    const shared=new URLSearchParams(location.search).get('a')
    if(shared){ const d=decodeShare(shared); if(d){ setTeamSize(d.teamSize); setUseCase(d.useCase); setTools(blank().map(b=>d.tools.find(t=>t.id===b.id)||b)); setShow(true); return } }
    try{ const saved=localStorage.getItem(KEY); if(saved){ const d=JSON.parse(saved); setTeamSize(d.teamSize); setUseCase(d.useCase); setTools(d.tools) } }catch{}
  },[])
  useEffect(()=>{ try{localStorage.setItem(KEY,JSON.stringify({teamSize,useCase,tools}))}catch{} },[teamSize,useCase,tools])

  const input:AuditInput={teamSize,useCase,tools}
  const result=useMemo(()=>audit(input),[teamSize,useCase,tools])
  const shareUrl=location.origin+location.pathname+'?a='+encodeShare(input)
  const setTool=(i:number,p:Partial<ToolInput>)=>setTools(ts=>ts.map((t,j)=>j===i?{...t,...p}:t))
  const preset=()=>{ setTeamSize(12); setTools(blank().map(t=>{
    const m:Record<string,Partial<ToolInput>>={cursor:{plan:'Teams Standard',monthlySpend:640,seats:16},copilot:{plan:'Business',monthlySpend:228,seats:12},claude:{plan:'Team Standard',monthlySpend:300,seats:12},chatgpt:{plan:'Business Standard',monthlySpend:300,seats:12},'openai-api':{monthlySpend:1800,seats:1}}
    return {...t,...(m[t.id]||{})}})); setShow(true) }

  const saveLead=()=>{
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ setLeadMsg('Please enter a valid email.'); return }
    try{ const leads=JSON.parse(localStorage.getItem(LEADS)||'[]'); leads.push({email,monthlySaving:result.monthlySaving,at:new Date().toISOString()}); localStorage.setItem(LEADS,JSON.stringify(leads)) }catch{}
    setLeadMsg('Saved. In production this posts to a backend (see ARCHITECTURE.md) and emails your report — this demo stores it locally only, no email is sent.')
  }

  return <div className="min-h-screen bg-[#0b1220] text-slate-100">
    <header className="max-w-6xl mx-auto px-4 py-6 flex justify-between items-center"><div className="font-bold text-xl">Credex <span className="text-emerald-400">AI Spend Audit</span></div><button onClick={preset} className="bg-white/10 px-4 py-2 rounded-full text-sm">Try sample data</button></header>
    <main className="max-w-6xl mx-auto px-4 pb-20">
      <section className="py-10 text-center">
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">Your AI stack is leaking money.<br/><span className="text-emerald-400">Find out how much, free.</span></h1>
        <p className="mt-4 text-slate-300 max-w-2xl mx-auto">Enter what you pay for Cursor, Copilot, Claude, ChatGPT, APIs and more. Get a per-tool audit with defensible savings — no login, no email before value.</p>
      </section>

      <section className="bg-white text-slate-900 rounded-3xl p-5 md:p-8 shadow-xl" aria-label="Spend input">
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <label className="block">Team size<input type="number" min={1} value={teamSize} onChange={e=>setTeamSize(Math.max(1,+e.target.value||1))} className="mt-1 w-full border rounded-xl p-3"/></label>
          <label className="block">Primary use case<select value={useCase} onChange={e=>setUseCase(e.target.value)} className="mt-1 w-full border rounded-xl p-3">{['Software development','Product / writing','Customer support','Data / research','Mixed'].map(u=><option key={u}>{u}</option>)}</select></label>
        </div>
        <div className="space-y-3">
          {TOOLS.map((tool,i)=><div key={tool.id} className="grid md:grid-cols-4 gap-3 items-end border rounded-2xl p-4">
            <div className="font-semibold">{tool.name}</div>
            <label className="text-sm">Plan<select aria-label={tool.name+' plan'} value={tools[i].plan} onChange={e=>setTool(i,{plan:e.target.value})} className="mt-1 w-full border rounded-lg p-2">{tool.plans.map(p=><option key={p.name}>{p.name}</option>)}</select></label>
            <label className="text-sm">Monthly spend ($)<input type="number" min={0} value={tools[i].monthlySpend||''} placeholder="0" onChange={e=>setTool(i,{monthlySpend:Math.max(0,+e.target.value||0)})} className="mt-1 w-full border rounded-lg p-2"/></label>
            <label className="text-sm">Seats<input type="number" min={0} value={tools[i].seats||''} placeholder="0" onChange={e=>setTool(i,{seats:Math.max(0,+e.target.value||0)})} className="mt-1 w-full border rounded-lg p-2"/></label>
          </div>)}
        </div>
        <button onClick={()=>setShow(true)} className="mt-6 w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl text-lg">Run my free audit →</button>
        <p className="text-xs text-slate-500 mt-2 text-center">Your inputs persist in your browser only. Share links contain tool/spend data, never your email.</p>
      </section>

      {show && <section className="mt-10" aria-label="Results">
        <div className="bg-emerald-500 text-slate-950 rounded-3xl p-8 text-center">
          <div className="text-sm font-bold uppercase tracking-wide">{result.verdict==='spending-well'?'Verdict: you are spending well':'Potential savings'}</div>
          <div className="text-5xl md:text-7xl font-extrabold my-2">{money(result.monthlySaving)}<span className="text-2xl">/month</span></div>
          <div className="font-semibold">{money(result.annualSaving)}/year · current {money(result.totalCurrent)}/mo → recommended {money(result.totalRecommended)}/mo</div>
        </div>
        <p className="bg-white/10 rounded-3xl p-6 mt-6 leading-relaxed">{result.summary}</p>
        <div className="grid md:grid-cols-2 gap-4 mt-6">
          {result.recommendations.map(r=><article key={r.toolId} className="bg-white text-slate-900 rounded-3xl p-6">
            <div className="flex justify-between"><h3 className="font-bold text-lg">{r.toolName}</h3><span className="font-bold text-emerald-700">Save {money(r.saving)}/mo</span></div>
            <div className="text-sm text-slate-500">{money(r.current)} → {money(r.recommended)}/month</div>
            <div className="font-semibold mt-3">{r.action}</div><p className="text-sm mt-1 text-slate-700">{r.reason}</p>
          </article>)}
        </div>
        {result.recommendations.length===0 && <p className="mt-6 text-center">Add at least one tool with spend and seats, or tap “Try sample data”.</p>}
        {result.verdict==='credex' && <div className="mt-8 bg-amber-400 text-slate-950 rounded-3xl p-8 text-center"><h3 className="text-2xl font-extrabold">Saving over $500/month?</h3><p className="mt-2">Credex sells discounted AI infrastructure credits. Talk to Credex before your next renewal to lock in the API/credit part of this saving.</p><a href="https://credex.rocks" target="_blank" rel="noreferrer" className="inline-block mt-4 bg-slate-950 text-white px-6 py-3 rounded-full font-bold">Talk to Credex →</a></div>}

        <div className="grid md:grid-cols-2 gap-4 mt-8">
          <div className="bg-white/10 rounded-3xl p-6"><h3 className="font-bold">Share this audit</h3><p className="text-sm text-slate-300 mt-1">Unique link, PII stripped.</p><div className="flex gap-2 mt-3"><input readOnly value={shareUrl} className="flex-1 min-w-0 bg-slate-900 rounded-lg p-2 text-sm"/><button onClick={()=>{navigator.clipboard?.writeText(shareUrl);setCopied(true)}} className="bg-emerald-500 text-slate-950 font-bold px-4 rounded-lg">{copied?'Copied':'Copy'}</button></div></div>
          <div className="bg-white/10 rounded-3xl p-6"><h3 className="font-bold">Email me this report</h3><p className="text-sm text-slate-300 mt-1">Only after seeing your results. No spam.</p><div className="flex gap-2 mt-3"><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com" className="flex-1 min-w-0 bg-slate-900 rounded-lg p-2"/><button onClick={saveLead} className="bg-emerald-500 text-slate-950 font-bold px-4 rounded-lg">Send</button></div>{leadMsg&&<p className="text-sm mt-2">{leadMsg}</p>}</div>
        </div>
      </section>}
      <footer className="text-center text-slate-400 text-sm mt-16">Transparent rules, sourced pricing (PRICING_SOURCES.md). Estimates, not quotes. Built for the Credex Web Dev assignment.</footer>
    </main>
  </div>
}
