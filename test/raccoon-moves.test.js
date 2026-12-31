import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Vector3 } from 'three';
import { cups, nose, poses } from '../src/content/raccoon-poses.js';
import { places, room } from '../src/content/room.js';
import { tuning } from '../src/content/tuning.js';
import { raccoonLook } from '../src/game/raccoon-look.js';
import { createMoves, stepMoves } from '../src/game/raccoon-moves.js';
import { createFloor } from '../src/rules/floor.js';
import { sillySpots } from '../src/rules/places.js';
import { canStand, createRoutes } from '../src/rules/routes.js';
import { model, posed } from './raccoon-body.js';
import { near } from './raccoon-help.js';

const radians = (degrees) => degrees * Math.PI / 180;
const degrees = (angle) => angle * 180 / Math.PI;
const frame = 1 / 60;
const floor = createFloor(room);
const him = { x: 6, y: 5 };
const compass = Array.from({ length: 16 }, (_, i) => i * Math.PI / 8);
const distances = [0.6, 1, 2.5, 6];

const from = ({ x, y }, heading, metres) => ({ x: x + Math.sin(heading) * metres, y: y - Math.cos(heading) * metres });

// The rules' raccoon, as far as his look needs him.
function raccoonAt(changes) {
  return {
    ...him, height: 0, heading: 0, timeLeft: 1, cup: null, carrying: null, trick: {}, place: {},
    gap: { ...him, outX: 0, outY: 1 }, litter: [], isBlue: false, isRunning: false, ...changes,
  };
}

const cupAt = (kind, heading) => ({ kind, heading, ...from(him, heading, tuning.standBehind) });
const lookOf = (raccoon, player) => raccoonLook(raccoonAt(raccoon), player, floor).raccoon;

const south = from(him, Math.PI, 3);
// One moment of each movement.
const examples = {
  trot: { doing: 'going' },
  carry: { doing: 'going', carrying: 'drink' },
  cross: { doing: 'crossing' },
  strut: { doing: 'leaving' },
  run: { doing: 'leaving', isRunning: true },
  stare: { doing: 'staring', cup: cupAt('drink', 0.4), heading: 0.4, timeLeft: 0 },
  push: { doing: 'pushing', cup: cupAt('drink', 0.4), heading: 0.4, timeLeft: 0.35 },
  sit: { doing: 'sitting', timeLeft: 9 },
  'look back': { doing: 'looking back' },
  squeeze: { doing: 'squeezing in', timeLeft: 0.2 },
  hop: { doing: 'hopping up', timeLeft: 0.3, place: { ...him, height: 1.9 } },
};
const example = (move) => {
  const look = lookOf(examples[move], from(him, 1, 3));
  assert.equal(look.move, move);
  return look;
};

function settled(look) {
  const moves = createMoves();
  let body;
  for (let i = 0; i < 60; i += 1) body = stepMoves(moves, look, frame);
  return { moves, body };
}

const spot = ({ x, y, height = 0 }) => new Vector3(x, height, y);

// The furthest either pupil is from pointing at a spot, from between his eyes. In degrees.
function missesBy({ eyes }, target) {
  const between = eyes[0].at.clone().add(eyes[1].at).multiplyScalar(0.5);
  const line = spot(target).sub(between);
  return Math.max(...eyes.map(({ points }) => degrees(points.angleTo(line))));
}

const yourEyes = (player) => ({ ...player, height: tuning.eyeHeight });
// The least there is between where he looks and you.
const turnedAwayBy = (shape, player) => 180 - missesBy({
  eyes: shape.eyes.map(({ at, points }) => ({ at, points: points.clone().negate() })),
}, yourEyes(player));

const headTurn = (body) => Math.abs(body.angles.head[1]);

// Plays one thing he does from its start. `check` sees each picture and the seconds so far.
function play(moves, raccoon, playerAt, seconds, check, step = frame) {
  const begins = raccoon.timeLeft ?? seconds;
  for (let i = 1; i * step <= seconds + 1e-9; i += 1) {
    const time = i * step;
    const player = playerAt(time);
    const look = lookOf({ ...raccoon, timeLeft: Math.max(begins - time, 0) }, player);
    check(stepMoves(moves, look, step), time, player, look);
  }
}

// You stand, or walk round him as fast as you can.
const standing = (heading, metres) => () => from(him, heading, metres);
const walking = (heading, metres) => (time) => from(him, heading + time * tuning.walkSpeed / metres, metres);

