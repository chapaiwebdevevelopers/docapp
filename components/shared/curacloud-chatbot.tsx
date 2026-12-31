"use client"

import * as React from "react"
import Link from "next/link"
import { MessageCircle, Send, Sparkles, X } from "lucide-react"

import { useSession } from "@/lib/auth-client"
import { server } from "@/lib/api/defaultserver"

type ChatMessage = {
  id: number
  role: "user" | "assistant" | "error"
  content: string
}

export default function CuraCloudChatbot() {
  const { data: session, isPending: sessionPending } = useSession()
  const [isOpen, setIsOpen] = React.useState(false)
  const [message, setMessage] = React.useState("")
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [isTyping, setIsTyping] = React.useState(false)
  const messageEndRef = React.useRef<HTMLDivElement>(null)
  const nextMessageId = React.useRef(0)
  const token = session?.session?.token

  React.useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  function playPopupSound() {
    if (typeof window === "undefined" || !window.AudioContext) return

    const audio = new window.AudioContext()
    const oscillator = audio.createOscillator()
    const volume = audio.createGain()

    oscillator.type = "sine"
    oscillator.frequency.setValueAtTime(740, audio.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(
      520,
      audio.currentTime + 0.12
    )
    volume.gain.setValueAtTime(0.0001, audio.currentTime)
    volume.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.14)
    oscillator.connect(volume)
    volume.connect(audio.destination)
    oscillator.start()
    oscillator.stop(audio.currentTime + 0.14)
    oscillator.onended = () => {
      void audio.close()
    }
  }

  function toggleChat() {
    if (!isOpen) playPopupSound()
    setIsOpen((open) => !open)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submittedMessage = message.trim()

    if (!submittedMessage || isTyping) return

    if (!token) {
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId.current++,
          role: "error",
          content: sessionPending
            ? "Your session is still loading. Please try again in a moment."
            : "Please sign in to use the chatbot.",
        },
      ])
      return
    }

    const history = messages
      .filter(
        (chatMessage) =>
          chatMessage.role === "user" || chatMessage.role === "assistant"
      )
      .map(({ role, content }) => ({
        role: role === "assistant" ? "model" : "user",
        text: content,
      }))

    setMessages((current) => [
      ...current,
      {
        id: nextMessageId.current++,
        role: "user",
        content: submittedMessage,
      },
    ])
    setMessage("")
    setIsTyping(true)

    try {
      const response = await fetch(`${server}/chatbot`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: submittedMessage, history }),
      })

      const data: unknown = await response.json()
      if (!response.ok) {
        const backendError =
          data !== null &&
          typeof data === "object" &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : `Chatbot request failed (HTTP ${response.status}).`
        throw new Error(backendError)
      }

      const reply =
        data !== null && typeof data === "object" && "reply" in data
          ? data.reply
          : undefined
      if (typeof reply !== "string" || !reply.trim()) {
        throw new Error("The chatbot returned an invalid response.")
      }

      setMessages((current) => [
        ...current,
        {
          id: nextMessageId.current++,
          role: "assistant",
          content: reply,
        },
      ])
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to reach the chatbot. Please try again."

      setMessages((current) => [
        ...current,
        {
          id: nextMessageId.current++,
          role: "error",
          content: errorMessage,
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {isOpen ? (
        <section
          role="dialog"
          aria-label="CuraCloud assistant chat"
          className="flex h-[min(34rem,calc(100dvh-7rem))] max-h-[calc(100dvh-6rem)] w-[min(calc(100vw-2rem),23rem)] flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl shadow-slate-950/20"
        >
          <header className="flex items-center justify-between bg-brand-gradient px-4 py-3.5 text-on-primary">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-white/15">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold">CuraCloud Assistant</h2>
                <p className="text-xs text-white/80">
                  {sessionPending
                    ? "Checking your session..."
                    : token
                      ? "Here to help"
                      : "Sign in to start chatting"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleChat}
              aria-label="Close chat"
              className="flex size-9 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-page/60 p-4"
          >
            {messages.length === 0 ? (
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <p className="max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-heading shadow-sm">
                  Hi! I&apos;m CuraCloud Assistant.{" "}
                  {sessionPending ? (
                    "Checking your session..."
                  ) : token ? (
                    "How can I help you today?"
                  ) : (
                    <>
                      Please{" "}
                      <Link
                        href="/signin"
                        className="font-semibold text-brand underline underline-offset-2"
                      >
                        sign in
                      </Link>{" "}
                      to your account to start chatting.
                    </>
                  )}
                </p>
              </div>
            ) : (
              messages.map((chatMessage) => {
                const isUser = chatMessage.role === "user"
                const isError = chatMessage.role === "error"

                return (
                  <div
                    key={chatMessage.id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <p
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? "rounded-br-sm bg-brand-gradient text-on-primary shadow-sm"
                          : isError
                            ? "rounded-tl-sm border border-danger-border bg-danger-soft text-danger"
                            : "rounded-tl-sm border border-border bg-surface text-heading shadow-sm"
                      }`}
                      role={isError ? "alert" : undefined}
                    >
                      {chatMessage.content}
                    </p>
                  </div>
                )
              })
            )}

            {isTyping ? (
              <div
                role="status"
                className="flex items-center gap-2.5 text-caption"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <span className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-surface px-3.5 py-3 shadow-sm">
                  <span className="sr-only">Assistant is typing</span>
                  <span className="size-1.5 animate-bounce rounded-full bg-brand [animation-delay:-0.3s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-brand [animation-delay:-0.15s]" />
                  <span className="size-1.5 animate-bounce rounded-full bg-brand" />
                </span>
              </div>
            ) : null}
            <div ref={messageEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border bg-surface p-3"
          >
            <label className="sr-only" htmlFor="curacloud-chat-message">
              Message the assistant
            </label>
            <input
              id="curacloud-chat-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Type a message..."
              autoComplete="off"
              disabled={isTyping}
              className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-page/70 px-3.5 text-sm text-heading transition outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:opacity-60"
            />
            <button
              type="submit"
              aria-label="Send message"
              disabled={!message.trim() || isTyping}
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-on-primary shadow-primary transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        onClick={toggleChat}
        aria-label={isOpen ? "Close assistant chat" : "Open assistant chat"}
        aria-expanded={isOpen}
        className="relative flex size-14 items-center justify-center rounded-full bg-brand-gradient text-on-primary shadow-primary transition hover:scale-105 hover:brightness-105 focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none"
      >
        {isOpen ? (
          <X className="size-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="size-6" aria-hidden="true" />
        )}
        {!isOpen ? (
          <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-surface bg-success" />
        ) : null}
      </button>
    </div>
  )
}
