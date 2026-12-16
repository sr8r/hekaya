"use client"

import { useLayoutEffect, useRef } from "react"
import type React from "react"
import { useInView } from "motion/react"
import { annotate } from "rough-notation"
import { type RoughAnnotation } from "rough-notation/lib/model"

type AnnotationAction =
  | "highlight"
  | "underline"
  | "box"
  | "circle"
  | "strike-through"
  | "crossed-off"
  | "bracket"

interface HighlighterProps {
  children: React.ReactNode
  action?: AnnotationAction
  color?: string
  strokeWidth?: number
  animationDuration?: number
  iterations?: number
  padding?: number
  multiline?: boolean
  isView?: boolean
  /** ms to wait after coming into view before drawing (local addition, for staggering) */
  delay?: number
}

export function Highlighter({
  children,
  action = "highlight",
  color = "#ffd1dc",
  strokeWidth = 1.5,
  animationDuration = 600,
  iterations = 2,
  padding = 2,
  multiline = true,
  isView = false,
  delay = 0,
}: HighlighterProps) {
  const elementRef = useRef<HTMLSpanElement>(null)

  const isInView = useInView(elementRef, {
    once: true,
    margin: "-10%",
  })

  // If isView is false, always show. If isView is true, wait for inView
  const shouldShow = !isView || isInView

  useLayoutEffect(() => {
    const element = elementRef.current
    let annotation: RoughAnnotation | null = null
    let resizeObserver: ResizeObserver | null = null
    let timer: ReturnType<typeof setTimeout> | null = null

    const draw = () => {
      if (!element) return
      const annotationConfig = {
        type: action,
        color,
        strokeWidth,
        animationDuration,
        iterations,
        padding,
        multiline,
      }

      const currentAnnotation = annotate(element, annotationConfig)
      annotation = currentAnnotation
      currentAnnotation.show()

      // Local change: redraw only when the marked text itself moved or resized, and redraw
      // without animation. Otherwise any layout change elsewhere (e.g. an animating card growing
      // the page) erased the mark and replayed the drawing from the start.
      const rectsOf = () =>
        Array.from(element.getClientRects(), (r) => `${Math.round(r.left)},${Math.round(r.top + window.scrollY)},${Math.round(r.width)},${Math.round(r.height)}`).join("|")
      let lastRects = rectsOf()
      const redraw = () => {
        const now = rectsOf()
        if (now === lastRects) return
        lastRects = now
        currentAnnotation.animate = false
        currentAnnotation.hide()
        currentAnnotation.show()
      }
      resizeObserver = new ResizeObserver(redraw)

      resizeObserver.observe(element)
      resizeObserver.observe(document.body)
      // Local change: inline spans never trigger ResizeObserver, so also watch the block that
      // holds the text and redraw once web fonts finish loading (both move the line boxes).
      if (element.parentElement) resizeObserver.observe(element.parentElement)
      document.fonts?.ready.then(() => {
        if (annotation === currentAnnotation) redraw()
      })
    }

    if (shouldShow && element) {
      if (delay > 0) timer = setTimeout(draw, delay)
      else draw()
    }

    return () => {
      if (timer) clearTimeout(timer)
      annotation?.remove()
      if (resizeObserver) {
        resizeObserver.disconnect()
      }
    }
  }, [
    shouldShow,
    action,
    color,
    strokeWidth,
    animationDuration,
    iterations,
    padding,
    multiline,
    delay,
  ])

  return (
    // Local change: line-style annotations stay `inline` so long phrases can wrap across lines
    // (rough-notation draws one mark per line); shapes (box/circle/bracket) keep inline-block.
    <span
      ref={elementRef}
      className={`relative bg-transparent ${multiline && ["highlight", "underline", "strike-through", "crossed-off"].includes(action) ? "inline" : "inline-block"}`}
    >
      {children}
    </span>
  )
}