test('he looks straight at you', () => {
  const befores = {
    staring: [{ doing: 'going', carrying: 'drink' }, { doing: 'going' }],
    'looking back': [{ doing: 'leaving' }, { doing: 'leaving', isRunning: true }],
  };
  const cupTurns = { staring: [null, 0, Math.PI / 2, Math.PI, -Math.PI / 2], 'looking back': [null] };
  for (const doing of Object.keys(befores)) {
    for (const turn of cupTurns[doing]) {
      for (const [place, metres] of compass.flatMap((way) => distances.map((far) => [way, far]))) {
        for (const playerAt of [standing(place, metres), walking(place, metres)]) {
          const before = befores[doing][Number(turn === null)];
          const moves = createMoves();
          play(moves, before, playerAt, 0.2, () => {}, 0.1);
          const raccoon = { doing, cup: turn === null ? null : cupAt('drink', turn), timeLeft: tuning.stareTime };
          play(moves, raccoon, playerAt, tuning.stareTime, (body, time, player) => {
            assert.ok(headTurn(body) <= radians(80) + 1e-9);
            if (time < 0.15 - 1e-9) return;
            const miss = missesBy(posed(body), yourEyes(player));
            assert.ok(miss <= 3, `${doing}, cup at ${turn}, you at ${place}, ${metres}: ${miss} at ${time}`);
            // His head does it all where it can, so that he faces you squarely.
            const [nod, headTurned] = body.angles.head;
            if (Math.abs(headTurned) > radians(79) || Math.abs(nod) > radians(59)) return;
            assert.ok(Math.hypot(body.pupils.turn, body.pupils.nod) < 1e-6, `${doing}: out of the corner of his eye`);
          }, 0.05);
        }
      }
    }
  }
});

test('he looks well away from you', () => {
  const cases = [
    ['crossing', null, { doing: 'staring' }], ['pushing', 'drink', null], ['pushing', 'popcorn', null],
  ];
  for (const [doing, kind, before] of cases) {
    const cup = kind && cupAt(kind, 0);
    for (const metres of distances) {
      for (const place of compass) {
        const moves = createMoves();
        const you = standing(place, metres);
        play(moves, before ?? { doing: 'staring', cup, timeLeft: 0.3 }, you, 0.3, () => {});
        play(moves, { doing, cup, timeLeft: tuning.pushTime }, you, tuning.pushTime, (body, time, player) => {
          assert.ok(headTurn(body) <= radians(80) + 1e-9);
          if (time < 0.15 - 1e-9) return;
          const away = turnedAwayBy(posed(body), player);
          assert.ok(away >= 40, `${doing} ${kind}, you at ${place}, ${metres}: ${away} at ${time}`);
        });
      }
    }
  }
});

test('he looks up while he spills a drink, wherever you are', () => {
  for (const place of compass) {
    const { body } = settled(lookOf({ ...examples.push, cup: cupAt('drink', 0) }, from(him, place, 3)));
    const [{ points }] = posed(body).eyes;
    assert.ok(degrees(Math.asin(points.y)) > 14, `${place}: ${degrees(Math.asin(points.y))}`);
  }
});

test('only his eyes slide back to you', () => {
  for (const metres of distances) {
    const player = from(him, 1, metres);
    const looks = [9.9, 7, 5.5, 4, 3.2].map((timeLeft) => lookOf({ doing: 'sitting', timeLeft }, player));
    assert.deepEqual(looks.map((look) => look.looking), ['you', 'round left', 'you', 'round right', 'you']);
    const heads = looks.map((look) => settled(look).body);
    for (const [before, after] of [[1, 2], [3, 4]]) {
      const [was, is] = [before, after].map((i) => heads[i].angles.head);
      const moved = degrees(Math.hypot(is[0] - was[0], is[1] - was[1]));
      assert.ok(moved < 10, `his head turned ${moved} at ${metres}`);
      assert.ok(missesBy(posed(heads[after]), yourEyes(player)) <= 3);
      assert.ok(turnedAwayBy(posed(heads[before]), player) > 15);
    }
  }
});

