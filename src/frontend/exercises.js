// Kettlebell catalog. A break is one workout: a circuit with one move from
// each slot below, done straight through, rested, and repeated for a few
// rounds. Each slot has a few variations so consecutive breaks differ.
//
// Each entry: id, slot, name/cues {en, pt}, amount (reps), perSide, hold
// ('R' = bell in the near hand, '2' = both hands, none = bodyweight) and the
// rig keyframes. Frames: { p: pose, d: move ms to the next frame, hold?: ms }.
// Pose angles: 0 down, 90 forward, 180 up, -90 back (see rig.js).

import { pose } from './rig.js';

// The circuit, in order: pull, ballistic, hinge, legs, arms, chest, core, push.
export const SLOTS = ['row', 'clean', 'swing', 'squat', 'biceps', 'triceps', 'chest', 'core', 'push'];

// ── shared poses ────────────────────────────────────────────────────────────

const stand = (o = {}) => pose(o);
const hinge = (o = {}) => pose({ t: 102, lR: [18, 26], lL: [14, 26], aR: [0, 0], aL: [-2, 0], ...o });
const squat = (o = {}) => pose({ t: 150, lR: [84, 114], lL: [80, 112], ...o });
// on the back, knees up, feet flat; t = -90 puts the head behind the hips
const supine = (o = {}) => pose({ t: -90, h: 0, lR: [135, 135], lL: [131, 131], fR: 90, fL: 90, ...o });
const plank = (o = {}) => pose({ t: 114, lR: [-66, 0], lL: [-66, 0], fR: 24, fL: 24, aR: [0, 0], aL: [2, 0], h: -10, ...o });
const pushBottom = (o = {}) => pose({ t: 102, lR: [-78, 0], lL: [-78, 0], fR: 12, fL: 12, aR: [-78, 78], aL: [-76, 76], h: -10, ...o });

const GOBLET = { aR: [24, 150], aL: [20, 150] };          // bell held at the chest
const SWING_LOW = { t: 112, lR: [26, 40], lL: [22, 40] };  // hiked between the legs
const RACK = { aR: [22, 150], kb: -25 };                   // bell resting on the forearm
const LOCKOUT = { aR: [176, 2], kb: -80 };                 // bell behind the wrist overhead
const FREE = { aL: [-8, 14] };                             // the idle far arm

const F = (p, d, hold = 0) => ({ p, d, hold });

