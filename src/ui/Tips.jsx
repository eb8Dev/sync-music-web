import { useEffect, useRef } from 'react'

/**
 * Says what a button does, for anything with data-tip, under a mouse or keyboard focus. One bubble
 * for the whole page. As a popover it also shows above open panels.
 */
export default function Tips() {
  const ref = useRef(null)
  useEffect(() => {
    const tip = ref.current
    if (!tip.showPopover) return
    let timer = 0
    let on = null
    const hide = () => {
      clearTimeout(timer)
      on = null
      if (tip.matches(':popover-open')) tip.hidePopover()
    }
    const show = (el, wait) => {
      if (el === on) return
      hide()
      if (!el) return
      on = el
      timer = setTimeout(() => {
        if (!el.isConnected || !el.dataset.tip) return
        tip.textContent = el.dataset.tip
        tip.showPopover()
        const a = el.getBoundingClientRect()
        const b = tip.getBoundingClientRect()
        let x = a.left + a.width / 2 - b.width / 2
        let y = a.top - b.height - 8
        if (el.closest('.bar')) {
          // Beside these, because right below them is the video, and nothing may cover that.
          x = a.left > window.innerWidth / 3 ? a.left - b.width - 8 : a.right + 8
          y = a.top + a.height / 2 - b.height / 2
        } else if (y < 8) y = a.bottom + 8
        tip.style.left = `${Math.max(8, Math.min(window.innerWidth - b.width - 8, x))}px`
        tip.style.top = `${y}px`
      }, wait)
    }
    const over = (e) => e.pointerType === 'mouse' && show(e.target.closest?.('[data-tip]'), 350)
    const focus = (e) => show(e.target.matches(':focus-visible') ? e.target.closest('[data-tip]') : null, 0)
    const events = { pointerover: over, focusin: focus, focusout: hide, pointerdown: hide, keydown: (e) => e.key === 'Escape' && hide() }
    for (const [name, f] of Object.entries(events)) document.addEventListener(name, f)
    document.addEventListener('scroll', hide, true)
    return () => {
      hide()
      for (const [name, f] of Object.entries(events)) document.removeEventListener(name, f)
      document.removeEventListener('scroll', hide, true)
    }
  }, [])
  // Screen readers already get each button's own label.
  return <div ref={ref} popover="manual" className="tip" aria-hidden="true" />
}