test('his head never turns too far', () => {
  // Further round than his head can reach, so his pupils must do the rest.
  for (const turn of [90, 110, -110, 170]) {
    const target = { ...from(him, radians(turn), 2), height: tuning.eyeHeight };
    const { body } = settled({ ...example('look back'), heading: 0, headTo: target, eyesOn: target });
    near(headTurn(body), radians(80));
    assert.ok(Math.hypot(body.pupils.turn, body.pupils.nod) <= tuning.pupilLimit + 1e-9);
    if (turn === 110) assert.ok(missesBy(posed(body), target) <= 3);
  }
});

test('his head never whips round, even as you cross behind him', () => {
  const step = 1 / 120;
  for (let place = 0; place < 360; place += 3) {
    for (const metres of [0.9, 3]) {
      for (const way of [1, -1]) {
        const you = (time) => from(him, radians(place) + way * time * tuning.walkSpeed / metres, metres);
        const moves = createMoves();
        play(moves, { doing: 'leaving' }, you, 0.1, () => {}, step);
        let last = null;
        play(moves, { doing: 'looking back' }, you, 1, ({ angles: { head } }, time) => {
          const speed = last === null ? 0 : degrees(Math.abs(head[1] - last)) / step;
          assert.ok(speed < 3500, `you at ${place}, ${metres}: ${speed} degrees a second at ${time}`);
          last = head[1];
        }, step);
      }
    }
  }
});

test('he glances down without moving his head', () => {
  for (const metres of [0.7, 1, 1.7, 2.5, 3, 4]) {
    const you = { ...from(him, 1, metres), height: 1.6 };
    const seat = { ...example('sit'), ...him, height: tuning.machineHeight, heading: 1, headTo: you };
    const atYou = settled({ ...seat, looking: 'you', eyesOn: you }).body;
    const atReport = settled({ ...seat, looking: 'report', eyesOn: { ...you, height: 0 } }).body;
    const dips = degrees(atReport.angles.head[0] - atYou.angles.head[0]);
    if (metres === 3) assert.deepEqual(atReport.angles.head, atYou.angles.head);
    // Close by, he is so high above you that it may dip by a hair.
    assert.ok(Math.abs(dips) < 3, `his head dips ${dips} with you at ${metres}`);
    assert.ok(missesBy(posed(atReport), { ...you, height: 0 }) <= 3);
  }
});

// How far a place is from the side of the cup nearest him, which leans as the cup tips.
function fromNearSide(place, { kind, heading, x, y }, tip) {
  const { rim, base, height } = cups[kind];
  const lean = tip * (Math.PI / 2 - Math.atan((rim - base) / height));
  const edge = from({ x, y }, heading, base);
  const onSide = (back, up) => {
    const ahead = up * Math.sin(lean) - back * Math.cos(lean);
    return spot({ ...from(edge, heading, ahead), height: up * Math.cos(lean) + back * Math.sin(lean) });
  };
  const bottom = onSide(2 * base, 0);
  const side = onSide(base + rim, height).sub(bottom);
  const along = Math.min(Math.max(place.clone().sub(bottom).dot(side) / side.lengthSq(), 0), 1);
  return place.distanceTo(bottom.addScaledVector(side, along));
}

function checkPush(kind, turn, onTheCupFrom) {
  const cup = cupAt(kind, 0);
  const you = standing(turn, 1.5);
  const moves = createMoves();
  let last;
  play(moves, { doing: 'staring', cup, timeLeft: tuning.stareTime }, you, tuning.stareTime, (body) => { last = body; });
  if (onTheCupFrom === 0) {
    const gap = fromNearSide(posed(last).paws.left, cup, 0);
    assert.ok(gap <= 0.03, `${kind}: ${gap} as he starts to push`);
  }
  play(moves, { doing: 'pushing', cup, timeLeft: tuning.pushTime }, you, tuning.pushTime, (body, time) => {
    const tip = time / tuning.pushTime;
    if (time < onTheCupFrom - 1e-9 || tip > Math.max(1 / 3, onTheCupFrom / tuning.pushTime) + 1e-9) return;
    const gap = fromNearSide(posed(body).paws.left, cup, tip);
    assert.ok(gap <= 0.03, `${kind}, you at ${turn}: ${gap} from it at ${time}`);
  });
  return last;
}

test('his paw is on the cup before it tips', () => {
  for (const kind of ['drink', 'popcorn']) {
    for (const turn of [0, radians(70), radians(-70)]) checkPush(kind, turn, 0);
  }
});

test('if you were behind him he still reaches it', () => {
  for (const kind of ['drink', 'popcorn']) {
    const stare = checkPush(kind, Math.PI, 0.2);
    assert.deepEqual(stare.angles.frontLeftUpper, poses.sit.angles.frontLeftUpper);
  }
});

