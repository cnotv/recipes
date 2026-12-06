export type IconName =
  | 'arrow-left'
  | 'check'
  | 'chevron-down'
  | 'bowl'
  | 'clock'
  | 'close'
  | 'globe'
  | 'heart'
  | 'info'
  | 'leaf'
  | 'alert'
  | 'menu'
  | 'monitor'
  | 'moon'
  | 'plus'
  | 'search'
  | 'share'
  | 'signal'
  | 'star'
  | 'sun'
  | 'trash'
  | 'vote'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ControlSize = 'md' | 'sm'
/** Pins a hover or focus look so the kit page can show states without interaction. */
export type ForcedState = 'hover' | 'focus'

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'highlight' | 'danger'
export type ToastTone = 'info' | 'success' | 'danger'
export type AvatarSize = 'sm' | 'md' | 'lg'

export type SelectOption = { value: string; label: string }
export type TabItem = { value: string; label: string }

export type CardBadge = { text: string; tone: BadgeTone }

export type RecipeCardData = {
  title: string
  cuisine: string
  /** The time, already written in the page language, such as "1 h 30 min". */
  duration: string
  imageUrl?: string
  badges?: CardBadge[]
}
