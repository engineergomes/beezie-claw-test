import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// vitest.config.mts doesn't set test.globals, so RTL's auto-cleanup (which
// relies on a global `afterEach`) never registers — do it explicitly.
afterEach(cleanup)
