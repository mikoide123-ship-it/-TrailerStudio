import { CharacterAction, CharacterConfig, Expression } from './types';

export interface RenderPoseState {
  action: CharacterAction;
  expression: Expression;
  /** Fase de caminata/carrera en radianes */
  phase: number;
  /** Tiempo continuo para parpadeo, respiración y gestos */
  time: number;
  talking: boolean;
  facing: 1 | -1;
}

const INK = '#0E0E14';
const SHADOW_ALPHA = 0.2;

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawLeg(
  ctx: CanvasRenderingContext2D,
  hipX: number,
  hipY: number,
  thighLen: number,
  shinLen: number,
  hipAngle: number,
  kneeAngle: number,
  pantsColor: string,
  shoeColor: string,
  accentColor: string,
  darken: boolean,
) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.rotate(hipAngle);

  // Muslo
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 42;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, thighLen);
  ctx.stroke();

  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, thighLen);
  ctx.stroke();

  if (darken) {
    ctx.strokeStyle = `rgba(10,10,18,${SHADOW_ALPHA})`;
    ctx.lineWidth = 30;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, thighLen);
    ctx.stroke();
  }

  // Rodilla y espinilla
  ctx.translate(0, thighLen);
  ctx.rotate(kneeAngle);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, shinLen);
  ctx.stroke();

  ctx.strokeStyle = pantsColor;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, shinLen);
  ctx.stroke();

  if (darken) {
    ctx.strokeStyle = `rgba(10,10,18,${SHADOW_ALPHA})`;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, shinLen);
    ctx.stroke();
  }

  // Zapatilla / bota estilizada con puntera
  ctx.translate(0, shinLen);
  ctx.rotate(-(hipAngle + kneeAngle) * 0.35);

  ctx.fillStyle = shoeColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.lineTo(28, -2);
  ctx.quadraticCurveTo(44, 2, 42, 18);
  ctx.lineTo(-20, 18);
  ctx.quadraticCurveTo(-24, 6, -18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suela con acento sutil
  ctx.fillStyle = darken ? '#1B1B24' : accentColor;
  roundRect(ctx, -19, 10, 60, 8, 4);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.restore();
}

