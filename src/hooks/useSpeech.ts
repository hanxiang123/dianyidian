import { useCallback } from 'react'

export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const speak = useCallback((text: string, lang = 'zh-CN') => {
    if (!('speechSynthesis' in window)) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = lang
      utterance.rate = lang === 'en-US' ? 0.85 : 0.9
      utterance.pitch = 1.05
      const voices = window.speechSynthesis.getVoices()
      const match = voices.find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()))
      if (match) utterance.voice = match
      window.speechSynthesis.speak(utterance)
    } catch {
      // speech synthesis unavailable — ignore
    }
  }, [])

  const cancel = useCallback(() => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  return { supported, speak, cancel }
}
