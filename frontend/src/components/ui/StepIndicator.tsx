import React from 'react'

interface StepDotsProps {
  steps: Array<'done' | 'active' | 'pending'>
}

export function StepDots({ steps }: StepDotsProps) {
  return (
    <div className="flex items-center gap-1.5">
      {steps.map((s, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <div className={`
            w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium shrink-0
            ${s === 'done' ? 'bg-primary-500 text-white'
              : s === 'active' ? 'bg-primary-50 text-primary-600 border-2 border-primary-500'
              : 'bg-[#f1efe8] text-[#888780]'}
          `}>
            {s === 'done'
              ? <i className="ti ti-check" style={{ fontSize: '13px' }} aria-hidden="true" />
              : i + 1}
          </div>
          {i < steps.length - 1 && (
            <div className={`w-6 h-[0.5px] ${s === 'done' ? 'bg-primary-500' : 'bg-border'}`} />
          )}
        </div>
      ))}
    </div>
  )
}
