export type MascotPose = 'celebrate' | 'cheer' | 'explain' | 'hello' | 'reading' | 'rest' | 'scholar' | 'thinking'

/** Humo the bird. Decorative, so it is hidden from screen readers. */
export function Mascot({ pose, className = '' }: { pose: MascotPose; className?: string }) {
  return <img src={`/brand/mascot/${pose}.png`} alt="" width={512} height={512} loading="lazy" decoding="async" draggable={false} className={`select-none object-contain ${className}`} />
}
