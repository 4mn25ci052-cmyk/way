import { useEffect } from 'react'
import type { RefObject } from 'react'
import type { TabId } from '../types'

const tabs: TabId[] = ['home', 'search', 'routes', 'saved', 'profile']

export function useSwipeTabs(
  ref: RefObject<HTMLElement | null>,
  activeTab: TabId,
  onChange: (tab: TabId) => void,
) {
  useEffect(() => {
    const element = ref.current
    if (!element) return

    let startX = 0
    let startY = 0
    let tracking = false
    let blocked = false

    const isBlockedTarget = (target: EventTarget | null) => {
      const node = target instanceof HTMLElement ? target : null
      return Boolean(node?.closest('input, textarea, select, button, a, [contenteditable="true"], [data-ignore-swipe]'))
    }

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.changedTouches[0]
      if (!touch || isBlockedTarget(event.target)) {
        tracking = false
        blocked = true
        return
      }
      startX = touch.clientX
      startY = touch.clientY
      tracking = true
      blocked = false
    }

    const onTouchMove = (event: TouchEvent) => {
      if (!tracking || blocked) return
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) tracking = false
    }

    const onTouchEnd = (event: TouchEvent) => {
      if (!tracking || blocked) return
      tracking = false
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      if (Math.abs(dx) < 64 || Math.abs(dx) <= Math.abs(dy) * 1.25) return
      const index = tabs.indexOf(activeTab)
      const nextIndex = dx < 0 ? index + 1 : index - 1
      if (nextIndex >= 0 && nextIndex < tabs.length) onChange(tabs[nextIndex])
    }

    const onTouchCancel = () => { tracking = false }

    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchmove', onTouchMove, { passive: true })
    element.addEventListener('touchend', onTouchEnd, { passive: true })
    element.addEventListener('touchcancel', onTouchCancel, { passive: true })
    return () => {
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchmove', onTouchMove)
      element.removeEventListener('touchend', onTouchEnd)
      element.removeEventListener('touchcancel', onTouchCancel)
    }
  }, [activeTab, onChange, ref])
}
