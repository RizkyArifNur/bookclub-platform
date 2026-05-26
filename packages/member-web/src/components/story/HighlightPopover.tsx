'use client'
import { useState, useEffect } from 'react'

type SelectionInfo = { text: string; startOffset: number; endOffset: number; x: number; y: number }

type HighlightPopoverProps = {
  onHighlight: (info: SelectionInfo) => void
  onComment:   (info: SelectionInfo) => void
}

export function HighlightPopover({ onHighlight, onComment }: HighlightPopoverProps) {
  const [selection, setSelection] = useState<SelectionInfo | null>(null)

  useEffect(() => {
    function handleSelectionChange() {
      const sel = window.getSelection()
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        setSelection(null)
        return
      }
      const range = sel.getRangeAt(0)
      const text  = sel.toString().trim()
      if (!text || text.length < 3) { setSelection(null); return }

      const rect = range.getBoundingClientRect()
      const container = document.getElementById('story-content')
      if (!container) return

      const treeWalker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
      let offset = 0
      let startOffset = -1
      let endOffset   = -1

      while (treeWalker.nextNode()) {
        const node = treeWalker.currentNode as Text
        if (node === range.startContainer) startOffset = offset + range.startOffset
        if (node === range.endContainer) { endOffset = offset + range.endOffset; break }
        offset += node.length
      }

      if (startOffset >= 0 && endOffset >= 0) {
        setSelection({ text, startOffset, endOffset, x: rect.left + rect.width / 2, y: rect.top - 60 })
      }
    }

    document.addEventListener('mouseup',         handleSelectionChange)
    document.addEventListener('touchend',        handleSelectionChange)
    document.addEventListener('selectionchange', handleSelectionChange)
    return () => {
      document.removeEventListener('mouseup',         handleSelectionChange)
      document.removeEventListener('touchend',        handleSelectionChange)
      document.removeEventListener('selectionchange', handleSelectionChange)
    }
  }, [])

  if (!selection) return null

  const actions = [
    { label: '❦ Sorot',    action: () => { onHighlight(selection); setSelection(null) } },
    { label: '✎ Komentar', action: () => { onComment(selection);   setSelection(null) } },
  ]

  return (
    <div style={{
      position:  'fixed',
      left:      selection.x - 100,
      top:       selection.y,
      zIndex:    100,
      background: '#1f1611',
      borderRadius: 4,
      display:   'flex',
      gap:       1,
      boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
    }}>
      {actions.map(a => (
        <button key={a.label} onMouseDown={e => e.preventDefault()} onClick={a.action} style={{
          padding:    '8px 14px',
          background: 'transparent',
          border:     'none',
          color:      '#f5e9d8',
          fontFamily: 'var(--font-meta)',
          fontSize:   11,
          letterSpacing: '0.06em',
          cursor:     'pointer',
          whiteSpace: 'nowrap',
        }}>
          {a.label}
        </button>
      ))}
    </div>
  )
}
