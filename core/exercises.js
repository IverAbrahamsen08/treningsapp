// Exercise library: name, how-to (from the plan's exercise library where it exists) and videos.
// ig = Instagram reel id (videos Iver sent), yt = YouTube id.
const ig = (id, by) => ({ src: 'ig', id, by });
const yt = (id, by = 'YouTube') => ({ src: 'yt', id, by });

const TONY = ig('Dd-EczNDxBy', 'tonygrecotg');
const REPS = ig('DdjWKibzDvB', 'repsnrunsss');
const JSH = ig('DfItGDeP4a9', 'jsh.exe');
const MALO = ig('DbloY7hxXNO', 'malofitness_');
const BACK = ig('DfD-6n6h3fQ', 'lowbackstrom');

export const EXERCISES = {
  'pogo': { name: 'Pogo hops', how: 'Small, quick hops on your toes with nearly straight knees. Short ground contact.', videos: [yt('PdhY2bCMJgQ')] },
  'sl-pogo': { name: 'Single-leg pogo', how: 'Pogo hops on one leg. Stiff ankle, quick and quiet contacts.', videos: [yt('Yq75-6SUn7A')] },
  'broad-jump': { name: 'Broad jump', how: 'Swing the arms, jump forward as far as you can and stick a soft, quiet landing. "Continuous" = go straight into the next jump.', videos: [yt('m6fIMf48OR0')] },
  'lateral-hop': { name: 'Lateral hop', how: 'Hop sideways and stick the landing. "Single-leg": on one leg. "Continuous": go straight back without pausing.', videos: [yt('mDveyrB34g8')] },
  'split-jump': { name: 'Split jumps', how: 'From a lunge, jump straight up and land back in the same lunge, absorbing the landing.', videos: [yt('yncmjpwl_9g')] },
  'cmj': { name: 'Continuous CMJ', how: 'Jump straight up with an arm swing, land softly and go straight back up.', videos: [yt('A6QgLSAuZH8')] },
  'drop-landing': { name: 'Drop landing from bench', how: 'Step off the bench and land on both feet in a stable half squat. Freeze the landing.', videos: [yt('wV3ozV9mcgo'), TONY] },
  'depth-jump': { name: 'Depth jump', how: 'Step off the bench, land on both feet and jump straight up as fast as possible.', videos: [yt('qHt7MmlCGRY'), TONY] },
  'forward-hop': { name: 'Single-leg forward hop', how: 'Hop forward on one leg and stick the landing before the next rep.', videos: [yt('m6fIMf48OR0')] },
  'bounds': { name: 'Bounds', how: 'Exaggerated running strides: push off hard, drive the knee, long flight time.', videos: [yt('oEQVVlMR-iU')] },
  'step-up': { name: 'Fast dumbbell step-up', how: 'Foot on the bench, drive up as fast as you can, slow on the way down.', videos: [yt('1ylThQAB9UI')] },
  'backpack-step-up': { name: 'Backpack step-up', how: 'Step-up with the ruck backpack on (same weight as Saturday). Controlled up and down.', videos: [yt('1ylThQAB9UI')] },
  'bss': { name: 'Bulgarian split squat', how: 'Rear foot on the bench, 3 s down, drive up.', videos: [REPS] },
  'sl-rdl': { name: 'Single-leg Romanian deadlift', how: 'Hips back, straight back, slow and controlled.', videos: [REPS, JSH] },
  'nordics': { name: 'Nordics', how: 'Knees on a cushion, feet hooked under the sofa/bench. Lower as slowly as you can with a straight body, catch yourself with your hands, push back up.', videos: [yt('lKYSDpJG82c')] },
  'copenhagen': { name: 'Copenhagen plank', how: 'L1: side plank on the elbow, top knee on the bench. L2: inside of the top foot on the bench. L3: foot on the bench, lower the hip to the floor and lift it back up, slow tempo.', videos: [JSH, yt('1NNqUQvMYGc')] },
  'calf-raise': { name: 'Single-leg calf raise', how: 'On a step, straight knee, all the way down and all the way up.', videos: [REPS, JSH] },
  'tibialis': { name: 'Tibialis raise', how: 'Back against the wall, heels a bit forward, lift your toes.', videos: [REPS] },
  'hanging-knee': { name: 'Hanging knee raise', how: 'Dead hang, pull the knees up towards the chest without swinging.', videos: [yt('cLVIVFUnHb8')] },
  'hanging-leg': { name: 'Hanging straight-leg raise', how: 'Dead hang, lift straight legs to hip height or higher without swinging.', videos: [yt('cLVIVFUnHb8')] },
  'pullup': { name: 'Pull-ups', how: 'Full hang to chin over the bar. Sets at a % of your latest max test.', videos: [yt('4oM5GCikVqw')] },
  'pullup-test': { name: 'Max pull-up test', how: 'Fresh, after the warm-up: as many strict reps as possible. Log the number — it sets your % targets.', videos: [yt('4oM5GCikVqw')] },
  'pullup-explosive': { name: 'Explosive pull-ups', how: 'Pull as fast as you can, aiming the chest to the bar. Controlled down.', videos: [yt('f69g4QA0aUo')] },
  'pullup-negative': { name: 'Negative pull-ups', how: 'Jump or step to the top, lower yourself slowly (5 s).', videos: [yt('bn76WhQQMlI')] },
  'pullup-weighted': { name: 'Weighted pull-ups', how: 'Dumbbell held between the feet. Strict reps, glutes and abs tight.', videos: [yt('dntiFx5q22A')] },
  'chinup': { name: 'Chin-ups', how: 'Palms facing you, shoulder-width grip. Stop with 2 reps in reserve.', videos: [yt('KdZ-JGIwG-M')] },
  'db-bench': { name: 'Dumbbell bench press, neutral grip', how: 'Palms facing each other, shoulder blades pulled together, lower to the chest and press up.', videos: [yt('Lj57a6xk7l0')], alts: ['barbell-bench'] },
  'barbell-bench': { name: 'Barbell bench press', mode: 'kg-reps', how: 'Shoulder blades pulled together, feet planted, lower the bar to the chest and press up. Log the total weight including the bar.', videos: [] },
  'db-row': { name: 'One-arm dumbbell row', how: 'Hand and knee on the bench, flat back, pull the dumbbell towards the hip.', videos: [yt('pYcpY20QaE8')] },
  'iyt': { name: 'IYTs', how: 'Chest on the bench, lift straight arms in I, Y and T shapes with thumbs up.', videos: [MALO] },
  'serratus': { name: 'Weighted serratus press', how: 'On your back with straight arms, push the dumbbells towards the ceiling by lifting the shoulder blades off the floor.', videos: [yt('Mm30xvuvxMw'), yt('Bd4TFRqgsrI')] },
  'ext-rot': { name: 'Weighted external rotation', how: 'Side-lying, elbow tucked to your side, rotate the forearm up.', videos: [yt('3XLT7kpMzcM')] },
  'side-plank': { name: 'Side plank', how: 'Elbow under the shoulder, body in a straight line, hips up.', videos: [yt('7Zat7RFY52Y')] },
  'dead-bug': { name: 'Dead bug', how: 'On your back, knees at 90°, arms up. Lower opposite arm and leg while the lower back stays pressed to the floor.', videos: [yt('g_BYB0R-4Ws')] },
  'db-swing': { name: 'Dumbbell swing', how: 'Hinge at the hips, hike the dumbbell back, snap the hips forward. Arms just guide it.', videos: [yt('PzsvvYd4pyE')] },
  'back-hold': { name: 'Back hold (level 1)', how: 'Face down, hips at the end of the bench, feet hooked. Hold the upper body straight in line with the legs, like a reverse plank.', videos: [BACK] },
  'back-hold-sl': { name: 'Single-leg back hold (level 2)', how: 'As level 1 with one leg hooked and the other free. Don\'t let your body twist.', videos: [BACK] },
  'back-ext': { name: 'Back extension (level 3)', how: 'Reps: short range first, then full range down and up.', videos: [BACK] },
  'wall-sit': { name: 'Wall sit', how: 'Back against the wall, 90° at the knees.', videos: [yt('6caT9GsL4TA')] },
  'ankle-hold': { name: 'Split-stance ankle hold', how: 'Front foot on a step, heel raised, knees bent in a split stance. Hold.', videos: [ig('DehCvPUCTo5', 'itsrwebby')] },
  'hip-flexor': { name: 'Hip flexor raises', how: 'Standing knee raise with a hold, seated straight-leg raise, scissors — as the target says.', videos: [ig('DeNTRJDx2UW', 'chrisryanfitness')] },
  'outer-hip': { name: 'Outer hip drop set (90/90)', how: 'In 90/90: 1) lift the back foot (knee down), 2) lift knee and foot, 3) extend the leg out. Hold each position.', videos: [ig('Dd1ZVZeO4v6', 'lowbackstrom')] },
  'suitcase': { name: 'Suitcase carry', how: 'Heavy dumbbell in one hand, walk tall without leaning to the side.', videos: [yt('vWg3FnVkYWI')] },
};

