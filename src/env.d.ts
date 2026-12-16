/// <reference types="astro/client" />

// What `vp check` knows of an `.astro` import. The `typecheck` script reads the real file instead.
declare module '*.astro' {
  const Component: (props: Record<string, unknown>) => unknown
  export default Component
}
