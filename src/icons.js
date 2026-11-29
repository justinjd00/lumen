// One stroke icon set, 1.5px at 20px, square caps to match the client's
// sharp Hextech geometry.

const wrap = (body, size = 20) =>
  `<svg class="lu-icon" width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;

export const icons = {
  heart: wrap('<path d="M10 16.5 3.6 10.3a3.7 3.7 0 0 1 5.2-5.3L10 6.2l1.2-1.2a3.7 3.7 0 0 1 5.2 5.3Z"/>'),
  heartFill: wrap('<path fill="currentColor" d="M10 16.5 3.6 10.3a3.7 3.7 0 0 1 5.2-5.3L10 6.2l1.2-1.2a3.7 3.7 0 0 1 5.2 5.3Z"/>'),
  check: wrap('<path d="m4.5 10.5 3.5 3.5 7.5-8"/>'),
  close: wrap('<path d="m5 5 10 10M15 5 5 15"/>'),
  search: wrap('<circle cx="8.5" cy="8.5" r="5"/><path d="m12.5 12.5 4 4"/>'),
  gear: wrap('<circle cx="10" cy="10" r="2.6"/><path d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M4.7 15.3l1.6-1.6M13.7 6.3l1.6-1.6"/>'),
  shard: wrap('<path d="M10 2.5 15 8l-5 9.5L5 8Z"/><path d="M5 8h10"/>'),
  tag: wrap('<path d="M3 3h7l7 7-7 7-7-7Z"/><circle cx="7" cy="7" r="1.2"/>'),
  arrow: wrap('<path d="M4 10h12M11 5l5 5-5 5"/>'),
  chevron: wrap('<path d="m5 8 5 5 5-5"/>'),
  eye: wrap('<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z"/><circle cx="10" cy="10" r="2.5"/>'),
  eyeOff: wrap('<path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z" opacity="0.45"/><path d="m3.5 3.5 13 13"/>'),
  play: wrap('<path d="M7 5v10l8-5Z"/>'),
  image: wrap('<path d="M3 4h14v12H3Z"/><path d="m3 13 4-4 4 4 2-2 4 4"/>'),
  // The Lumen mark: a lens flare inside the client's diamond.
  mark: `<svg class="lu-mark" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M11 1.5 20.5 11 11 20.5 1.5 11Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M11 5.5 12.4 9.6 16.5 11 12.4 12.4 11 16.5 9.6 12.4 5.5 11 9.6 9.6Z" fill="currentColor"/></svg>`,
};
