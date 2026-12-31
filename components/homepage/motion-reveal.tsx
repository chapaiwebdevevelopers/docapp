"use client"

import { motion, useReducedMotion } from "framer-motion"
import type { ReactNode } from "react"

interface MotionRevealProps {
  children: ReactNode
  className?: string
  delay?: number
}

export function MotionReveal({
  children,
  className,
  delay = 0,
}: MotionRevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 0.55, delay, ease: [0.22, 0.7, 0.2, 1] }
      }
    >
      {children}
    </motion.div>
  )
}

interface HealthPulseProps {
  children: ReactNode
  className?: string
}

export function HealthPulse({ children, className }: HealthPulseProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.span
      className={className}
      animate={reduceMotion ? { scale: 1 } : { scale: [1, 1.13, 1] }}
      transition={
        reduceMotion
          ? { duration: 0 }
          : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
      }
    >
      {children}
    </motion.span>
  )
}
