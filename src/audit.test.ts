import { describe, it, expect } from 'vitest'
import { audit, encodeShare, decodeShare } from './audit'

describe('audit engine', () => {
  it('flags idle seats beyond team size', () => {
    const r = audit({teamSize:5,useCase:'coding',tools:[{id:'cursor',plan:'Pro (legacy)',monthlySpend:200,seats:10}]})
    expect(r.monthlySaving).toBe(100)
  })
  it('honest spending-well verdict under $100 saving', () => {
    const r = audit({teamSize:3,useCase:'coding',tools:[{id:'copilot',plan:'Pro',monthlySpend:30,seats:3}]})
    expect(r.verdict).toBe('spending-well'); expect(r.summary).toContain('spending well')
  })
  it('credex verdict over $500 saving from API credits', () => {
    const r = audit({teamSize:20,useCase:'product',tools:[{id:'openai-api',plan:'Pay-as-you-go',monthlySpend:4000,seats:1}]})
    expect(r.monthlySaving).toBe(800); expect(r.verdict).toBe('credex'); expect(r.annualSaving).toBe(9600)
  })
  it('duplicate coding assistants consolidated', () => {
    const r = audit({teamSize:10,useCase:'coding',tools:[{id:'copilot',plan:'Business',monthlySpend:190,seats:10},{id:'cursor',plan:'Teams Standard',monthlySpend:400,seats:10}]})
    expect(r.recommendations.find(x=>x.toolId==='cursor')!.saving).toBe(200)
  })
  it('premium tier downgrade for small team', () => {
    const r = audit({teamSize:2,useCase:'writing',tools:[{id:'claude',plan:'Max',monthlySpend:200,seats:2}]})
    expect(r.monthlySaving).toBeGreaterThan(0)
  })
  it('never saves more than 70% of a tool spend', () => {
    const r = audit({teamSize:1,useCase:'x',tools:[{id:'cursor',plan:'Ultra',monthlySpend:2000,seats:10}]})
    expect(r.recommendations[0].saving).toBeLessThanOrEqual(1400)
  })
  it('share encode/decode round-trips without email/PII', () => {
    const input={teamSize:4,useCase:'coding',tools:[{id:'claude' as const,plan:'Pro',monthlySpend:80,seats:4}]}
    const enc=encodeShare(input); expect(enc).not.toContain('@')
    expect(decodeShare(enc)?.teamSize).toBe(4); expect(decodeShare('garbage!!')).toBeNull()
  })
})
