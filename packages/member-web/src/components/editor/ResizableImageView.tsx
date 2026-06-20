'use client'
import { useRef, useState } from 'react'
import { NodeViewWrapper, type NodeViewProps } from '@tiptap/react'

const MIN_WIDTH = 80

export function ResizableImageView({ node, updateAttributes, selected }: NodeViewProps) {
  const imgRef = useRef<HTMLImageElement>(null)
  const [resizing, setResizing] = useState(false)

  function onHandlePointerDown(e: React.PointerEvent) {
    e.preventDefault()
    e.stopPropagation()
    const img = imgRef.current
    if (!img) return

    const startX = e.clientX
    const startWidth = img.offsetWidth
    const maxWidth = img.parentElement?.offsetWidth ?? startWidth
    setResizing(true)

    function onMove(ev: PointerEvent) {
      const next = startWidth + (ev.clientX - startX)
      updateAttributes({ width: Math.round(Math.min(Math.max(next, MIN_WIDTH), maxWidth)) })
    }
    function onUp() {
      setResizing(false)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <NodeViewWrapper style={{ display: 'inline-block', position: 'relative', maxWidth: '100%' }}>
      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt ?? ''}
        title={node.attrs.title ?? ''}
        draggable={false}
        style={{
          display: 'block',
          width: node.attrs.width ? `${node.attrs.width}px` : 'auto',
          maxWidth: '100%',
          outline: selected ? '2px solid var(--ink)' : 'none',
          outlineOffset: 2,
        }}
      />
      {selected && (
        <span
          onPointerDown={onHandlePointerDown}
          style={{
            position: 'absolute',
            right: -7,
            bottom: -7,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: 'var(--ink)',
            border: '2px solid var(--paper)',
            cursor: 'nwse-resize',
            touchAction: 'none',
            opacity: resizing ? 1 : 0.85,
          }}
        />
      )}
    </NodeViewWrapper>
  )
}