function drawArm(
  ctx: CanvasRenderingContext2D,
  shoulderX: number,
  shoulderY: number,
  upperLen: number,
  foreLen: number,
  upperAngle: number,
  elbowAngle: number,
  jacketColor: string,
  skinColor: string,
  accentColor: string,
  darken: boolean,
  pointFinger: boolean,
) {
  ctx.save();
  ctx.translate(shoulderX, shoulderY);
  ctx.rotate(upperAngle);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Brazo superior
  ctx.strokeStyle = INK;
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, upperLen);
  ctx.stroke();

  ctx.strokeStyle = jacketColor;
  ctx.lineWidth = 23;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, upperLen);
  ctx.stroke();

  if (darken) {
    ctx.strokeStyle = `rgba(10,10,18,${SHADOW_ALPHA})`;
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, upperLen);
    ctx.stroke();
  }

  ctx.translate(0, upperLen);
  ctx.rotate(elbowAngle);

  // Antebrazo
  ctx.strokeStyle = INK;
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, foreLen);
  ctx.stroke();

  ctx.strokeStyle = jacketColor;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, foreLen);
  ctx.stroke();

  // Puño de acento
  ctx.fillStyle = accentColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  roundRect(ctx, -13, foreLen - 16, 26, 13, 4);
  ctx.fill();
  ctx.stroke();

  // Mano
  ctx.translate(0, foreLen + 8);
  ctx.fillStyle = skinColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (pointFinger) {
    ctx.fillStyle = skinColor;
    ctx.beginPath();
    roundRect(ctx, 2, -6, 28, 11, 5);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawHairAndHat(
  ctx: CanvasRenderingContext2D,
  config: CharacterConfig,
  headRadius: number,
  bounce: number,
) {
  ctx.save();
  ctx.fillStyle = config.hairColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;

  if (config.hairStyle === 'gorro') {
    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.arc(0, -18, headRadius * 0.98, Math.PI * 0.92, Math.PI * 2.08);
    ctx.quadraticCurveTo(headRadius * 0.9, -22, -headRadius * 0.95, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Visera / borde doblado del gorro
    ctx.fillStyle = config.jacketColor;
    roundRect(ctx, -headRadius * 0.98, -32, headRadius * 1.96, 28, 12);
    ctx.fill();
    ctx.stroke();

    // Mechón asomando
    ctx.fillStyle = config.hairColor;
    ctx.beginPath();
    ctx.moveTo(22, -6);
    ctx.quadraticCurveTo(54, 6, 48, 30);
    ctx.quadraticCurveTo(22, 18, 6, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (config.hairStyle === 'coleta') {
    // Coleta trasera que oscila
    ctx.beginPath();
    ctx.moveTo(-58, -14);
    ctx.quadraticCurveTo(-116, -24 + bounce * 0.8, -108, 48 + bounce * 1.4);
    ctx.quadraticCurveTo(-84, 30, -56, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Goma de acento
    ctx.fillStyle = config.accentColor;
    roundRect(ctx, -68, -22, 16, 30, 6);
    ctx.fill();
    ctx.stroke();

    // Cabello frontal
    ctx.fillStyle = config.hairColor;
    ctx.beginPath();
    ctx.arc(0, -12, headRadius * 1.02, Math.PI * 0.9, Math.PI * 2.05);
    ctx.quadraticCurveTo(38, -28, -6, -18);
    ctx.quadraticCurveTo(-48, -24, -74, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (config.hairStyle === 'rizado') {
    const puffs = [
      [-58, -28, 30],
      [-34, -56, 34],
      [6, -64, 36],
      [44, -50, 32],
      [64, -22, 26],
    ];
    for (const [px, py, pr] of puffs) {
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -34, 52, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (config.hairStyle === 'flequillo') {
    ctx.beginPath();
    ctx.arc(0, -14, headRadius * 1.04, Math.PI * 0.88, Math.PI * 2.1);
    ctx.lineTo(68, -2);
    ctx.quadraticCurveTo(32, -24, 16, -2);
    ctx.quadraticCurveTo(-10, -28, -44, -6);
    ctx.quadraticCurveTo(-68, -16, -78, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Corto estilizado con pico
    ctx.beginPath();
    ctx.arc(-4, -14, headRadius * 1.02, Math.PI * 0.95, Math.PI * 2.05);
    ctx.lineTo(74, -18);
    ctx.quadraticCurveTo(44, -34, 24, -22);
    ctx.lineTo(8, -40);
    ctx.quadraticCurveTo(-24, -26, -76, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Brillo superior cel-shaded
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6, -16, headRadius * 0.72, Math.PI * 1.2, Math.PI * 1.65);
  ctx.stroke();

  ctx.restore();
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  expression: Expression,
  talking: boolean,
  time: number,
  accessory: CharacterConfig['accessory'],
  accentColor: string,
) {
  const blinkCycle = time % 3.6;
  const isBlinking = blinkCycle > 3.44 && expression !== 'sorprendido' && expression !== 'asustado';

  const leftEyeX = 2;
  const rightEyeX = 40;
  const eyeY = 8;

  // Mejillas sutiles
  ctx.fillStyle = 'rgba(255, 95, 130, 0.24)';
  ctx.beginPath();
  ctx.ellipse(-10, 26, 11, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(54, 26, 10, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ojos
  const eyeScaleY = isBlinking
    ? 0.12
    : expression === 'sorprendido' || expression === 'asustado'
      ? 1.22
      : expression === 'feliz'
        ? 0.85
        : 1.0;

  for (const ex of [leftEyeX, rightEyeX]) {
    ctx.save();
    ctx.translate(ex, eyeY);
    if (isBlinking) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(0, 8, 11, 2);
      ctx.stroke();
    } else if (expression === 'feliz') {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 6, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 14 * eyeScaleY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const pupilR = expression === 'sorprendido' || expression === 'asustado' ? 5.2 : 6.8;
      ctx.fillStyle = '#101218';
      ctx.beginPath();
      ctx.arc(2.5, 1, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Brillo de ojo cartoon
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0.2, -3.5, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Cejas expresivas
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (expression === 'enojado' || expression === 'determinado') {
    ctx.moveTo(-12, -16);
    ctx.lineTo(14, -8);
    ctx.moveTo(28, -8);
    ctx.lineTo(54, -18);
  } else if (expression === 'sorprendido' || expression === 'asustado') {
    ctx.moveTo(-12, -20);
    ctx.quadraticCurveTo(2, -28, 15, -18);
    ctx.moveTo(27, -18);
    ctx.quadraticCurveTo(40, -28, 54, -20);
  } else if (expression === 'feliz') {
    ctx.moveTo(-10, -14);
    ctx.quadraticCurveTo(2, -20, 14, -13);
    ctx.moveTo(28, -13);
    ctx.quadraticCurveTo(40, -20, 52, -14);
  } else {
    ctx.moveTo(-10, -12);
    ctx.lineTo(14, -12);
    ctx.moveTo(28, -12);
    ctx.lineTo(52, -12);
  }
  ctx.stroke();

  // Gafas opcionales
  if (accessory === 'gafas') {
    ctx.save();
    ctx.strokeStyle = accentColor;
    ctx.fillStyle = 'rgba(0, 229, 255, 0.16)';
    ctx.lineWidth = 5;
    roundRect(ctx, -16, -8, 34, 28, 8);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 24, -8, 34, 28, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, 6);
    ctx.lineTo(24, 6);
    ctx.stroke();
    ctx.restore();
  }

  // Nariz sutil
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(24, 16);
  ctx.quadraticCurveTo(32, 23, 25, 28);
  ctx.stroke();

  // Boca animada sincronizada
  const talkOpen = talking ? Math.abs(Math.sin(time * 16.5)) : 0;
  ctx.save();
  ctx.translate(22, 43);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';

  if (expression === 'sorprendido' || expression === 'asustado') {
    ctx.fillStyle = '#381523';
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 14 + talkOpen * 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F78DA7';
    ctx.beginPath();
    ctx.ellipse(0, 10, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (talkOpen > 0.25) {
    ctx.fillStyle = '#381523';
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 5 + talkOpen * 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-9, -4, 18, 4.5);
  } else if (expression === 'feliz') {
    ctx.beginPath();
    ctx.arc(0, -4, 16, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (expression === 'enojado') {
    ctx.beginPath();
    ctx.moveTo(-14, 6);
    ctx.quadraticCurveTo(0, -4, 14, 6);
    ctx.stroke();
  } else if (expression === 'determinado') {
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(14, -1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-11, 2);
    ctx.quadraticCurveTo(2, 6, 13, 0);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Dibuja un personaje 2D articulado por código directamente sobre el canvas del sprite 3D.
 * Cumple la regla obligatoria del estudio: nunca usar imágenes generadas para personajes.
 */
export function drawCartoonCharacter(
  ctx: CanvasRenderingContext2D,
  config: CharacterConfig,
  pose: RenderPoseState,
) {
  const W = ctx.canvas.width;
  const H = ctx.canvas.height;
  ctx.clearRect(0, 0, W, H);

  const { action, phase, time, expression, talking, facing } = pose;

  // Parámetros cinemáticos de las extremidades según la acción
  let legBackHip = 0;
  let legBackKnee = 0;
  let legFrontHip = 0;
  let legFrontKnee = 0;
  let armBackShoulder = 0;
  let armBackElbow = -0.2;
  let armFrontShoulder = 0;
  let armFrontElbow = -0.25;
  let bodyBob = Math.sin(time * 2.8) * 5;
  let bodyLean = 0;
  let pointFinger = false;

  if (action === 'caminar') {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    legFrontHip = s * 0.58;
    legFrontKnee = Math.max(0, -c) * 0.62 + 0.08;
    legBackHip = -s * 0.58;
    legBackKnee = Math.max(0, c) * 0.62 + 0.08;
    armFrontShoulder = -s * 0.5;
    armFrontElbow = -0.35 - Math.max(0, s) * 0.2;
    armBackShoulder = s * 0.5;
    armBackElbow = -0.35 - Math.max(0, -s) * 0.2;
    bodyBob = -Math.abs(Math.sin(phase)) * 18;
    bodyLean = 0.07;
  } else if (action === 'correr') {
    const s = Math.sin(phase);
    const c = Math.cos(phase);
    legFrontHip = s * 0.92;
    legFrontKnee = Math.max(0, -c) * 1.05 + 0.18;
    legBackHip = -s * 0.92;
    legBackKnee = Math.max(0, c) * 1.05 + 0.18;
    armFrontShoulder = -s * 0.85 - 0.15;
    armFrontElbow = -1.15;
    armBackShoulder = s * 0.85 - 0.15;
    armBackElbow = -1.15;
    bodyBob = -Math.abs(Math.sin(phase)) * 30 - 6;
    bodyLean = 0.2;
  } else if (action === 'senalar') {
    armFrontShoulder = -1.35 + Math.sin(time * 5) * 0.06;
    armFrontElbow = -0.22;
    armBackShoulder = 0.25;
    armBackElbow = -0.5;
    legFrontHip = -0.1;
    legBackHip = 0.12;
    bodyLean = 0.08;
    pointFinger = true;
  } else if (action === 'celebrar') {
    const cheer = Math.sin(time * 9);
    armFrontShoulder = -2.45 + cheer * 0.22;
    armFrontElbow = -0.35;
    armBackShoulder = -2.2 - cheer * 0.22;
    armBackElbow = -0.35;
    bodyBob = -Math.abs(cheer) * 26;
    legFrontHip = -0.14;
    legBackHip = 0.14;
    bodyLean = -0.04;
  } else if (action === 'susto') {
    const shiver = Math.sin(time * 28) * 0.03;
    armFrontShoulder = -1.6 + shiver;
    armFrontElbow = -1.15;
    armBackShoulder = -1.2 - shiver;
    armBackElbow = -1.25;
    legFrontHip = -0.24;
    legFrontKnee = 0.42;
    legBackHip = 0.18;
    legBackKnee = 0.28;
    bodyBob = -14 + Math.abs(Math.sin(time * 18)) * 8;
    bodyLean = -0.14;
  } else {
    // Reposo natural con respiración y sutil balanceo
    const breath = Math.sin(time * 2.5);
    armFrontShoulder = 0.08 + breath * 0.04;
    armFrontElbow = -0.28;
    armBackShoulder = -0.1 - breath * 0.04;
    armBackElbow = -0.24;
    legFrontHip = -0.06;
    legBackHip = 0.07;
  }

  ctx.save();
  // Anclaje en la base (pies exactamente en el borde inferior para que apoye en el puente)
  ctx.translate(W / 2, H - 34);
  if (facing < 0) {
    ctx.scale(-1, 1);
  }

  const hipY = -205 + bodyBob;
  const shoulderY = hipY - 148;
  const headY = shoulderY - 88;
  const headRadius = 74;

  // 1. Capa trasera opcional (ondea con el movimiento)
  if (config.accessory === 'capa') {
    const flap = Math.sin(time * 5 + phase) * 18 + (action === 'correr' ? 48 : action === 'caminar' ? 22 : 8);
    ctx.save();
    ctx.fillStyle = config.accentColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-26, shoulderY + 10);
    ctx.quadraticCurveTo(-96 - flap, hipY - 40, -124 - flap, hipY + 95);
    ctx.lineTo(-10, hipY + 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 2. Brazo trasero
  drawArm(
    ctx,
    18,
    shoulderY + 14,
    66,
    62,
    armBackShoulder,
    armBackElbow,
    config.jacketColor,
    config.skinColor,
    config.accentColor,
    true,
    false,
  );

  // 3. Pierna trasera (oscurecida para dar profundidad 2.5D clara al caminar)
  drawLeg(
    ctx,
    -14,
    hipY,
    92,
    94,
    legBackHip,
    legBackKnee,
    config.pantsColor,
    '#20222C',
    config.accentColor,
    true,
  );

  // 4. Cuerpo y chaqueta
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);

  // Torso principal
  ctx.fillStyle = config.jacketColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-48, -148);
  ctx.quadraticCurveTo(-56, -68, -42, 6);
  ctx.lineTo(44, 6);
  ctx.quadraticCurveTo(56, -68, 46, -148);
  ctx.quadraticCurveTo(0, -162, -48, -148);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sombra lateral cartoon en la chaqueta
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.moveTo(-48, -148);
  ctx.quadraticCurveTo(-54, -68, -42, 6);
  ctx.lineTo(-12, 6);
  ctx.quadraticCurveTo(-18, -70, -14, -150);
  ctx.closePath();
  ctx.fill();

  // Franja / cremallera frontal y cuello
  ctx.strokeStyle = config.accentColor;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(10, -144);
  ctx.lineTo(8, 2);
  ctx.stroke();

  // Cinturón / bajo
  ctx.fillStyle = '#181A24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  roundRect(ctx, -44, -10, 88, 18, 6);
  ctx.fill();
  ctx.stroke();

  // Cuello
  ctx.fillStyle = config.skinColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  roundRect(ctx, -16, -172, 34, 34, 10);
  ctx.fill();
  ctx.stroke();

  // Bufanda opcional
  if (config.accessory === 'bufanda') {
    const scarfSway = Math.sin(time * 5.2 + phase) * 14 + (action === 'correr' ? 36 : 12);
    ctx.fillStyle = config.accentColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-36, -146);
    ctx.quadraticCurveTo(-92 - scarfSway, -138, -110 - scarfSway, -96);
    ctx.lineTo(-86 - scarfSway, -88);
    ctx.quadraticCurveTo(-68 - scarfSway * 0.6, -120, -24, -130);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    roundRect(ctx, -44, -158, 92, 26, 13);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // 5. Pierna delantera (más luminosa, siempre distinguible)
  drawLeg(
    ctx,
    18,
    hipY,
    92,
    94,
    legFrontHip,
    legFrontKnee,
    config.pantsColor,
    '#2B2E3B',
    config.accentColor,
    false,
  );

  // 6. Cabeza expresiva
  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(bodyLean * 0.5 + (talking ? Math.sin(time * 12) * 0.03 : Math.sin(time * 2) * 0.015));

  // Oreja
  ctx.fillStyle = config.skinColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-68, 12, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cráneo / rostro
  ctx.fillStyle = config.skinColor;
  ctx.beginPath();
  ctx.ellipse(2, 4, headRadius, headRadius * 0.96, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sombra sutil en barbilla/lateral
  ctx.strokeStyle = 'rgba(0,0,0,0.08)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 4, headRadius - 6, Math.PI * 0.55, Math.PI * 1.15);
  ctx.stroke();

  // Rostro
  drawFace(ctx, expression, talking, time, config.accessory, config.accentColor);

  // Cabello o gorro
  drawHairAndHat(ctx, config, headRadius, bodyBob);

  // Auriculares opcionales
  if (config.accessory === 'auriculares') {
    ctx.strokeStyle = config.accentColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(-2, -12, headRadius * 1.03, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();

    ctx.fillStyle = '#1C1E28';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(-68, 8, 16, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = config.accentColor;
    ctx.beginPath();
    ctx.ellipse(-68, 8, 7, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // 7. Brazo delantero
  drawArm(
    ctx,
    -20,
    shoulderY + 14,
    66,
    62,
    armFrontShoulder,
    armFrontElbow,
    config.jacketColor,
    config.skinColor,
    config.accentColor,
    false,
    pointFinger,
  );

  ctx.restore();
}

/**
 * Crea un lienzo reusable para renderizar cada personaje en Three.js.
 */
export function createCharacterCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  return canvas;
}
