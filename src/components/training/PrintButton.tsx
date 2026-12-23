'use client'

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-[#07061f] text-white text-sm font-medium hover:bg-[#1e1b6e]">
      Print or save as PDF
    </button>
  )
}
