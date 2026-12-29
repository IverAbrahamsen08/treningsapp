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
  'drop-landing': { name: 'Drop landing from bench', how: 'Step off the bench and land on both feet in a stable half squat. Freeze the landing.', videos: [yt('wV3ozV9mcgo'), TONY], alts: ['stair-drop-landing'] },
  'depth-jump': { name: 'Depth jump', how: 'Step off the bench, land on both feet and jump straight up as fast as possible.', videos: [yt('qHt7MmlCGRY'), TONY], alts: ['stair-depth-jump'] },
  'forward-hop': { name: 'Single-leg forward hop', how: 'Hop forward on one leg and stick the landing before the next rep.', videos: [yt('m6fIMf48OR0')] },
  'bounds': { name: 'Bounds', how: 'Exaggerated running strides: push off hard, drive the knee, long flight time.', videos: [yt('oEQVVlMR-iU')] },
  'step-up': { name: 'Fast dumbbell step-up', how: 'Foot on the bench, drive up as fast as you can, slow on the way down.', videos: [yt('1ylThQAB9UI')], alts: ['stair-step-up'] },
  'backpack-step-up': { name: 'Backpack step-up', how: 'Step-up with the ruck backpack on (same weight as Saturday). Controlled up and down.', videos: [yt('1ylThQAB9UI')], alts: ['step-up', 'stair-step-up'] },
  'bss': { name: 'Bulgarian split squat', how: 'Rear foot on the bench, 3 s down, drive up.', videos: [REPS], alts: ['barbell-split-squat', 'bw-bss'] },
  'sl-rdl': { name: 'Single-leg Romanian deadlift', how: 'Hips back, straight back, slow and controlled.', videos: [REPS, JSH], alts: ['barbell-rdl', 'bw-sl-rdl'] },
  'nordics': { name: 'Nordics', how: 'Knees on a cushion, feet hooked under the sofa/bench. Lower as slowly as you can with a straight body, catch yourself with your hands, push back up.', videos: [yt('lKYSDpJG82c')], alts: ['towel-curl'] },
  'copenhagen': { name: 'Copenhagen plank', how: 'L1: side plank on the elbow, top knee on the bench. L2: inside of the top foot on the bench. L3: foot on the bench, lower the hip to the floor and lift it back up, slow tempo.', videos: [JSH, yt('1NNqUQvMYGc')], alts: ['adductor-squeeze'] },
  'calf-raise': { name: 'Single-leg calf raise', how: 'On a step, straight knee, all the way down and all the way up.', videos: [REPS, JSH], alts: ['bw-calf-raise'] },
  'tibialis': { name: 'Tibialis raise', how: 'Back against the wall, heels a bit forward, lift your toes.', videos: [REPS] },
  'hanging-knee': { name: 'Hanging knee raise', how: 'Dead hang, pull the knees up towards the chest without swinging.', videos: [yt('cLVIVFUnHb8')], alts: ['reverse-crunch'] },
  'hanging-leg': { name: 'Hanging straight-leg raise', how: 'Dead hang, lift straight legs to hip height or higher without swinging.', videos: [yt('cLVIVFUnHb8')], alts: ['lying-leg-raise'] },
  'pullup': { name: 'Pull-ups', how: 'Full hang to chin over the bar. Sets at a % of your latest max test.', videos: [yt('4oM5GCikVqw')], alts: ['table-row', 'towel-row'] },
  'pullup-test': { name: 'Max pull-up test', how: 'Fresh, after the warm-up: as many strict reps as possible. Log the number — it sets your % targets.', videos: [yt('4oM5GCikVqw')] },
  'pullup-explosive': { name: 'Explosive pull-ups', how: 'Pull as fast as you can, aiming the chest to the bar. Controlled down.', videos: [yt('f69g4QA0aUo')], alts: ['table-row-explosive'] },
  'pullup-negative': { name: 'Negative pull-ups', how: 'Jump or step to the top, lower yourself slowly (5 s).', videos: [yt('bn76WhQQMlI')], alts: ['table-row-slow'] },
  'pullup-weighted': { name: 'Weighted pull-ups', how: 'Dumbbell held between the feet. Strict reps, glutes and abs tight.', videos: [yt('dntiFx5q22A')], alts: ['table-row-feet'] },
  'chinup': { name: 'Chin-ups', how: 'Palms facing you, shoulder-width grip. Stop with 2 reps in reserve.', videos: [yt('KdZ-JGIwG-M')], alts: ['table-row-under'] },
  'db-bench': { name: 'Dumbbell bench press, neutral grip', how: 'Palms facing each other, shoulder blades pulled together, lower to the chest and press up.', videos: [yt('Lj57a6xk7l0')], alts: ['barbell-bench', 'pushup'] },
  'barbell-bench': { name: 'Barbell bench press', mode: 'kg-reps', how: 'Shoulder blades pulled together, feet planted, lower the bar to the chest and press up. Log the total weight including the bar.', videos: [] },
  'db-row': { name: 'One-arm dumbbell row', how: 'Hand and knee on the bench, flat back, pull the dumbbell towards the hip.', videos: [yt('pYcpY20QaE8')], alts: ['barbell-row', 'towel-row'] },
  'iyt': { name: 'IYTs', how: 'Chest on the bench, lift straight arms in I, Y and T shapes with thumbs up.', videos: [MALO], alts: ['iyt-floor'] },
  'serratus': { name: 'Weighted serratus press', how: 'On your back with straight arms, push the dumbbells towards the ceiling by lifting the shoulder blades off the floor.', videos: [yt('Mm30xvuvxMw'), yt('Bd4TFRqgsrI')], alts: ['pushup-plus'] },
  'ext-rot': { name: 'Weighted external rotation', how: 'Side-lying, elbow tucked to your side, rotate the forearm up.', videos: [yt('3XLT7kpMzcM')], alts: ['ext-rot-bottle'] },
  'side-plank': { name: 'Side plank', how: 'Elbow under the shoulder, body in a straight line, hips up.', videos: [yt('7Zat7RFY52Y')] },
  'dead-bug': { name: 'Dead bug', how: 'On your back, knees at 90°, arms up. Lower opposite arm and leg while the lower back stays pressed to the floor.', videos: [yt('g_BYB0R-4Ws')] },
  'db-swing': { name: 'Dumbbell swing', how: 'Hinge at the hips, hike the dumbbell back, snap the hips forward. Arms just guide it.', videos: [yt('PzsvvYd4pyE')], alts: ['backpack-swing', 'sl-hip-thrust'] },
  'back-hold': { name: 'Back hold (level 1)', how: 'Face down, hips at the end of the bench, feet hooked. Hold the upper body straight in line with the legs, like a reverse plank.', videos: [BACK], alts: ['superman'] },
  'back-hold-sl': { name: 'Single-leg back hold (level 2)', how: 'As level 1 with one leg hooked and the other free. Don\'t let your body twist.', videos: [BACK], alts: ['superman'] },
  'back-ext': { name: 'Back extension (level 3)', how: 'Reps: short range first, then full range down and up.', videos: [BACK], alts: ['floor-back-ext'] },
  'wall-sit': { name: 'Wall sit', how: 'Back against the wall, 90° at the knees.', videos: [yt('6caT9GsL4TA')] },
  'ankle-hold': { name: 'Split-stance ankle hold', how: 'Front foot on a step, heel raised, knees bent in a split stance. Hold.', videos: [ig('DehCvPUCTo5', 'itsrwebby')] },
  'hip-flexor': { name: 'Hip flexor raises', how: 'Standing knee raise with a hold, seated straight-leg raise, scissors — as the target says.', videos: [ig('DeNTRJDx2UW', 'chrisryanfitness')] },
  'outer-hip': { name: 'Outer hip drop set (90/90)', how: 'In 90/90: 1) lift the back foot (knee down), 2) lift knee and foot, 3) extend the leg out. Hold each position.', videos: [ig('Dd1ZVZeO4v6', 'lowbackstrom')] },
  'suitcase': { name: 'Suitcase carry', how: 'Heavy dumbbell in one hand, walk tall without leaning to the side.', videos: [yt('vWg3FnVkYWI')], alts: ['bag-carry', 'side-plank'] },
  // Alternatives without the plan's equipment (from the no-equipment list, plus barbell versions). reps = own dose; otherwise the plan's.
  'pushup': { name: 'Push-ups', mode: 'reps', reps: '8–20', how: 'Straight body, 3 s down, chest to the floor. Stop with 1–3 reps in reserve. Too easy: feet on a bed or chair.', videos: [] },
  'barbell-row': { name: 'Barbell row', mode: 'kg-reps', how: 'Hinge forward with a flat back, pull the bar to the lower ribs, lower with control. Log the total weight including the bar.', videos: [] },
  'towel-row': { name: 'One-arm towel row in the door', mode: 'reps', reps: '10–15', side: 'arm', how: 'Towel over the top of a closed door on the hinge side. Lean back and pull with one arm. Test the grip carefully first.', videos: [] },
  'table-row': { name: 'Table row', mode: 'reps', reps: '8–15', how: 'Lie under a sturdy table, grip the edge, body straight, pull the chest up. The flatter you lie, the harder. Check that the table cannot tip.', videos: [] },
  'table-row-explosive': { name: 'Explosive table row', mode: 'reps', how: 'Table row, pulling up as fast as you can. Controlled down.', videos: [] },
  'table-row-slow': { name: 'Slow table row (5 s down)', mode: 'reps', how: 'Table row, lowering for 5 s.', videos: [] },
  'table-row-feet': { name: 'Table row, feet on a chair', mode: 'reps', reps: '6–10', how: 'Table row with your feet up on a steady chair, so your arms carry more of your weight.', videos: [] },
  'table-row-under': { name: 'Underhand table row', mode: 'reps', reps: '6–10', how: 'Table row with your palms facing you. Stop with 2 reps in reserve.', videos: [] },
  'iyt-floor': { name: 'IYTs on the floor, no weight', mode: 'reps', how: 'Face down on the floor. Lift straight arms in I, Y and T shapes, thumbs up, and hold each for 2 s.', videos: [] },
  'pushup-plus': { name: 'Push-up plus', mode: 'reps', reps: '10–15', how: 'Push-up where you push the shoulder blades apart at the very top.', videos: [] },
  'ext-rot-bottle': { name: 'External rotation with a water bottle', mode: 'kg-reps', reps: '15–20', side: 'arm', how: 'Side-lying, elbow tucked to your side, rotate a full bottle (0.5–1.5 kg) up. Without a bottle: hold 3 s at the top.', videos: [] },
  'stair-step-up': { name: 'Fast step-up on a stair', mode: 'reps', reps: '5–6', side: 'leg', how: 'Stair or steady chair, no weight. Drive up as fast as you can, slow on the way down. Speed is the goal.', videos: [] },
  'barbell-split-squat': { name: 'Barbell split squat', mode: 'kg-reps', side: 'leg', how: 'Bar on the upper back, front foot flat, 3 s down, drive up. Rear foot on the bench only if you are steady. Log the total weight including the bar.', videos: [] },
  'bw-bss': { name: 'Bulgarian split squat, no dumbbells', mode: 'kg-reps', reps: '12–20', side: 'leg', how: 'Rear foot on a bed or chair, 3 s down, 1 s pause, drive up. Stop with 1–3 reps in reserve. Log kg if you wear a backpack.', videos: [] },
  'barbell-rdl': { name: 'Barbell Romanian deadlift', mode: 'kg-reps', how: 'Two legs, soft knees, hips back, flat back, bar close to the legs. Log the total weight including the bar.', videos: [] },
  'bw-sl-rdl': { name: 'Single-leg Romanian deadlift, no dumbbells', mode: 'kg-reps', reps: '12–15', side: 'leg', how: 'Hips back, flat back, 4 s down. Log kg if you hold a backpack in the opposite hand.', videos: [] },
  'towel-curl': { name: 'Single-leg towel leg curl', mode: 'reps', reps: '6–8', side: 'leg', how: 'On your back on a slippery floor, heel on a towel, hips up. Slide the heel out for 3 s, pull it back in.', videos: [] },
  'adductor-squeeze': { name: 'Adductor squeeze', mode: 'secs', secs: 30, how: 'On your back, knees bent, squeeze a ball or firm pillow between the knees and hold. Easier than the Copenhagen plank, so do that on a sofa or bed edge if you can.', videos: [] },
  'bw-calf-raise': { name: 'Slow single-leg calf raise, no weight', mode: 'reps', reps: '15–25', side: 'leg', how: 'On a stair: 3 s down, 2 s pause at the bottom, 1 s hold at the top.', videos: [] },
  'reverse-crunch': { name: 'Reverse crunch', mode: 'reps', reps: '10–15', how: 'On your back, pull the knees to the chest and curl the hips off the floor. Slow on the way down.', videos: [] },
  'lying-leg-raise': { name: 'Lying straight-leg raise', mode: 'reps', reps: '10–15', how: 'On your back, lift straight legs and finish with a hip lift. Slow on the way down.', videos: [] },
  'stair-drop-landing': { name: 'Drop landing from a stair', mode: 'tick', how: 'Step off the lowest stair (20–30 cm) and freeze the landing in a half squat. Not from a chair or bed.', videos: [] },
  'stair-depth-jump': { name: 'Depth jump from a stair', mode: 'tick', how: 'Step off the lowest stair (20–30 cm) and jump straight up as fast as possible. Not from a chair or bed.', videos: [] },
  'backpack-swing': { name: 'Backpack swing', mode: 'kg-reps', how: 'As the dumbbell swing, holding a packed backpack by the handle. Snap the hips, arms just guide it.', videos: [] },
  'sl-hip-thrust': { name: 'Single-leg hip thrust', mode: 'reps', reps: '8–12', side: 'leg', how: 'Shoulders on a bed or sofa, one foot on the floor. Drive the hips up fast, 2 s down.', videos: [] },
  'superman': { name: 'Superman hold', mode: 'secs', secs: 30, how: 'Face down on the floor, arms forward, chest and thighs lifted. Hold.', videos: [] },
  'floor-back-ext': { name: 'Back extension on the floor', mode: 'reps', reps: '15–30', how: 'Face down, lift the chest and hold 2 s at the top.', videos: [] },
  'bag-carry': { name: 'Bag carry, one hand', mode: 'kg-m', side: 'side', meters: 30, how: 'Suitcase or packed backpack in one hand, walk tall without leaning to the side.', videos: [] },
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