test('when you walk behind him, his paw goes back without a jump', () => {
  const cup = cupAt('drink', 0);
  const moves = createMoves();
  const reaching = lookOf({ doing: 'staring', cup, timeLeft: 0.1 }, from(him, 0, 2));
  const tooFar = lookOf({ doing: 'staring', cup, timeLeft: 0.1 }, from(him, Math.PI, 2));
  const leg = (body) => body.angles.frontLeftUpper[0];
  const out = leg(stepMoves(moves, reaching, frame));
  const next = leg(stepMoves(moves, tooFar, frame));
  const back = leg(settled(tooFar).body);
  assert.ok(Math.abs(next - out) < Math.abs(back - out) / 5);
  stepMoves(moves, tooFar, tuning.moveBlend);
  near(leg(stepMoves(moves, tooFar, frame)), back);
});

test('sitting, his eyes are where the rules think', () => {
  const check = (look, name) => {
    const { eyes } = posed(settled(look).body);
    const off = (eyes[0].at.y + eyes[1].at.y) / 2 - look.height - 0.45;
    assert.ok(Math.abs(off) <= 0.05, `${name}: ${off}`);
  };
  for (const metres of distances) {
    for (const place of compass) {
      const player = from(him, place, metres);
      const where = `you at ${place}, ${metres}`;
      check(lookOf({ doing: 'staring', cup: cupAt('drink', 0), timeLeft: 1 }, player), `stare, ${where}`);
      check(lookOf({ doing: 'staring', cup: cupAt('drink', 0), timeLeft: 0 }, player), `reaching, ${where}`);
      for (const timeLeft of [9.9, 7, 4]) check(lookOf({ doing: 'sitting', timeLeft }, player), `sit, ${where}`);
    }
  }
  check(lookOf({ doing: 'silly', place: { heading: 1 } }, south), 'in the corner');
});

const routes = createRoutes(room);
// Everywhere you can stand, up to right beside each machine.
const stands = Array.from({ length: 121 * 101 }, (_, i) => ({ x: (i % 121) / 10, y: Math.floor(i / 121) / 10 }))
  .filter((spot) => canStand(routes, spot));

// Every place on a machine that he ever sits: the perch, and the middle of each side.
function everyTop() {
  const tops = new Map([['perch', { doing: 'perched', ...places.perch }]]);
  for (const you of stands) {
    // He only turns up where you are not looking, and one of these is away from him.
    for (const heading of [0, Math.PI]) {
      for (const place of sillySpots('machine top', { player: { ...you, heading, tilt: 0 } }, routes)) {
        tops.set(`${place.gap.machine.name}, ${place.gap.outX}, ${place.gap.outY}`, { doing: 'silly', ...place });
      }
    }
  }
  return tops;
}

test('on top of a machine he cranes up, so his eyes are still where the rules think', () => {
  const tops = everyTop();
  assert.ok(tops.size > room.machines.length);
  for (const [name, seat] of tops) {
    for (const player of stands) {
      const where = `${name}, you at ${player.x}, ${player.y}`;
      const look = lookOf(seat, player);
      const body = stepMoves(createMoves(), look, frame);
      const shape = posed(body);
      const [nod, turn] = body.angles.head;
      const off = (shape.eyes[0].at.y + shape.eyes[1].at.y) / 2 - look.height - 0.45;
      assert.ok(Math.abs(off) <= 0.05, `${where}: his eyes are ${off} off`);
      assert.ok(missesBy(shape, yourEyes(player)) <= 3, where);
      assert.ok(Math.abs(turn) <= radians(80) + 1e-9 && Math.abs(nod) <= radians(60) + 1e-9, where);
      assert.ok(nod > 0, `${where}: his head is not tilted down`);
      for (const paw of Object.values(shape.paws)) assert.ok(Math.abs(paw.y - look.height) <= 0.04, where);
    }
  }
});

test('on top of a machine he still sits on it', () => {
  for (const metres of [0.5, 1, 3]) {
    const seat = { doing: 'perched', ...places.perch };
    const { points } = posed(settled(lookOf(seat, from(places.perch, 0, metres))).body);
    const lowest = Math.min(...points.map(({ y }) => y)) - places.perch.height;
    assert.ok(Math.abs(lowest) <= 0.02, `${metres}: ${lowest}`);
  }
});

