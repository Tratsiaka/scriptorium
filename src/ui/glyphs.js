// Собственные знаки атласа. Поле 48×48, рисуются линией и заливкой currentColor.
const G = {
  lantern: '<path d="M24 5v5M17 14h14l3 6v16l-3 6H17l-3-6V20z"/><path d="M24 33c-4 0-5-4-3-7 1-2 3-3 3-6 3 3 6 6 5 9-1 3-3 4-5 4z" fill="currentColor"/><path d="M14 20h20M14 36h20M20 10h8"/>',
  shield: '<path d="M24 6l15 5v12c0 10-6 16-15 20C15 39 9 33 9 23V11z"/><path d="M24 13v22M15 21h18" /><circle cx="24" cy="21" r="4" fill="currentColor"/>',
  bayonet: '<path d="M10 38L34 10l4-2-1 5-24 27z" fill="currentColor"/><path d="M38 38L14 10M8 34l6 6M34 40l6-6"/>',
  gear: '<circle cx="24" cy="24" r="10"/><path d="M24 14V6M24 42v-8M14 24H6M42 24h-8M17 17l-6-6M37 37l-6-6M31 17l6-6M11 37l6-6"/><path d="M24 14a10 10 0 010 20z" fill="currentColor"/>',
  spear: '<path d="M24 5l6 11-6 5-6-5z" fill="currentColor"/><path d="M24 21v22M15 26c0 5 4 8 9 8s9-3 9-8"/>',
  flame: '<path d="M24 42c-9 0-12-7-9-14 2-5 8-8 8-20 8 6 13 13 11 22-1 7-4 12-10 12z"/><path d="M24 38c-4 0-5-4-3-7 1-2 3-3 3-7 4 4 6 7 5 10-1 3-3 4-5 4z" fill="currentColor"/>',
  key: '<circle cx="24" cy="15" r="8"/><circle cx="24" cy="15" r="2.6" fill="currentColor"/><path d="M24 23v20M24 33h7M24 40h9"/>',
  sword: '<path d="M24 5l3 6v20h-6V11z" fill="currentColor"/><path d="M13 31h22M24 31v11M20 43h8"/>',
  compass: '<circle cx="24" cy="24" r="17"/><path d="M24 9l4 15-4 15-4-15z" fill="currentColor"/><path d="M9 24l15-3 15 3-15 3z"/>',
  spiral: '<path d="M24 24c0-3 5-3 5 1 0 5-8 6-10 0-2-8 8-13 15-8 9 7 5 22-8 23C13 41 6 30 9 19"/>',
  shard: '<path d="M24 4l7 15-3 25-9-9-2-17z"/><path d="M24 4l-3 20 7 20M21 24l10-5" /><path d="M36 9l4 7-3 5zM11 30l-4 6 5 3z" fill="currentColor"/>',
  obelisk: '<path d="M20 12l4-7 4 7 3 27H17z"/><path d="M12 43h24M24 17v4M24 25v4M24 33v3"/><path d="M8 26c4-5 6-5 9-4M40 26c-4-5-6-5-9-4"/>',
  leaf: '<path d="M24 43C12 34 11 18 24 5c13 13 12 29 0 38z"/><path d="M24 43V15M24 30l-6-6M24 25l5-5"/><circle cx="24" cy="11" r="2" fill="currentColor"/>',
  hook: '<path d="M14 6c12 2 21 10 21 20 0 9-6 15-14 15-6 0-10-4-10-9 0-4 3-7 7-7 3 0 5 2 5 5"/><path d="M14 6l3 9-8-3z" fill="currentColor"/>',
  mask: '<path d="M10 10c9 5 19 5 28 0 1 16-4 28-14 33C14 38 9 26 10 10z"/><path d="M15 21c3-3 6-2 7 1-3 1-5 1-7-1z" fill="currentColor"/><path d="M33 21c-3-3-6-2-7 1 3 1 5 1 7-1zM18 31c4 4 8 4 12-1"/>',
  torn: '<path d="M27 6a18 18 0 11-13 3"/><path d="M14 9l9 9-5 3 9 7-6 3 5 8" fill="none"/><path d="M27 6l8 1-5 5z" fill="currentColor"/>',
  tusk: '<path d="M8 17c4 16 10 22 16 22s12-6 16-22"/><path d="M13 24c-2-8 0-14 4-18 0 9 2 13 4 19zM35 24c2-8 0-14-4-18 0 9-2 13-4 19z" fill="currentColor"/><path d="M20 32h8"/>',
  claw: '<path d="M10 40C8 24 14 11 27 6c-6 8-8 14-7 22"/><path d="M19 42c0-13 5-22 16-26-6 7-8 12-7 18"/><path d="M29 43c1-8 4-13 11-16-4 6-5 10-4 14z" fill="currentColor"/>',
  bridge: '<path d="M6 33h36M10 33c0-9 6-15 14-15s14 6 14 15"/><path d="M24 18V6M17 20l-5-9M31 20l5-9M12 33v7M36 33v7M24 33v9"/><circle cx="24" cy="27" r="3" fill="currentColor"/>',
  anvil: '<path d="M8 15h32c-2 7-7 9-11 9v6l6 5v5H13v-5l6-5v-6c-6 0-10-4-11-9z"/><path d="M20 6h8v5h-8z" fill="currentColor"/>',
};
export const glyph = (id, size = 28) => `<svg class="glyph" viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${G[id] || G.compass}</svg>`;
const I = { now: '<path d="M9 8h30v32H9zM15 16h18M15 23h18M15 30h11"/>', place: '<circle cx="24" cy="18" r="11"/><path d="M24 29v13M17 42h14M14 15c6 4 14 4 20 0"/>', person: '<circle cx="24" cy="15" r="7"/><path d="M9 41c1-11 7-16 15-16s14 5 15 16z"/>', faction: '<path d="M12 6v37M12 9h25l-6 8 6 8H12"/>', war: '<path d="M10 8l26 28M38 8L12 36M8 32l8 8M40 32l-8 8"/>', tour: '<path d="M8 38c4-14 14-4 17-14S34 12 40 10"/><circle cx="8" cy="38" r="3"/><circle cx="40" cy="10" r="3"/><circle cx="25" cy="24" r="2.4"/>', layers: '<path d="M24 7l17 9-17 9-17-9zM7 25l17 9 17-9M7 33l17 9 17-9"/>', search: '<circle cx="21" cy="21" r="12"/><path d="M30 30l11 11"/>', sound: '<path d="M8 19h8l10-9v28l-10-9H8zM32 17c4 4 4 10 0 14M37 12c7 7 7 17 0 24"/>', mute: '<path d="M8 19h8l10-9v28l-10-9H8zM33 19l9 10M42 19l-9 10"/>', play: '<path d="M15 9l24 15-24 15z" fill="currentColor"/>', pause: '<path d="M14 10h6v28h-6zM28 10h6v28h-6z" fill="currentColor"/>', prev: '<path d="M36 10L18 24l18 14zM12 10v28" fill="currentColor"/>', next: '<path d="M12 10l18 14-18 14zM36 10v28" fill="currentColor"/>', close: '<path d="M12 12l24 24M36 12L12 36"/>', home: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="6"/><path d="M24 7v8M24 33v8M7 24h8M33 24h8"/>', book: '<path d="M24 12c-5-4-11-4-17-3v28c6-1 12-1 17 3 5-4 11-4 17-3V9c-6-1-12-1-17 3zM24 12v28"/>' };
export const icon = (id, size = 22) => `<svg class="ic" viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${I[id]}</svg>`;
