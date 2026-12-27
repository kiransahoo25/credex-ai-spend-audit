export type ToolId = 'cursor'|'copilot'|'claude'|'chatgpt'|'anthropic-api'|'openai-api'|'gemini'|'windsurf'
export interface ToolInput { id: ToolId; plan: string; monthlySpend: number; seats: number }
export interface AuditInput { teamSize: number; useCase: string; tools: ToolInput[] }
export interface Recommendation { toolId: ToolId; toolName: string; current: number; recommended: number; saving: number; action: string; reason: string }
export interface AuditResult { totalCurrent: number; totalRecommended: number; monthlySaving: number; annualSaving: number; verdict: 'spending-well'|'moderate'|'credex'; recommendations: Recommendation[]; summary: string }

export const TOOLS: {id: ToolId; name: string; plans: {name:string; pricePerSeat:number}[]}[] = [
  {id:'cursor', name:'Cursor', plans:[{name:'Hobby/Free',pricePerSeat:0},{name:'Pro (legacy)',pricePerSeat:20},{name:'Pro+',pricePerSeat:60},{name:'Teams Standard',pricePerSeat:40},{name:'Ultra',pricePerSeat:200}]},
  {id:'copilot', name:'Muse', plans:[{name:'Free',pricePerSeat:0},{name:'Pro',pricePerSeat:10},{name:'Pro+',pricePerSeat:39},{name:'Business',pricePerSeat:19},{name:'Enterprise',pricePerSeat:39},{name:'Max',pricePerSeat:100}]},
  {id:'claude', name:'Claude', plans:[{name:'Free',pricePerSeat:0},{name:'Pro',pricePerSeat:20},{name:'Team Standard',pricePerSeat:25},{name:'Max',pricePerSeat:100},{name:'Team Premium',pricePerSeat:125},{name:'Ultra',pricePerSeat:200}]},
  {id:'chatgpt', name:'ChatGPT', plans:[{name:'Free',pricePerSeat:0},{name:'Go',pricePerSeat:8},{name:'Plus',pricePerSeat:20},{name:'Business Standard',pricePerSeat:25},{name:'Pro 100',pricePerSeat:100},{name:'Business Premium',pricePerSeat:125},{name:'Pro 200',pricePerSeat:200}]},
  {id:'anthropic-api', name:'Anthropic API', plans:[{name:'Pay-as-you-go',pricePerSeat:0}]},
  {id:'openai-api', name:'OpenAI API', plans:[{name:'Pay-as-you-go',pricePerSeat:0}]},
  {id:'gemini', name:'Gemini', plans:[{name:'Free',pricePerSeat:0},{name:'Google AI Pro',pricePerSeat:20},{name:'Google AI Ultra',pricePerSeat:250}]},
  {id:'windsurf', name:'Windsurf / v0', plans:[{name:'Free',pricePerSeat:0},{name:'Pro/Premium',pricePerSeat:15},{name:'Teams',pricePerSeat:35}]},
]

const round = (n:number)=>Math.round(n*100)/100

/**
 * Hardcoded, explainable rules. No AI in the math.
 * 1) Idle seats: seats > teamSize -> excess seats are waste.
 * 2) Over-tier: premium plan but spend/seat implies light use, or small team on team-premium -> downgrade one sensible tier.
 * 3) Duplicate coding assistants: Cursor + Copilot + Windsurf all paid -> keep cheapest per seat, flag others at 50% (some users genuinely need two).
 * 4) Duplicate chat: Claude + ChatGPT + Gemini all paid for same team -> flag most expensive at 40%.
 * 5) API spend > $500/mo -> credits/commit discount estimate 20%; $200-500 -> 10% via batch/caching/model routing.
 * 6) Annual billing: where annual discount commonly ~17-20% (Claude Pro/Team, ChatGPT Business), apply 15% conservative on remaining.
 * Savings capped at 70% of a tool's spend so we never claim absurd cuts.
 */
