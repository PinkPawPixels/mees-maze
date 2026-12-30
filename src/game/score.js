// Points and stars for a finished level.

export const POINTS_PER_CAT = 100;
const POINTS_PER_SECOND_SAVED = 10;

export function scoreLevel({ catsRescued, time, parTime, heartsLost }) {
  const secondsSaved = Math.max(0, Math.floor(parTime - time));
  const catPoints = catsRescued * POINTS_PER_CAT;
  const timeBonus = secondsSaved * POINTS_PER_SECOND_SAVED;

  // Stars: 3 for beating the par time, 2 for being a bit slower, 1 otherwise.
  // Each heart lost takes away a star (but you always get at least 1).
  let stars = 1;
  if (time <= parTime) stars = 3;
  else if (time <= parTime * 1.5) stars = 2;
  stars = Math.max(1, stars - heartsLost);

  return { catPoints, timeBonus, total: catPoints + timeBonus, stars };
}

// 75.4 seconds -> "1:15"
export function formatTime(seconds) {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const secs = String(whole % 60).padStart(2, '0');
  return `${minutes}:${secs}`;
}