test('he finds you from on top within the usual time', () => {
  const moves = createMoves();
  const top = { ...him, height: tuning.machineHeight };
  play(moves, { doing: 'hopping up', place: top, timeLeft: 0.5 }, standing(0, 1), 0.5, () => {});
  play(moves, { doing: 'perched', ...top }, walking(0, 1), 1, (body, time, player) => {
    if (time >= 0.15 - 1e-9) assert.ok(missesBy(posed(body), yourEyes(player)) <= 3, `at ${time}`);
  });
});

test('sitting and standing, he touches the floor', () => {
  for (const move of ['sit', 'stare', 'look back']) {
    for (const place of compass) {
      const look = lookOf({ ...examples[move], timeLeft: 2 }, from(him, place, 1.5));
      const { points, paws } = posed(settled(look).body);
      const lowest = Math.min(...points.map(({ y }) => y));
      assert.ok(Math.abs(lowest) <= 0.02, `${move}: ${lowest}`);
      for (const { y } of Object.values(paws)) assert.ok(Math.abs(y) <= 0.04, `${move}: paw at ${y}`);
    }
  }
});

test('pushing, he keeps his other paw on the floor', () => {
  for (const kind of ['drink', 'popcorn']) {
    for (const timeLeft of [0.5, 0.35, 0]) {
      const look = lookOf({ doing: 'pushing', cup: cupAt(kind, 0), timeLeft }, south);
      const { points, paws } = posed(settled(look).body);
      const lowest = Math.min(...points.map(({ y }) => y));
      assert.ok(Math.abs(lowest) <= 0.02, `${kind}: ${lowest}`);
      assert.ok(Math.abs(paws.right.y) <= 0.05, `${kind}: ${paws.right.y}`);
    }
  }
});

const squeezes = { 'squeezing in': { doing: 'looking back' }, 'squeezing out': null };

function squeeze(doing, check) {
  const moves = createMoves();
  const you = standing(1, 2);
  if (squeezes[doing]) play(moves, squeezes[doing], you, 0.5, () => {});
  play(moves, { doing, timeLeft: tuning.squeezeTime }, you, tuning.squeezeTime, check);
}

test('flat, he fits the gap', () => {
  for (const doing of Object.keys(squeezes)) {
    squeeze(doing, (body, time) => {
      if (time < 0.15 - 1e-9) return;
      const { points, eyes } = posed(body);
      const top = Math.max(...points.map(({ y }) => y), ...eyes.map(({ at }) => at.y + body.eyeWidth / 2));
      assert.ok(top <= 0.12, `${doing}: ${top} at ${time}`);
      const lowest = Math.min(...points.map(({ y }) => y));
      assert.ok(Math.abs(lowest) <= 0.02, `${doing}: ${lowest} at ${time}`);
    });
  }
});

test('under a machine none of him shows', () => {
  let ends = 0;
  for (const [doing, at] of [['squeezing in', tuning.squeezeTime], ['squeezing out', frame]]) {
    squeeze(doing, (body, time) => {
      if (Math.abs(time - at) > 1e-9) return;
      ends += 1;
      const furthest = Math.max(...posed(body).points.map((point) => Math.hypot(point.x - body.x, point.z - body.y)));
      assert.ok(furthest <= 0.3, `${doing}: ${furthest}`);
    });
  }
  assert.equal(ends, 2);
});

const legNames = ['frontLeft', 'frontRight', 'backLeft', 'backRight'];
const legsOf = ({ angles }) => legNames.flatMap((leg) => [angles[`${leg}Upper`][0], angles[`${leg}Lower`][0]]);

