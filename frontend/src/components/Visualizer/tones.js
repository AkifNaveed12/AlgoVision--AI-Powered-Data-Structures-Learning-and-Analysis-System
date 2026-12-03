// One state vocabulary for every visualizer. Signal orange only ever marks what is moving now.
export const TONES = {
  idle:     { fill: '#ffffff', stroke: '#252422', text: '#252422', dash: null, label: 'Waiting' },
  active:   { fill: '#eb5e28', stroke: '#252422', text: '#252422', dash: null, label: 'Moving now' },
  compare:  { fill: '#e8dcc4', stroke: '#252422', text: '#252422', dash: null, label: 'Compared with' },
  found:    { fill: '#2f7a4b', stroke: '#1f5233', text: '#ffffff', dash: null, label: 'Found / placed' },
  removed:  { fill: '#b3261e', stroke: '#7d1a15', text: '#ffffff', dash: null, label: 'Removed / missing' },
  done:     { fill: '#252422', stroke: '#252422', text: '#f8f9fa', dash: null, label: 'Done' },
  frontier: { fill: '#ffffff', stroke: '#252422', text: '#252422', dash: '5 3', label: 'Queued' },
  pivot:    { fill: '#e8dcc4', stroke: '#252422', text: '#252422', dash: '5 3', label: 'Pivot' },
  warn:     { fill: '#f6dcd9', stroke: '#b3261e', text: '#7d1a15', dash: '5 3', label: 'Unbalanced' },
}

export const swatch = (tone) => {
  const t = TONES[tone]
  return { background: t.fill, border: `1.5px ${t.dash ? 'dashed' : 'solid'} ${t.stroke}` }
}

export const legendFor = (...tones) => tones.map((t) => ({ label: TONES[t].label, swatch: swatch(t) }))
