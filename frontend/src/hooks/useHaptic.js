export function useHaptic() {
  const haptic = {
    // Light tap — for button presses
    light: () => {
      window.Telegram?.WebApp
        ?.HapticFeedback
        ?.impactOccurred('light')
    },

    // Medium — for toggles
    medium: () => {
      window.Telegram?.WebApp
        ?.HapticFeedback
        ?.impactOccurred('medium')
    },

    // Success — for completed actions
    success: () => {
      window.Telegram?.WebApp
        ?.HapticFeedback
        ?.notificationOccurred('success')
    },

    // Error — for failures
    error: () => {
      window.Telegram?.WebApp
        ?.HapticFeedback
        ?.notificationOccurred('error')
    },

    // Selection — for picking options
    select: () => {
      window.Telegram?.WebApp
        ?.HapticFeedback
        ?.selectionChanged()
    },
  }

  return haptic
}