export const WARMUPS = {
  A: {
    name: 'Warm-up A – lower body and jumps',
    videos: [ig('DYv_tMItP5m', 'oj__fit'), ig('DYWdvE5up6B', 'lowbackability'), ig('DfCAhLqOcEo', 'brayllln')],
    items: [
      ['Jumping jacks', '30 s'], ['Leg swings front/back and side to side', '10 per leg each way'],
      ['Knee to chest (standing)', '10 per leg'], ['Squat to toe touch', '10'],
      ['Hip flexor/hamstring flow', '10 per side'], ['Side lunges', '10 per side'],
      ['Leg sweeps', '10 per side'], ['Hip CARs on all fours', '3 each way per leg'],
      ['Knee drives with mini band', '2×10 per leg'], ['Lateral band walk', '2×10 each way'],
      ['Ramp-up: 10 easy pogo hops + 2 light sets of the first jump', ''],
    ],
  },
  B: {
    name: 'Warm-up B – upper body and shoulders',
    videos: [ig('DbDwqvUkd9L', 'adamgodrosi'), ig('DYo8C0WMwtS', 'igor.system'), MALO],
    items: [
      ['Jumping jacks or skipping rope', '2 min'], ['Wrist circles kneeling, 4 hand positions', '5 each way per position'],
      ['Palm pulses', '10'], ['Prone shoulder flow (4 parts)', '5 per part'], ['Floor slides', '10'],
      ['Scapula push-ups', '2×10'], ['Band pull-aparts', '15'], ['Dead hang from the bar', '20–30 s'],
      ['2 light warm-up sets of the first exercise', ''],
    ],
  },
  C: {
    name: 'Warm-up C – hips and back',
    videos: [ig('DYWdvE5up6B', 'lowbackability'), ig('DfCAhLqOcEo', 'brayllln'), ig('Dd_ZXvMtSG0', 'trey.unbroken')],
    items: [
      ['High knees / jumping jacks', '2 min'], ['Hip CARs on all fours', '3 each way per leg'],
      ['Fire hydrants with mini band', '10 per leg'], ['Cat–cow', '8'], ['Glute bridge', '10'],
      ['Dumbbell side bend', '8 per side, light'], ['Jefferson curl (only when the back feels calm)', '1×8, 4–8 kg'],
      ['Leg swings front/back', '10 per leg'],
    ],
  },
};

export const videoUrl = (v) => v.src === 'ig'
  ? `https://www.instagram.com/reel/${v.id}/`
  : `https://www.youtube.com/watch?v=${v.id}`;
export const embedUrl = (v) => v.src === 'ig'
  ? `https://www.instagram.com/reel/${v.id}/embed/`
  : `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&playsinline=1`;
