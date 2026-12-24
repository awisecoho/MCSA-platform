'use client'

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="px-4 py-2 rounded-lg bg-[#063456] text-white text-sm font-medium hover:bg-[#0a4773]">
      Print or save as PDF
    </button>
  )
}
