"use client"

import { useEffect, useRef, useState } from "react"

interface DoctorPortraitProps {
  src?: string
  name: string
  initials: string
}

export default function DoctorPortrait({
  src,
  name,
  initials,
}: DoctorPortraitProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const image = imageRef.current
    if (image?.complete && image.naturalWidth === 0) {
      setImageFailed(true)
    }
  }, [src])

  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-emerald-50 via-white to-teal-50 dark:from-brand-soft dark:to-surface">
      {src && !imageFailed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imageRef}
          src={src}
          alt={name}
          onError={() => setImageFailed(true)}
          className="size-full object-cover object-top"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex size-full items-center justify-center"
        >
          <span className="flex size-20 items-center justify-center rounded-full border border-emerald-200 bg-white font-heading text-2xl font-semibold text-brand shadow-sm dark:border-brand-border dark:bg-surface">
            {initials}
          </span>
        </div>
      )}
    </div>
  )
}