test('his legs keep time with the ground', () => {
  for (const [move, speed] of [['trot', 2.5], ['cross', 1.5], ['run', 3.5]]) {
    const walk = (step) => {
      const moves = createMoves();
      const seen = [];
      for (let i = 0; i <= 0.8 / step + 1e-9; i += 1) {
        const look = { ...example(move), ...from(him, 0, i * step * speed) };
        const body = stepMoves(moves, look, i === 0 ? 0 : step);
        if (Math.abs(i * step * 30 - Math.round(i * step * 30)) < 1e-9) seen.push([...legsOf(body), body.hipsAt[1]]);
      }
      return { moves, seen };
    };
    const [quick, slow] = [walk(1 / 120), walk(1 / 30)];
    assert.equal(quick.seen.length, slow.seen.length);
    quick.seen.forEach((angles, i) => angles.forEach((angle, j) => near(angle, slow.seen[i][j])));
    // Each leg has swung both ways.
    for (const leg of [0, 2, 4, 6]) {
      const swing = slow.seen.map((angles) => degrees(angles[leg]));
      assert.ok(Math.max(...swing) - Math.min(...swing) > 40, `${move}: a leg hardly moves`);
    }
    const still = { ...example(move), ...from(him, 0, 0.8 * speed) };
    const stopped = legsOf(stepMoves(slow.moves, still, frame));
    for (let i = 0; i < 20; i += 1) assert.deepEqual(legsOf(stepMoves(slow.moves, still, frame)), stopped);
  }
});

test('front and back legs swing opposite ways on each side', () => {
  const moves = createMoves();
  stepMoves(moves, { ...example('trot') }, frame);
  const rest = legsOf(poses.trot);
  const quarter = { ...example('trot'), ...from(him, 0, tuning.trotStride / 4) };
  const swing = legsOf(stepMoves(moves, quarter, frame)).map((angle, i) => angle - rest[i]);
  assert.ok(Math.abs(swing[0]) > radians(20));
  near(swing[2], -swing[0]);
  near(swing[4], -swing[0]);
  near(swing[6], swing[0]);
});

test('on the move, his paws neither sink nor float', () => {
  for (const [move, speed] of [['trot', 2.5], ['strut', 2.5], ['cross', 1.5], ['carry', 2.5], ['run', 3.5]]) {
    const moves = createMoves();
    for (let i = 0; i < 40; i += 1) {
      const body = stepMoves(moves, { ...example(move), ...from(him, 0, i * speed / 60) }, frame);
      const lowest = Math.min(...posed(body).points.map(({ y }) => y));
      assert.ok(Math.abs(lowest) <= 0.02, `${move}: ${lowest}`);
    }
  }
});

const pairs = [
  'squeeze trot', 'squeeze carry', 'trot stare', 'carry stare', 'stare cross', 'cross strut', 'stare push',
  'push strut', 'trot sit', 'sit strut', 'strut trot', 'strut look back', 'run look back', 'look back squeeze',
  'trot run', 'carry run', 'stare run', 'cross run', 'push run', 'sit run', 'strut run', 'look back run',
  'sit hop', 'hop trot', 'hop run', 'hop strut', 'trot hop', 'hop sit', 'sit trot',
].map((pair) => pair.match(/^(look back|\w+) (.+)$/).slice(1));

const anglesOf = ({ angles, pupils, hipsAt, squash }) => [
  ...Object.values(angles).flat(), pupils.turn, pupils.nod, ...hipsAt, ...squash,
];

test('one movement flows into the next', () => {
  for (const [before, after] of pairs) {
    const start = { ...example(before), ...him };
    const { moves, body: old } = settled(start);
    // In the same spot and turned the same way, so that only the movement changes.
    const look = { ...example(after), ...him, heading: start.heading };
    // A stare starts with both paws on the floor, and only ends with one on the cup.
    if (after === 'stare') look.paw = 0;
    const target = anglesOf(settled(look).body);
    const was = anglesOf(old);
    const soon = anglesOf(stepMoves(moves, look, frame));
    let changes = 0;
    target.forEach((angle, i) => {
      if (Math.abs(angle - was[i]) < 0.02) return;
      changes += 1;
      const part = (soon[i] - was[i]) / (angle - was[i]);
      // Lifting his paws may move his hips a hair the other way first.
      assert.ok(Math.abs(part) < 0.35, `${before} to ${after}: ${part} of the way at once`);
    });
    assert.ok(changes > 0, `${before} to ${after} changed nothing`);
    for (let i = 0; i < 8; i += 1) stepMoves(moves, look, frame);
    anglesOf(stepMoves(moves, look, 0)).forEach((angle, i) => {
      assert.ok(Math.abs(angle - target[i]) < 1e-6, `${before} to ${after}: not there yet`);
    });
  }
});