export const EXERCISES = [
  // ── row ───────────────────────────────────────────────────────────────────
  {
    id: 'kb-row', slot: 'row', amount: 5, perSide: true, hold: 'R',
    name: { en: 'One-arm row', pt: 'Remada unilateral' },
    cues: {
      en: ['Hinge with a flat back, free hand on the knee', 'Pull the elbow back to the hip', 'Lower slowly to a straight arm'],
      pt: ['Incline o tronco com as costas retas, mão livre no joelho', 'Puxe o cotovelo para trás, até o quadril', 'Desça devagar até estender o braço'],
    },
    frames: [
      F(hinge({ lR: [30, 44], lL: [16, 30], aL: [40, 40] }), 550, 150),
      F(hinge({ lR: [30, 44], lL: [16, 30], aL: [40, 40], aR: [-112, 112] }), 650, 250),
    ],
  },
  {
    id: 'kb-bent-row', slot: 'row', amount: 8, hold: '2',
    name: { en: 'Bent-over row', pt: 'Remada curvada' },
    cues: {
      en: ['Both hands on the handle, hips back, chest proud', 'Row the bell to the belly button', 'Keep the torso still, no jerking'],
      pt: ['As duas mãos na alça, quadril para trás, peito aberto', 'Puxe o kettlebell até o umbigo', 'Mantenha o tronco parado, sem dar tranco'],
    },
    frames: [
      F(hinge({ t: 106, lR: [30, 44], lL: [26, 44], aR: [4, 0], aL: [0, 0] }), 550, 150),
      F(hinge({ t: 106, lR: [30, 44], lL: [26, 44], aR: [-100, 104], aL: [-104, 104] }), 650, 250),
    ],
  },
  {
    id: 'kb-high-pull', slot: 'row', amount: 5, perSide: true, hold: 'R',
    name: { en: 'High pull', pt: 'Puxada alta' },
    cues: {
      en: ['Hike the bell back like a swing', 'Snap the hips and pull the elbow high and back', 'Bell stays close; let it fall back into the next rep'],
      pt: ['Leve o kettlebell para trás como no swing', 'Estenda o quadril e puxe o cotovelo alto e para trás', 'O kettlebell fica perto do corpo; deixe-o cair para a próxima'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-26, 0], kb: -26, aL: [-30, 20] }), 450, 80),
      F(stand({ aR: [-100, 150], sR: 0.8, ...FREE }), 450, 200),
      F(stand({ aR: [10, 10], ...FREE }), 450),
    ],
  },

  // ── clean ─────────────────────────────────────────────────────────────────
  {
    id: 'kb-clean', slot: 'clean', amount: 5, perSide: true, hold: 'R',
    name: { en: 'Single-arm clean', pt: 'Clean unilateral' },
    cues: {
      en: ['Hike the bell back between the legs', 'Drive the hips and keep the elbow tight to the ribs', 'Land it softly in the rack, wrist straight'],
      pt: ['Leve o kettlebell para trás entre as pernas', 'Estenda o quadril com o cotovelo colado às costelas', 'Encaixe suave no peito, punho reto'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-26, 0], kb: -26, aL: [-30, 20] }), 380, 80),
      F(stand({ aR: [14, 70], kb: 30, ...FREE }), 260),
      F(stand({ ...RACK, ...FREE }), 600, 350),
      F(stand({ aR: [6, 10], ...FREE }), 500),
    ],
  },
  {
    id: 'kb-clean-press', slot: 'clean', amount: 5, perSide: true, hold: 'R',
    name: { en: 'Clean & press', pt: 'Clean e desenvolvimento' },
    cues: {
      en: ['Clean the bell to the rack', 'Brace and press it straight overhead', 'Back to the rack, then let it drop into the hike'],
      pt: ['Faça o clean até o peito', 'Contraia o abdômen e empurre o kettlebell acima da cabeça', 'Volte ao peito e deixe cair para a próxima'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-26, 0], kb: -26, aL: [-30, 20] }), 380, 80),
      F(stand({ aR: [14, 70], kb: 30, ...FREE }), 260),
      F(stand({ ...RACK, ...FREE }), 600, 150),
      F(stand({ ...LOCKOUT, ...FREE }), 600, 300),
      F(stand({ ...RACK, ...FREE }), 450),
      F(stand({ aR: [6, 10], ...FREE }), 500),
    ],
  },
  {
    id: 'kb-snatch', slot: 'clean', amount: 5, perSide: true, hold: 'R',
    name: { en: 'Snatch', pt: 'Arranco (snatch)' },
    cues: {
      en: ['Hike it back hard', 'Drive the hips and let the bell float up close to the body', 'Punch through at the top and lock the elbow'],
      pt: ['Leve o kettlebell para trás com força', 'Estenda o quadril e deixe-o subir rente ao corpo', 'Soque para cima no final e trave o cotovelo'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-26, 0], kb: -26, aL: [-30, 20] }), 380, 80),
      F(stand({ aR: [100, 60], kb: 140, ...FREE }), 300),
      F(stand({ ...LOCKOUT, ...FREE }), 700, 300),
      F(stand({ aR: [70, 0], kb: 70, ...FREE }), 380),
    ],
  },

  // ── swing / hinge ─────────────────────────────────────────────────────────
  {
    id: 'kb-swing', slot: 'swing', amount: 5, hold: '2',
    name: { en: 'Swing', pt: 'Swing' },
    cues: {
      en: ['Hike the bell back high between the legs', 'Snap the hips forward, glutes tight', 'Arms are ropes: the bell floats to chest height'],
      pt: ['Leve o kettlebell para trás, alto entre as pernas', 'Projete o quadril para frente, glúteos contraídos', 'Braços soltos: o kettlebell sobe até a altura do peito'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-24, 0], aL: [-26, 0], kb: -25 }), 550, 60),
      F(stand({ aR: [88, 0], aL: [86, 0], kb: 87 }), 550, 80),
    ],
  },
  {
    id: 'kb-swing-1', slot: 'swing', amount: 5, perSide: true, hold: 'R',
    name: { en: 'One-arm swing', pt: 'Swing unilateral' },
    cues: {
      en: ['Same hinge as the two-hand swing', 'Keep the shoulder packed, do not let it rotate', 'Free arm swings along for balance'],
      pt: ['Mesmo movimento do swing com as duas mãos', 'Ombro firme, sem deixar o tronco girar', 'O braço livre acompanha para equilibrar'],
    },
    frames: [
      F(hinge({ ...SWING_LOW, aR: [-24, 0], kb: -24, aL: [-40, 10] }), 550, 60),
      F(stand({ aR: [88, 0], kb: 88, aL: [60, 10] }), 550, 80),
    ],
  },
  {
    id: 'kb-deadlift', slot: 'swing', amount: 8, hold: '2',
    name: { en: 'Deadlift', pt: 'Levantamento terra' },
    cues: {
      en: ['Bell between the feet, hips back, flat back', 'Push the floor away and stand tall', 'Lower it by pushing the hips back again'],
      pt: ['Kettlebell entre os pés, quadril para trás, costas retas', 'Empurre o chão e suba até ficar ereto', 'Desça levando o quadril para trás de novo'],
    },
    frames: [
      F(stand({ aR: [4, 0], aL: [0, 0] }), 800, 250),
      F(hinge({ t: 118, lR: [44, 70], lL: [40, 70], aR: [4, 0], aL: [0, 0] }), 700, 150),
    ],
  },

  // ── squat ─────────────────────────────────────────────────────────────────
  {
    id: 'goblet-squat', slot: 'squat', amount: 10, hold: '2',
    name: { en: 'Goblet squat', pt: 'Agachamento goblet' },
    cues: {
      en: ['Bell at the chest, elbows pointing down', 'Sit between the heels, chest up', 'Drive through the whole foot to stand'],
      pt: ['Kettlebell no peito, cotovelos apontando para baixo', 'Sente entre os calcanhares, peito aberto', 'Suba empurrando o chão com o pé inteiro'],
    },
    frames: [
      F(stand(GOBLET), 800, 150),
      F(squat({ aR: [52, 128], aL: [48, 128] }), 700, 200),
    ],
  },
  {
    id: 'goblet-lunge', slot: 'squat', amount: 5, perSide: true, hold: '2',
    name: { en: 'Goblet reverse lunge', pt: 'Afundo reverso goblet' },
    cues: {
      en: ['Bell at the chest, step back', 'Drop the back knee toward the floor', 'Front shin stays vertical, push back up'],
      pt: ['Kettlebell no peito, dê um passo para trás', 'Desça o joelho de trás em direção ao chão', 'Canela da frente na vertical, volte empurrando'],
    },
    frames: [
      F(stand(GOBLET), 750, 150),
      F(pose({ t: 178, lR: [80, 80], lL: [-8, 86], fL: 18, ...GOBLET }), 750, 200),
    ],
  },
  {
    id: 'goblet-squat-press', slot: 'squat', amount: 6, hold: '2',
    name: { en: 'Goblet squat + press', pt: 'Agachamento goblet + desenvolvimento' },
    cues: {
      en: ['Goblet squat with the bell at the chest', 'Stand up and press it overhead', 'Bring it back to the chest before the next rep'],
      pt: ['Agachamento goblet com o kettlebell no peito', 'Suba e empurre o kettlebell acima da cabeça', 'Traga de volta ao peito antes da próxima'],
    },
    frames: [
      F(stand(GOBLET), 700, 100),
      F(squat({ aR: [52, 128], aL: [48, 128] }), 600, 150),
      F(stand(GOBLET), 450),
      F(stand({ aR: [174, 4], aL: [172, 4] }), 600, 250),
    ],
  },

  // ── biceps ────────────────────────────────────────────────────────────────
  {
    id: 'kb-curl', slot: 'biceps', amount: 5, hold: '2',
    name: { en: 'Biceps curl', pt: 'Rosca bíceps' },
    cues: {
      en: ['Hold the bell by the horns', 'Elbows pinned to the sides', 'Curl up, lower in two counts'],
      pt: ['Segure o kettlebell pelas laterais da alça', 'Cotovelos colados ao corpo', 'Suba e desça contando dois tempos'],
    },
    frames: [
      F(stand({ aR: [4, 10], aL: [0, 10] }), 650, 150),
      F(stand({ aR: [8, 140], aL: [4, 140] }), 800, 250),
    ],
  },
  {
    id: 'kb-hammer-curl', slot: 'biceps', amount: 5, perSide: true, hold: 'R',
    name: { en: 'One-arm hammer curl', pt: 'Rosca martelo unilateral' },
    cues: {
      en: ['Bell by the handle, palm facing in', 'Curl without swinging the torso', 'Squeeze at the top, lower slowly'],
      pt: ['Kettlebell pela alça, palma voltada para dentro', 'Suba sem balançar o tronco', 'Contraia no alto e desça devagar'],
    },
    frames: [
      F(stand({ aR: [4, 8], ...FREE }), 650, 150),
      F(stand({ aR: [8, 140], ...FREE }), 800, 250),
    ],
  },

  // ── triceps ───────────────────────────────────────────────────────────────
  {
    id: 'kb-tricep-ext', slot: 'triceps', amount: 5, hold: '2',
    name: { en: 'Overhead triceps extension', pt: 'Tríceps acima da cabeça' },
    cues: {
      en: ['Bell by the horns behind the head', 'Elbows point up and stay close', 'Straighten the arms, lower with control'],
      pt: ['Kettlebell pelas laterais da alça, atrás da cabeça', 'Cotovelos para cima e próximos', 'Estenda os braços e desça com controle'],
    },
    frames: [
      F(stand({ aR: [168, 162], aL: [164, 162] }), 750, 150),
      F(stand({ aR: [172, 4], aL: [170, 4] }), 750, 250),
    ],
  },
  {
    id: 'kb-skull-crusher', slot: 'triceps', amount: 5, hold: '2',
    name: { en: 'Lying triceps extension', pt: 'Tríceps testa no chão' },
    cues: {
      en: ['On your back, bell over the chest', 'Bend only the elbows, bell toward the forehead', 'Extend back up to straight arms'],
      pt: ['Deitado, kettlebell sobre o peito', 'Dobre só os cotovelos, levando-o em direção à testa', 'Estenda de volta até os braços retos'],
    },
    frames: [
      F(supine({ aR: [176, 2], aL: [174, 2], kb: 176 }), 700, 200),
      F(supine({ aR: [174, 150], aL: [172, 150], kb: 230 }), 800, 200),
    ],
  },

  // ── chest ─────────────────────────────────────────────────────────────────
  {
    id: 'kb-pullover', slot: 'chest', amount: 5, hold: '2',
    name: { en: 'Pullover', pt: 'Pullover' },
    cues: {
      en: ['On your back, bell over the chest, arms long', 'Lower it behind the head with a slight elbow bend', 'Pull it back over the chest, ribs down'],
      pt: ['Deitado, kettlebell sobre o peito, braços longos', 'Leve-o para trás da cabeça com os cotovelos levemente dobrados', 'Traga de volta sobre o peito, costelas para baixo'],
    },
    frames: [
      F(supine({ aR: [178, 10], aL: [176, 10], kb: 188 }), 900, 200),
      F(supine({ aR: [256, 14], aL: [254, 14], kb: 268 }), 900, 200),
    ],
  },
  {
    id: 'kb-floor-press', slot: 'chest', amount: 5, perSide: true, hold: 'R',
    name: { en: 'Floor press', pt: 'Supino no chão' },
    cues: {
      en: ['On your back, upper arm on the floor', 'Press the bell straight up over the shoulder', 'Lower until the elbow touches the floor'],
      pt: ['Deitado, braço apoiado no chão', 'Empurre o kettlebell para cima, alinhado ao ombro', 'Desça até o cotovelo tocar o chão'],
    },
    frames: [
      F(supine({ aR: [100, 80], aL: [100, 60], kb: 130 }), 700, 150),
      F(supine({ aR: [178, 2], aL: [100, 60], kb: 140 }), 750, 250),
    ],
  },

  // ── core ──────────────────────────────────────────────────────────────────
  {
    id: 'kb-halo', slot: 'core', amount: 10, hold: '2',
    name: { en: 'Alternating halo', pt: 'Halo alternado' },
    cues: {
      en: ['Bell upside down by the horns at the chin', 'Circle it close around the head', 'Switch direction every rep, ribs down'],
      pt: ['Kettlebell de cabeça para baixo, pelas laterais da alça, no queixo', 'Circule-o rente à cabeça', 'Troque o sentido a cada repetição, abdômen firme'],
    },
    frames: [
      F(stand({ aR: [40, 120], aL: [36, 120], kb: 180 }), 500, 100),
      F(stand({ aR: [150, 60], aL: [146, 60], sR: 0.7, sL: 0.7, kb: 180 }), 450),
      F(stand({ aR: [176, 150], aL: [172, 150], kb: 180 }), 450),
      F(stand({ aR: [150, 60], aL: [146, 60], sR: 0.7, sL: 0.7, kb: 180 }), 450),
    ],
  },
  {
    id: 'kb-situp', slot: 'core', amount: 8, hold: '2',
    name: { en: 'Sit-up with reach', pt: 'Abdominal com kettlebell' },
    cues: {
      en: ['On your back, bell held over the chest', 'Curl up and reach the bell forward', 'Roll down one vertebra at a time'],
      pt: ['Deitado, kettlebell estendido sobre o peito', 'Suba o tronco levando o kettlebell à frente', 'Desça devagar, vértebra por vértebra'],
    },
    frames: [
      F(supine({ aR: [-180, 0], aL: [-182, 0], kb: -180 }), 800, 200),
      F(supine({ t: -160, h: 10, aR: [-250, 0], aL: [-252, 0], kb: -250 }), 800, 250),
    ],
  },

  // ── push ──────────────────────────────────────────────────────────────────
  {
    id: 'pushup', slot: 'push', amount: 10,
    name: { en: 'Push-up', pt: 'Flexão' },
    cues: {
      en: ['Hands under the shoulders, body in one line', 'Lower the chest to just above the floor', 'Push the floor away, glutes tight'],
      pt: ['Mãos abaixo dos ombros, corpo alinhado', 'Desça o peito até quase tocar o chão', 'Empurre o chão, glúteos contraídos'],
    },
    anchor: 'haR',
    frames: [
      F(plank(), 600, 150),
      F(pushBottom(), 650, 150),
    ],
  },
  {
    id: 'kb-press', slot: 'push', amount: 5, perSide: true, hold: 'R',
    name: { en: 'Overhead press', pt: 'Desenvolvimento unilateral' },
    cues: {
      en: ['Start with the bell in the rack', 'Squeeze glutes and press straight up', 'Lower back to the rack with control'],
      pt: ['Comece com o kettlebell apoiado no peito', 'Contraia os glúteos e empurre para cima', 'Desça de volta ao peito com controle'],
    },
    frames: [
      F(stand({ ...RACK, ...FREE }), 700, 200),
      F(stand({ ...LOCKOUT, ...FREE }), 700, 300),
    ],
  },
  {
    id: 'pushup-wide', slot: 'push', amount: 10,
    name: { en: 'Slow push-up', pt: 'Flexão lenta' },
    cues: {
      en: ['Three counts down, one count up', 'Elbows at about 45 degrees', 'Drop to the knees if form breaks'],
      pt: ['Três tempos para descer, um para subir', 'Cotovelos a uns 45 graus do corpo', 'Apoie os joelhos se perder a postura'],
    },
    anchor: 'haR',
    frames: [
      F(plank(), 1500, 100),
      F(pushBottom(), 500, 150),
    ],
  },
];

export const byId = (id) => EXERCISES.find((e) => e.id === id);
