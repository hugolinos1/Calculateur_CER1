/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export const Section = ({ title, icon, children, className = "" }: { title: string; icon: string; children: React.ReactNode; className?: string }) => (
  <div className={`mb-6 pb-5 border-b border-gray-100 last:border-b-0 last:mb-0 last:pb-0 ${className}`}>
    <h2 className="text-[#0178d4] text-lg mb-4 pb-2 border-b-2 border-[#0178d4] font-bold flex items-center gap-2">
      <span className="opacity-70">{icon}</span> {title}
    </h2>
    {children}
  </div>
);

export const Field = ({ label, required, children, hint, error, className = "" }: { label: string; required?: boolean; children: React.ReactNode; hint?: string; error?: boolean; className?: string }) => (
  <div className={`flex-1 min-w-0 ${error ? 'field-error' : ''} ${className}`}>
    <label className={`block mb-1 font-semibold text-gray-600 text-[13px] tracking-wide ${required ? "after:content-['_*'] after:text-red-500" : ""}`}>
      {label}
    </label>
    {children}
    {hint && <p className="text-[11px] text-gray-400 mt-1">{hint}</p>}
  </div>
);

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input 
    {...props} 
    className="w-full px-3 py-2 border-[1.5px] border-gray-200 rounded-md text-[13px] transition-all focus:outline-none focus:border-[#0178d4] focus:ring-3 focus:ring-[#0178d420] disabled:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-70"
  />
);

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select 
    {...props} 
    className="w-full px-3 py-2 border-[1.5px] border-gray-200 rounded-md text-[13px] transition-all focus:outline-none focus:border-[#0178d4] focus:ring-3 focus:ring-[#0178d420] bg-white"
  />
);

export const TextArea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea 
    {...props} 
    className="w-full px-3 py-2 border-[1.5px] border-gray-200 rounded-md text-[13px] transition-all focus:outline-none focus:border-[#0178d4] focus:ring-3 focus:ring-[#0178d420] min-h-[64px] resize-vertical"
  />
);

export const Checkbox = ({ label, checked, onChange, className = "" }: { label?: string; checked: boolean; onChange: (checked: boolean) => void; className?: string }) => (
  <label className={`inline-flex items-center gap-2 cursor-pointer group ${className}`}>
    <div className="relative flex items-center">
      <input 
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className="w-5 h-5 border-[1.5px] border-gray-300 rounded transition-all peer-checked:bg-[#0178d4] peer-checked:border-[#0178d4] group-hover:border-[#0178d4]" />
      <svg 
        className="absolute w-3.5 h-3.5 text-white left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth="4"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    {label && <span className="text-[13px] text-gray-700 font-medium select-none">{label}</span>}
  </label>
);