test('looking elsewhere flows too', () => {
  const left = { ...from(him, -1, 3), height: 0.45 };
  const right = { ...from(him, 1, 3), height: 0.45 };
  const look = { ...example('cross'), heading: 0 };
  const { moves, body } = settled({ ...look, looking: 'away left', headTo: left, eyesOn: left });
  const other = { ...look, looking: 'away right', headTo: right, eyesOn: right };
  const { body: target } = settled(other);
  const turn = (each) => each.angles.head[1];
  const soon = stepMoves(moves, other, frame);
  near(turn(soon), turn(body) + (turn(target) - turn(body)) / 9);
  // A second change starts the time again.
  stepMoves(moves, { ...other, looking: 'ahead', headTo: null, eyesOn: null }, frame);
  for (let i = 0; i < 8; i += 1) stepMoves(moves, other, frame);
  assert.ok(Math.abs(turn(stepMoves(moves, other, 0)) - turn(target)) > 1e-6);
  near(turn(stepMoves(moves, other, frame)), turn(target));
});

test('his body turns the short way round', () => {
  const look = example('trot');
  const { moves } = settled({ ...look, heading: radians(170) });
  const turned = { ...look, heading: radians(-170) };
  const first = stepMoves(moves, turned, tuning.bodyTurnTime).heading;
  near(degrees(first), 170 + 20 * (1 - Math.exp(-1)));
  // Spun right round many times, he still does not whirl.
  const spun = stepMoves(moves, { ...look, heading: radians(-170 + 3600) }, tuning.bodyTurnTime).heading;
  near(degrees(spun), 170 + 20 * (1 - Math.exp(-2)));
});

test('a step of no time changes nothing', () => {
  for (const move of Object.keys(examples)) {
    for (const earlier of ['look back', move]) {
      const { moves } = settled(example(earlier));
      const look = { ...example(move), ...from(him, 0, 0.13) };
      const body = stepMoves(moves, look, frame);
      for (let i = 0; i < 100; i += 1) assert.deepEqual(stepMoves(moves, look, 0), body, move);
    }
  }
});

test('he starts afresh when he comes out', () => {
  const { moves } = settled({ ...example('sit'), heading: 2, blue: true, lids: 0.45 });
  assert.equal(stepMoves(moves, null, frame), null);
  const look = example('squeeze');
  const { body } = settled(look);
  assert.deepEqual(stepMoves(moves, look, frame), body);
  assert.deepEqual(stepMoves(createMoves(), look, frame), body);
  // His new night has not used up the first metre of a strut.
  const strutting = createMoves();
  const strut = example('strut');
  for (const metres of [0, 0.6, 1.2]) stepMoves(strutting, { ...strut, ...from(him, 0, metres) }, frame);
  stepMoves(strutting, null, frame);
  assert.deepEqual(stepMoves(strutting, strut, frame), stepMoves(createMoves(), strut, frame));
});

test('his nose is in the air for the first metre', () => {
  const moves = createMoves();
  const nods = [0, 0.5, 0.98, 1.04, 1.3, 1.6].map((metres) => {
    const look = { ...example('strut'), ...from(him, 0, metres) };
    return stepMoves(moves, look, metres === 1.04 ? frame : 0.15).angles.head[0];
  });
  nods.slice(0, 3).forEach((nod) => near(nod, nose.up));
  assert.ok(nods[3] > nose.up && nods[3] < nose.up + (nose.usual - nose.up) / 5, 'his nose dropped at once');
  nods.slice(4).forEach((nod) => near(nod, nose.usual));
});

test('each time he leaves, his nose goes up again', () => {
  const moves = createMoves();
  const strut = example('strut');
  for (const metres of [0, 0.8, 1.6]) stepMoves(moves, { ...strut, ...from(him, 0, metres) }, 0.2);
  const there = from(him, 0, 1.6);
  stepMoves(moves, { ...example('sit'), ...there }, 0.2);
  near(stepMoves(moves, { ...strut, ...there }, 0.2).angles.head[0], nose.up);
});

test('his head stays level however his body leans', () => {
  for (const [move, nod] of [['carry', nose.carry], ['push', nose.usual], ['hop', nose.up]]) {
    const look = { ...example(move), reaching: move === 'push' ? 'popcorn' : null, headTo: null, eyesOn: null };
    const [{ points }] = posed(settled(look).body).eyes;
    near(Math.asin(points.y), -nod);
  }
});

