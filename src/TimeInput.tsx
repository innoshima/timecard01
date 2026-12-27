import { useEffect, useRef, useState } from 'react'

// 「1830」「１８３０」「18:30」「１８：３０」「18時30分」「18」などを HH:MM に変換する。
// 時刻として解釈できない場合は null を返す。
export const parseTime = (input: string): string | null => {
  const text = input.normalize('NFKC').replace(/\s/g, '')
  const match =
    text.match(/^(\d{1,2})[:時](\d{1,2})分?$/) ??
    text.match(/^(\d{1,2})時?$/) ??
    text.match(/^(\d{1,2})(\d{2})$/)
  if (!match) return null

  const hour = Number(match[1])
  const minute = Number(match[2] ?? 0)
  if (hour > 23 || minute > 59) return null

  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

interface TimeInputProps {
  id: string
  value: string
  onChange: (value: string) => void
  className?: string
}

// type="time" は日本語入力(IME)がオンだと数字を受け付けないことがあるため、
// テキスト欄で受け取り、全角・半角どちらの入力も時刻に変換する。
function TimeInput({ id, value, onChange, className }: TimeInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  // 入力途中の文字列。IMEの変換を妨げないよう、確定するまで書き換えない。
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? value

  useEffect(() => {
    const invalid = text !== '' && parseTime(text) === null
    inputRef.current?.setCustomValidity(
      invalid ? '時間は 18:30 または 1830 のように入力してください' : ''
    )
  }, [text])

  // 正しい時刻なら HH:MM 表示に整える。不正な場合は直せるように入力を残す。
  const commit = () => {
    if (draft !== null && parseTime(draft) !== null) setDraft(null)
  }

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      placeholder="18:30"
      value={text}
      onChange={(e) => {
        setDraft(e.target.value)
        onChange(parseTime(e.target.value) ?? '')
      }}
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) commit()
      }}
      className={className}
      required
    />
  )
}

export default TimeInput