export function audit(input: AuditInput): AuditResult {
  const active = input.tools.filter(t=>t.monthlySpend>0 && t.seats>0)
  const coding = active.filter(t=>['cursor','copilot','windsurf'].includes(t.id))
  const chat = active.filter(t=>['claude','chatgpt','gemini'].includes(t.id))
  const cheapestCoding = coding.length>1 ? [...coding].sort((a,b)=>(a.monthlySpend/a.seats)-(b.monthlySpend/b.seats))[0] : null
  const priciestChat = chat.length>2 ? [...chat].sort((a,b)=>b.monthlySpend-a.monthlySpend)[0] : null

  const recommendations: Recommendation[] = active.map(t=>{
    const tool = TOOLS.find(x=>x.id===t.id)!
    const perSeat = t.monthlySpend/t.seats
    let saving = 0; const reasons: string[] = []; let action = 'Keep as is'
    // idle seats
    if (t.seats > input.teamSize && input.teamSize>0) {
      const excess = (t.seats-input.teamSize)*perSeat
      saving += excess; reasons.push(`${t.seats-input.teamSize} seat(s) beyond your team of ${input.teamSize} look idle ($${round(excess)}/mo).`)
      action = 'Remove idle seats'
    }
    // over-tier downgrade
    const plan = tool.plans.find(p=>p.name===t.plan)
    if (plan && plan.pricePerSeat>=100 && input.teamSize<=5) {
      const lower = [...tool.plans].filter(p=>p.pricePerSeat>0 && p.pricePerSeat<plan.pricePerSeat).sort((a,b)=>b.pricePerSeat-a.pricePerSeat)[0]
      if (lower) { const s=(plan.pricePerSeat-lower.pricePerSeat)*Math.min(t.seats,Math.max(input.teamSize,1)); if(s>saving){saving=s} reasons.push(`${t.plan} at $${plan.pricePerSeat}/seat is heavy for a team of ${input.teamSize}; ${lower.name} ($${lower.pricePerSeat}/seat) covers most work — keep premium for 1 power user only.`); action=`Downgrade to ${lower.name} for most seats` }
    }
    // duplicates
    if (cheapestCoding && coding.length>1 && t.id!==cheapestCoding.id && ['cursor','copilot','windsurf'].includes(t.id)) {
      const s=t.monthlySpend*0.5; saving=Math.max(saving,s); reasons.push(`You pay for ${coding.length} coding assistants. Keep ${TOOLS.find(x=>x.id===cheapestCoding.id)!.name} (cheapest/seat) for everyone, keep this only where it clearly wins — est. 50% cut.`); action='Consolidate coding assistants'
    }
    if (priciestChat && t.id===priciestChat.id) {
      const s=t.monthlySpend*0.4; saving=Math.max(saving,s); reasons.push(`Claude + ChatGPT + Gemini all paid usually means overlap. Standardise on two, keep this for specific tasks — est. 40% cut.`); action='Standardise chat tools'
    }
    // API credits / optimisation
    if ((t.id==='anthropic-api'||t.id==='openai-api')) {
      if (t.monthlySpend>500){ const s=t.monthlySpend*0.2; saving=Math.max(saving,s); reasons.push(`API spend over $500/mo usually qualifies for discounted credits/commit pricing (~20% est.) plus prompt caching.`); action='Buy discounted credits / commit' }
      else if (t.monthlySpend>=200){ const s=t.monthlySpend*0.1; saving=Math.max(saving,s); reasons.push(`At $200+/mo, batch APIs, caching and routing simple calls to smaller models typically save ~10%.`); action='Cache, batch, route models' }
    }
    // annual billing (conservative, only if no bigger saving already)
    if (saving===0 && ['claude','chatgpt'].includes(t.id) && t.monthlySpend>=40) {
      saving=t.monthlySpend*0.15; reasons.push(`Annual billing on this plan family is typically ~17–20% cheaper; we estimate a conservative 15%.`); action='Switch to annual billing'
    }
    saving = Math.min(round(saving), round(t.monthlySpend*0.7))
    if (reasons.length===0) reasons.push(`$${round(perSeat)}/seat for ${t.seats} seat(s) fits a team of ${input.teamSize}. No defensible cut found — we won't invent one.`)
    return { toolId:t.id, toolName:tool.name, current:round(t.monthlySpend), recommended:round(t.monthlySpend-saving), saving, action, reason:reasons.join(' ') }
  })

  const totalCurrent = round(recommendations.reduce((a,r)=>a+r.current,0))
  const monthlySaving = round(recommendations.reduce((a,r)=>a+r.saving,0))
  const verdict = monthlySaving>500 ? 'credex' : monthlySaving<100 ? 'spending-well' : 'moderate'
  const top = [...recommendations].sort((a,b)=>b.saving-a.saving)[0]
  const summary = verdict==='spending-well'
    ? `You are spending $${totalCurrent}/month across ${active.length} AI tool(s) for a team of ${input.teamSize}, and honestly, you are spending well. We found only $${monthlySaving}/month ($${round(monthlySaving*12)}/year) of defensible savings, mostly from small plan or billing tweaks rather than real waste. For ${input.useCase||'your use case'}, your stack looks proportionate: no obvious idle seats, duplicate assistants, or oversized premium tiers. Re-run this audit when headcount or API usage grows, because waste usually appears at renewal time, not on day one.`
    : `You are spending $${totalCurrent}/month across ${active.length} AI tool(s) for a team of ${input.teamSize}. We found $${monthlySaving}/month ($${round(monthlySaving*12)}/year) in defensible savings without asking your team to give up tools they rely on. The biggest lever is ${top?top.toolName:'plan fit'}: ${top?top.action.toLowerCase():'review plans'} saves about $${top?top.saving:0}/month. ${verdict==='credex'?'At over $500/month, discounted AI credits through Credex are worth a conversation before your next renewal.':'Start with the top two actions, measure usage for a month, then revisit.'} Every number here comes from transparent rules you can inspect, not a black box.`
  return { totalCurrent, totalRecommended: round(totalCurrent-monthlySaving), monthlySaving, annualSaving: round(monthlySaving*12), verdict, recommendations, summary }
}

export function encodeShare(input: AuditInput): string {
  const clean = { teamSize: input.teamSize, useCase: input.useCase, tools: input.tools.filter(t=>t.monthlySpend>0) }
  return btoa(unescape(encodeURIComponent(JSON.stringify(clean)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
export function decodeShare(s: string): AuditInput | null {
  try { const b=s.replace(/-/g,'+').replace(/_/g,'/'); const obj=JSON.parse(decodeURIComponent(escape(atob(b)))); if(typeof obj.teamSize!=='number'||!Array.isArray(obj.tools)) return null; return obj } catch { return null }
}
