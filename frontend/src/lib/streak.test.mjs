// Self-check: node src/lib/streak.test.mjs
import assert from 'node:assert/strict'
import { bucketActivity, computeStreaks } from './streak.js'

const at = (y, m, d, status = 'Accepted') => ({ attempted_at: new Date(y, m - 1, d, 12).toISOString(), status })
const today = new Date(2026, 11, 3, 18)

let days = bucketActivity([at(2026, 12, 1), at(2026, 12, 2, 'Wrong Answer'), at(2026, 12, 3), at(2026, 12, 3)])
assert.deepEqual(days['2026-12-03'], { solved: 2, attempts: 2 })
assert.deepEqual(computeStreaks(days, today), { current: 3, longest: 3, activeToday: true })

// Yesterday still counts; a gap resets the current streak but not the longest.
days = bucketActivity([at(2026, 11, 20), at(2026, 11, 21), at(2026, 11, 22), at(2026, 11, 23), at(2026, 12, 1), at(2026, 12, 2)])
assert.deepEqual(computeStreaks(days, today), { current: 2, longest: 4, activeToday: false })

assert.deepEqual(computeStreaks({}, today), { current: 0, longest: 0, activeToday: false })
// Month boundary.
days = bucketActivity([at(2026, 11, 30), at(2026, 12, 1)])
assert.equal(computeStreaks(days, new Date(2026, 11, 1)).current, 2)
console.log('streak ok')