test('he hops nose first, up or down', () => {
  const nod = (raccoon) => {
    const { eyes } = posed(stepMoves(createMoves(), lookOf(raccoon, south), frame));
    return degrees(Math.asin(eyes[0].points.y));
  };
  const top = { ...him, height: tuning.machineHeight };
  assert.ok(nod({ doing: 'hopping up', timeLeft: 0.4, place: top }) > 5);
  assert.ok(nod({ doing: 'hopping down', ...top, timeLeft: 0.4 }) < -5);
  // He is lower by the end of his hop, but still on his way down.
  const moves = createMoves();
  const nods = [];
  play(moves, { doing: 'hopping down', ...top, timeLeft: 0.5 }, standing(0, 2), 0.5, (body) => nods.push(body.angles.head[0]));
  assert.ok(nods.every((each) => each > 0));
  // His front paws lead, so he tips the way he is going.
  const tips = (raccoon) => stepMoves(createMoves(), lookOf(raccoon, south), frame).angles.hips[0];
  assert.ok(tips({ doing: 'hopping up', timeLeft: 0.25, place: top }) < -radians(10));
  assert.ok(tips({ doing: 'hopping down', ...top, timeLeft: 0.26 }) > radians(10));
});

test('his eyes follow the lights', () => {
  const look = { ...example('sit'), eyes: 0.3, lids: 0.2, blue: true, bigEyes: false };
  const moves = createMoves();
  const seen = ({ eyes, lids, blue, eyeWidth }) => ({ eyes, lids, blue, eyeWidth });
  assert.deepEqual(seen(stepMoves(moves, look, frame)), { eyes: 0.3, lids: 0.2, blue: true, eyeWidth: 0.04 });
  const dark = { ...look, eyes: 1, lids: 0, bigEyes: true };
  assert.deepEqual(seen(stepMoves(moves, dark, frame)), { eyes: 1, lids: 0, blue: true, eyeWidth: 0.065 });
});

test('he is drawn on top of the machine', () => {
  const look = { ...example('sit'), height: 1.9, setBack: { x: 0.1, y: -0.3 } };
  const { x, y, height } = stepMoves(createMoves(), look, frame);
  near(x, look.x + 0.1);
  near(y, look.y - 0.3);
  assert.equal(height, 1.9);
});

// Where a cup's middle is ahead of him, and how far up its base and its rim are.
function carriedCup(kind) {
  const [cup] = raccoonLook(raccoonAt({ doing: 'going', carrying: kind }), from(him, 1, 3), floor).items;
  return { ahead: him.y - cup.y, base: cup.height, rim: cup.height + cups[kind].height };
}

test('he carries the popcorn by its rim, in his teeth and not through his chin', () => {
  const { ahead, base, rim } = carriedCup('popcorn');
  const nearRim = ahead - cups.popcorn.rim;
  // Under the front of his muzzle, in his file's units.
  const underLip = new Vector3(0, 2.12, 2.32);
  const fileSpots = Array.from({ length: model.points.length / 3 }, (_, i) => new Vector3().fromArray(model.points, i * 3));
  const away = fileSpots.map((at) => at.distanceTo(underLip));
  const teeth = away.indexOf(Math.min(...away));

  const moves = createMoves();
  const gaps = [];
  // Three whole steps, because he springs as he trots and the bucket does not.
  for (let i = 0; i <= 36; i += 1) {
    const y = him.y - i * tuning.trotStride / 12;
    const body = stepMoves(moves, lookOf({ doing: 'going', carrying: 'popcorn', x: him.x, y }, from(him, 1, 3)), frame);
    const { points } = posed(body);
    const past = y - points[teeth].z - nearRim;
    assert.ok(Math.abs(past) <= 0.015, `his teeth are ${past} past the rim`);
    gaps.push(points[teeth].y - rim);
    // The rim is where the bucket is widest, so nothing below it may come this near.
    const inBucket = points.filter((point) => point.y > base && point.y < rim - 0.015
      && Math.hypot(point.x - him.x, point.z - (y - ahead)) < cups.popcorn.rim);
    assert.equal(inBucket.length, 0, `${inBucket.length} points of him in the bucket at picture ${i}`);
  }
  assert.ok(Math.min(...gaps) <= 0, `his teeth never touch it, and are ${Math.min(...gaps)} above`);
  assert.ok(Math.max(...gaps) < 0.02, `his teeth are ${Math.max(...gaps)} above it`);
  assert.ok(Math.min(...gaps) > -0.02, `the rim is ${-Math.min(...gaps)} up his nose`);
});

test('he carries the drink where he always has', () => {
  const { ahead, base } = carriedCup('drink');
  near(ahead, 0.3);
  near(base, 0.2);
});
