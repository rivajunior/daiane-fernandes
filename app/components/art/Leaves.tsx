type Depth = 'near' | 'mid' | 'far'

// Per leaf: its depth, and whether phones show it. leaves.css places each by scene and position here.
const SCENES = {
  hero: [
    ['near', true],
    ['near', true],
    ['near', false],
    ['mid', false],
    ['mid', true],
    ['mid', true],
    ['far', true],
    ['far', false],
    ['far', true],
    ['far', false],
  ],
  about: [
    ['near', true],
    ['mid', true],
    ['mid', false],
    ['far', true],
    ['far', false],
  ],
  help: [
    ['near', true],
    ['mid', false],
    ['far', true],
    ['far', true],
    ['mid', true],
  ],
  approach: [
    ['near', true],
    ['near', false],
    ['mid', true],
    ['far', true],
    ['far', true],
    ['far', false],
  ],
  how: [
    ['near', true],
    ['mid', true],
    ['far', false],
    ['far', true],
  ],
  online: [
    ['near', false],
    ['mid', true],
    ['far', true],
    ['far', false],
  ],
  reviews: [
    ['near', true],
    ['mid', false],
    ['far', true],
    ['mid', true],
  ],
  faq: [
    ['near', true],
    ['near', false],
    ['mid', true],
    ['far', true],
    ['far', true],
  ],
  closing: [
    ['near', true],
    ['near', true],
    ['mid', true],
    ['mid', true],
    ['far', false],
    ['far', true],
  ],
} as const satisfies Record<string, ReadonlyArray<readonly [Depth, boolean]>>

export type LeafScene = keyof typeof SCENES

/** A section's layer of decorative leaves. */
export function Leaves({ scene }: { scene: LeafScene }): React.ReactElement {
  return (
    <div className={`leaves leaves--${scene}`} aria-hidden="true">
      {SCENES[scene].map(([depth, onPhones], index) => {
        const name = [
          'leaves__leaf',
          `leaves__leaf--${index + 1}`,
          `leaves__leaf--${depth}`,
          ...(onPhones ? [] : ['leaves__leaf--wide']),
        ].join(' ')
        return <span key={name} className={name} />
      })}
    </div>
  )
}
