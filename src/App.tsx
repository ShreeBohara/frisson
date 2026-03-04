import { Scene } from '@/canvas/Scene'
import { UIOverlay } from '@/ui/UIOverlay'
import { LoadingScreen } from '@/ui/LoadingScreen'
import { AudioEngine } from '@/audio/AudioEngine'
import { useEmotionAnalyzer } from '@/hooks/useEmotionAnalyzer'
import { useEmotionTransition } from '@/hooks/useEmotionTransition'
import { useIdleState } from '@/hooks/useIdleState'

function EmotionAnalyzerProvider() {
  useEmotionAnalyzer()
  return null
}

function EmotionTransitionProvider() {
  useEmotionTransition()
  return null
}

function IdleStateProvider() {
  useIdleState()
  return null
}

function App() {
  return (
    <div className="relative w-screen h-screen overflow-hidden" style={{ background: '#0c0a1a' }}>
      {/* AI emotion analyzer — runs in background */}
      <EmotionAnalyzerProvider />

      {/* GSAP transition orchestrator — drives all visual interpolation */}
      <EmotionTransitionProvider />

      {/* Idle state — cycles prompts and emotions when inactive */}
      <IdleStateProvider />

      {/* Audio engine — invisible, manages Tone.js lifecycle */}
      <AudioEngine />

      {/* Layer 0: 3D Canvas — fills everything */}
      <Scene />

      {/* Layer 1: UI Overlay — transparent layer on top */}
      <UIOverlay />

      {/* Layer 2: Loading screen — fades out when ready */}
      <LoadingScreen />
    </div>
  )
}

export default App
