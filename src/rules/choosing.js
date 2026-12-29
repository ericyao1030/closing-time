// Chooses what the raccoon does on his next visit.
import { tuning } from '../content/tuning.js';
import { messCount } from './floor.js';
import { findPlace, sillySpots } from './places.js';

export function createMemory() {
  return { lastTrick: null, lastSilly: null, lastWasSilly: false, shares: new Map() };
}

export function holdGrudge({ shares }, { name }) {
  shares.set(name, Math.min(sharesOf(shares, name) + 1, tuning.mostShares));
}

function sharesOf(shares, name) {
  return shares.get(name) ?? 1;
}

export function pickTrick(fits, { lastTrick, shares }, chance) {
  const others = fits.length === 1 ? fits : fits.filter(({ trick }) => trick !== lastTrick);
  const total = others.reduce((sum, { trick }) => sum + sharesOf(shares, trick.name), 0);
  const picked = chance() * total;
  let upTo = 0;
  return others.find(({ trick }) => {
    upTo += sharesOf(shares, trick.name);
    return picked < upTo;
  });
}

export function chooseVisit(memory, lists, world, routes, chance) {
  const visit = findVisit(memory, lists, world, routes, chance);
  if (visit) remember(memory, visit);
  return visit;
}

function remember(memory, { trick, silly }) {
  memory.lastWasSilly = Boolean(silly);
  if (silly) memory.lastSilly = silly;
  else memory.lastTrick = trick;
}

function findVisit(memory, lists, world, routes, chance) {
  const silly = () => pickSilly(memory, lists.sillyPlaces, world, routes, chance);
  // His first visit is always a prank, so with no last prank he has not been yet.
  const isFirst = !memory.lastTrick;
  const triesSilly = !isFirst && !memory.lastWasSilly && chance() < tuning.sillyChance;
  const visit = (triesSilly && silly()) || pickPrank(memory, lists.tricks, world, routes, chance);
  // If he has already tried the silly places, looking again would find nothing new.
  return visit || isFirst || triesSilly ? visit : silly();
}

function pickPrank(memory, tricks, world, routes, chance) {
  const full = messCount(world.floor) >= tuning.mostMesses;
  const fits = tricks
    .filter(({ makesMess }) => !(full && makesMess))
    .map((trick) => ({ trick, place: findPlace(trick.place, world, routes, chance) }))
    .filter(({ place }) => place);
  return fits.length > 0 ? pickTrick(fits, memory, chance) : null;
}

function pickSilly({ lastSilly }, sillyPlaces, world, routes, chance) {
  const fits = sillyPlaces
    .filter((silly) => silly !== lastSilly)
    .map((silly) => ({ silly, spots: sillySpots(silly.place, world, routes) }))
    .filter(({ spots }) => spots.length > 0);
  if (fits.length === 0) return null;
  const { silly, spots } = pickOne(fits, chance);
  return { silly, place: pickOne(spots, chance) };
}

function pickOne(list, chance) {
  return list[Math.floor(chance() * list.length)];
}
