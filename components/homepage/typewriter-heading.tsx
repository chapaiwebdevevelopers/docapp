"use client"

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion"
import { Fragment, useEffect, useState } from "react"

const fixedWords = [
  { text: "Find", highlight: false },
  { text: "the", highlight: false },
  { text: "right", highlight: false },
  { text: "care,", highlight: false },
  { text: "with", highlight: true },
]
const changingWords = ["confidence.", "comfort.", "clarity.", "compassion."]

const headingVariants: Variants = {
  hidden: {},
  visible: {
    transition: { delayChildren: 0.15, staggerChildren: 0.045 },
  },
}

const characterVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.01 } },
}

const headingText = `Find the right care, with ${changingWords[0]}`

export default function TypewriterHeading() {
  const reduceMotion = useReducedMotion()
  const [wordIndex, setWordIndex] = useState(0)
  const changingWord = changingWords[wordIndex]

  useEffect(() => {
    if (reduceMotion) return

    const interval = window.setInterval(() => {
      setWordIndex((current) => (current + 1) % changingWords.length)
    }, 4000)

    return () => window.clearInterval(interval)
  }, [reduceMotion])

  return (
    <motion.h1
      className="mt-7 max-w-2xl font-heading text-4xl leading-[1.12] font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl"
      variants={headingVariants}
      initial={reduceMotion ? false : "hidden"}
      animate={reduceMotion ? undefined : "visible"}
    >
      <span aria-hidden="true">
        {fixedWords.map(({ text, highlight }, wordIndex) => (
          <Fragment key={text}>
            <span
              className={highlight ? "inline-block text-brand" : "inline-block"}
            >
              {Array.from(text).map((character, characterIndex) => (
                <motion.span
                  key={characterIndex}
                  className="inline-block"
                  variants={characterVariants}
                >
                  {character}
                </motion.span>
              ))}
            </span>
            {wordIndex < fixedWords.length - 1 ? " " : null}
          </Fragment>
        ))}{" "}
        <AnimatePresence mode="wait">
          <motion.span
            key={changingWord}
            className="inline-block text-brand"
            variants={{
              hidden: { opacity: 1 },
              visible: {
                opacity: 1,
                transition: {
                  delayChildren: wordIndex === 0 ? 2 : 0,
                  staggerChildren: 0.045,
                },
              },
            }}
            initial={reduceMotion ? false : "hidden"}
            animate={reduceMotion ? undefined : "visible"}
            exit={
              reduceMotion
                ? undefined
                : { opacity: 0, transition: { duration: 0.12 } }
            }
          >
            {Array.from(changingWord).map((character, characterIndex) => (
              <motion.span
                key={characterIndex}
                className="inline-block"
                variants={characterVariants}
              >
                {character}
              </motion.span>
            ))}
          </motion.span>
        </AnimatePresence>
        {!reduceMotion ? (
          <motion.span
            aria-hidden="true"
            className="ml-1 inline-block h-[0.85em] w-0.5 translate-y-0.5 rounded-full bg-brand align-baseline"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{
              delay: 2,
              duration: 0.8,
              repeat: Infinity,
              repeatDelay: 0.15,
              ease: "easeInOut",
            }}
          />
        ) : null}
      </span>
      <span className="sr-only">{headingText}</span>
    </motion.h1>
  )
}
