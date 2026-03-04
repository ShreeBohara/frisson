import { TextInput } from './TextInput'
import { EmotionDisplay } from './EmotionDisplay'
import { EmotionHistory } from './EmotionHistory'
import { SettingsPanel } from './SettingsPanel'
import { CustomCursor } from './CustomCursor'

/**
 * Transparent overlay layer positioned absolutely over the 3D canvas.
 * Container is pointer-events-none; individual interactive elements
 * opt back in with pointer-events-auto.
 */
export function UIOverlay() {
  return (
    <div className="absolute inset-0 z-10 pointer-events-none">
      {/* Main content layout */}
      <div className="absolute inset-0 flex flex-col justify-between p-6">
        {/* Top section - emotion display */}
        <div className="flex justify-end">
          <EmotionDisplay />
        </div>

        {/* Bottom section - text input */}
        <div className="flex justify-start">
          <TextInput />
        </div>
      </div>

      {/* Emotion history timeline */}
      <EmotionHistory />

      {/* Settings panel + toggle */}
      <SettingsPanel />

      {/* Custom cursor */}
      <CustomCursor />
    </div>
  )
}
