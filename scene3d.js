import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

/**
 * Samples the average skin tone from the center of a portrait PNG and builds
 * a seamless 1024x512 equirectangular-style head texture where the officer's real
 * face sits cleanly on the front hemisphere and blends smoothly into matching 3D skin.
 */
function buildHeadTextureAndSkin(img) {
  const sampleC = document.createElement("canvas");
  sampleC.width = 256;
  sampleC.height = 256;
  const sctx = sampleC.getContext("2d", { willReadFrequently: true });

  // Find opaque bounding box of portrait (the original bust PNGs have face in upper half)
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  sctx.drawImage(img, 0, 0, 256, 256);
  const px = sctx.getImageData(0, 0, 256, 256).data;

  let minY = 256, maxY = 0, minX = 256, maxX = 0;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      if (px[(y * 256 + x) * 4 + 3] > 30) {
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  const bh = Math.max(1, maxY - minY);

  // Sample average skin color around cheek/nose area (center X, ~36% down from top of head)
  let sr = 0, sg = 0, sb = 0, sc = 0;
  const sy0 = Math.round(minY + bh * 0.28);
  const sy1 = Math.round(minY + bh * 0.44);
  const sx0 = Math.round((minX + maxX) * 0.5 - 22);
  const sx1 = Math.round((minX + maxX) * 0.5 + 22);
  for (let y = sy0; y <= sy1; y++) {
    for (let x = sx0; x <= sx1; x++) {
      if (x < 0 || x >= 256 || y < 0 || y >= 256) continue;
      const idx = (y * 256 + x) * 4;
      const r = px[idx], g = px[idx + 1], b = px[idx + 2], a = px[idx + 3];
      if (a > 200 && r > 140 && r > b + 12) {
        sr += r; sg += g; sb += b; sc++;
      }
    }
  }
  const skinR = sc > 20 ? Math.round(sr / sc) : 235;
  const skinG = sc > 20 ? Math.round(sg / sc) : 196;
  const skinB = sc > 20 ? Math.round(sb / sc) : 174;
  const skinHex = (skinR << 16) | (skinG << 8) | skinB;
  const skinCss = `rgb(${skinR},${skinG},${skinB})`;

  // Build 1024x512 head UV map: Three.js SphereGeometry puts +Z front face at U = 0.25
  // (when sphere is rotated -PI/2 around Y, U = 0.5 is dead-center front!)
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Fill entire head sphere with exact matched skin tone
  ctx.fillStyle = skinCss;
  ctx.fillRect(0, 0, 1024, 512);

  // Crop the face region (eyes, brows, nose, cheeks, lips, chin) from the high-res portrait
  const cropY = (minY / 256) * ih + (bh / 256) * ih * 0.09;
  const cropH = (bh / 256) * ih * 0.48;
  const cropW = cropH * 0.88;
  const cropX = (iw - cropW) * 0.5;

  // Draw cropped face onto a temp canvas with soft oval feathering so it blends seamlessly into 3D skin
  const faceC = document.createElement("canvas");
  faceC.width = 420;
  faceC.height = 420;
  const fctx = faceC.getContext("2d");
  fctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, 420, 420);

  // Soft elliptical alpha feather mask around the face
  fctx.globalCompositeOperation = "destination-in";
  const maskGrad = fctx.createRadialGradient(210, 210, 105, 210, 210, 204);
  maskGrad.addColorStop(0, "rgba(0,0,0,1)");
  maskGrad.addColorStop(0.68, "rgba(0,0,0,0.96)");
  maskGrad.addColorStop(0.86, "rgba(0,0,0,0.45)");
  maskGrad.addColorStop(1, "rgba(0,0,0,0)");
  fctx.fillStyle = maskGrad;
  fctx.fillRect(0, 0, 420, 420);

  // Place feathered face centered at U=0.5 (x=512), cleanly visible on front of 3D head
  const drawW = 390;
  const drawH = 385;
  ctx.drawImage(faceC, 512 - drawW / 2, 262 - drawH / 2, drawW, drawH);

  const headTex = new THREE.CanvasTexture(c);
  headTex.colorSpace = THREE.SRGBColorSpace;
  headTex.anisotropy = 8;
  headTex.needsUpdate = true;

  return { headTex, skinHex, skinCss };
}

/**
 * Builds a crisp 1024x512 360° wrap texture for the Vietnam Airlines Đoàn Thanh niên royal-blue shirt:
 * Front (center U=0.5): button placket, two chest pockets, golden lotus + "Vietnam Airlines ĐOÀN TIẾP VIÊN",
 * and red-star "THANH NIÊN VIỆT NAM" patch.
 * Back (U=0 / U=1): tailored shoulder yoke seam & clean vertical back darts.
 */
function buildUniformShirtTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Royal blue Youth Union shirt fabric base with subtle vertical lighting gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#1252b5");
  grad.addColorStop(0.5, "#1559c2");
  grad.addColorStop(1, "#0f469c");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle woven fabric micro-texture
  ctx.fillStyle = "rgba(255,255,255,0.025)";
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 1024, 1);
  }

  // ---- FRONT DETAILS (centered at x = 512) ----
  // Center front button placket
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(498, 0, 28, 512);
  ctx.fillStyle = "#1860cc";
  ctx.fillRect(500, 0, 24, 512);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(500, 0, 24, 512);

  // Left & Right chest pockets (wearer's right is x < 512, wearer's left is x > 512)
  function drawPocket(cx, cy) {
    const pw = 112, ph = 116;
    ctx.save();
    ctx.fillStyle = "#114fae";
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    // Pocket body
    ctx.beginPath();
    ctx.roundRect(cx - pw / 2, cy, pw, ph, 6);
    ctx.fill();
    ctx.stroke();
    // Flap
    ctx.fillStyle = "#165bc6";
    ctx.beginPath();
    ctx.moveTo(cx - pw / 2 - 2, cy);
    ctx.lineTo(cx + pw / 2 + 2, cy);
    ctx.lineTo(cx + pw / 2 + 2, cy + 28);
    ctx.lineTo(cx, cy + 44);
    ctx.lineTo(cx - pw / 2 - 2, cy + 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  drawPocket(416, 178);
  drawPocket(608, 178);

  // Golden Lotus Logo above wearer's left pocket (x = 608)
  ctx.save();
  ctx.translate(608, 134);
  ctx.fillStyle = "#e8be4a";
  const petals = [
    [0, -24, 6, 18, 0],
    [-10, -20, 5, 16, -0.35],
    [10, -20, 5, 16, 0.35],
    [-18, -14, 4.5, 14, -0.68],
    [18, -14, 4.5, 14, 0.68],
  ];
  for (const [px, py, rx, ry, rot] of petals) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 13px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Vietnam Airlines", 0, 8);
  ctx.font = "700 9.5px 'Be Vietnam Pro', sans-serif";
  ctx.fillText("ĐOÀN TIẾP VIÊN", 0, 21);
  ctx.restore();

  // "THANH NIÊN VIỆT NAM" badge on wearer's left pocket flap (x = 608, y = 186)
  ctx.save();
  ctx.translate(608, 198);
  // White bordered rectangle
  ctx.fillStyle = "#0e4396";
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.fillRect(-44, -12, 88, 18);
  ctx.strokeRect(-44, -12, 88, 18);
  ctx.fillStyle = "#ffffff";
  ctx.font = "800 8.5px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("THANH NIÊN VIỆT NAM", 0, 0);
  // Red triangle with yellow star underneath
  ctx.fillStyle = "#d92b2b";
  ctx.beginPath();
  ctx.moveTo(-24, 6);
  ctx.lineTo(24, 6);
  ctx.lineTo(0, 30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#ffd633";
  ctx.font = "900 13px sans-serif";
  ctx.fillText("★", 0, 21);
  ctx.restore();

  // ---- BACK DETAILS (wraps at x = 0 and x = 1024) ----
  // Tailored back shoulder yoke horizontal seam
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.lineTo(220, 118);
  ctx.moveTo(804, 118);
  ctx.lineTo(1024, 118);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 121);
  ctx.lineTo(220, 121);
  ctx.moveTo(804, 121);
  ctx.lineTo(1024, 121);
  ctx.stroke();

  // Subtle center-back tailored seam & side seams
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, 120);
  ctx.lineTo(2, 512);
  ctx.moveTo(1022, 120);
  ctx.lineTo(1022, 512);
  // Side seams at x=256 and x=768
  ctx.moveTo(256, 120);
  ctx.lineTo(256, 512);
  ctx.moveTo(768, 120);
  ctx.lineTo(768, 512);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a high-res Youth Union pin texture for the 3D white necktie
 */
function buildYouthPinTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1d8f44";
  ctx.beginPath();
  ctx.arc(64, 64, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#e4be53";
  ctx.lineWidth = 8;
  ctx.stroke();

  // Red flag accent
  ctx.fillStyle = "#d92626";
  ctx.beginPath();
  ctx.moveTo(32, 30);
  ctx.lineTo(96, 36);
  ctx.lineTo(88, 72);
  ctx.lineTo(36, 68);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffd633";
  ctx.font = "900 30px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("★", 64, 52);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a stylized emblem face texture for officers without a photo yet
 */
function buildMonogramFaceTexture(initials) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e8c8b4";
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle stylized smiling avatar features + golden monogram forehead accent
  ctx.fillStyle = "#005b6e";
  ctx.beginPath();
  ctx.arc(512, 260, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d4ae55";
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = "#f5df9c";
  ctx.font = "800 84px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials, 512, 265);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return { headTex: tex, skinHex: 0xe8c8b4 };
}

/**
 * Builds a COMPLETE, TRUE FULL-BODY 3D SCULPTED HUMANOID CHARACTER (front, back, left, right, top, bottom)
 * wearing the official Vietnam Airlines Đoàn Thanh niên uniform, with the officer's real face projected
 * seamlessly onto the 3D sculpted head!
 */
function createFull3DHumanoid(person, headData) {
  const root = new THREE.Group();
  const isMale = person.gender === "male";
  const isLongHair = person.hairStyle === "long";

  const skinMat = new THREE.MeshStandardMaterial({
    color: headData.skinHex,
    roughness: 0.48,
    metalness: 0.02,
  });
  const headMat = new THREE.MeshStandardMaterial({
    map: headData.headTex,
    roughness: 0.45,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x161418,
    roughness: 0.34,
    metalness: 0.12,
  });
  const shirtTex = buildUniformShirtTexture();
  const shirtMat = new THREE.MeshStandardMaterial({
    map: shirtTex,
    roughness: 0.56,
    metalness: 0.04,
  });
  const shirtSolidMat = new THREE.MeshStandardMaterial({
    color: 0x1455bc,
    roughness: 0.56,
    metalness: 0.04,
  });
  const tieMat = new THREE.MeshStandardMaterial({
    color: 0xf7f9fc,
    roughness: 0.35,
    metalness: 0.04,
  });
  const navyMat = new THREE.MeshStandardMaterial({
    color: 0x17223b,
    roughness: 0.58,
    metalness: 0.06,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x15171d,
    roughness: 0.24,
    metalness: 0.28,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd9b355,
    roughness: 0.24,
    metalness: 0.88,
  });
  const pearlMat = new THREE.MeshStandardMaterial({
    color: 0xfbfbfb,
    roughness: 0.14,
    metalness: 0.18,
  });

  // Base Y = 0.12 (top surface of golden pedestal)
  const baseY = 0.12;

  // ==================== 1. SHOES & LEGS ====================
  if (!isMale) {
    // Female: sleek black low-heel pumps + sculpted calves & knees + tailored dark navy pencil skirt
    for (const side of [-1, 1]) {
      const x = side * 0.115;

      // Pump shoe body
      const shoeGroup = new THREE.Group();
      shoeGroup.position.set(x, baseY, 0);

      const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.12, 10, 18), shoeMat);
      foot.rotation.x = Math.PI / 2;
      foot.scale.set(0.95, 1.0, 0.58);
      foot.position.set(0, 0.042, 0.045);
      foot.castShadow = true;
      shoeGroup.add(foot);

      // Low block heel
      const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.055, 16), shoeMat);
      heel.position.set(0, 0.028, -0.042);
      heel.castShadow = true;
      shoeGroup.add(heel);

      // Sculpted lower leg / calf (LatheGeometry)
      const legPts = [
        new THREE.Vector2(0.036, 0.05),
        new THREE.Vector2(0.044, 0.16),
        new THREE.Vector2(0.064, 0.36),
        new THREE.Vector2(0.058, 0.56),
        new THREE.Vector2(0.072, 0.72),
      ];
      const leg = new THREE.Mesh(new THREE.LatheGeometry(legPts, 28), skinMat);
      leg.castShadow = true;
      shoeGroup.add(leg);

      root.add(shoeGroup);
    }

    // Tailored dark navy knee-length pencil skirt (LatheGeometry, contoured waist to knee)
    const skirtPts = [
      new THREE.Vector2(0.01, 0.66),
      new THREE.Vector2(0.215, 0.66),
      new THREE.Vector2(0.238, 0.88),
      new THREE.Vector2(0.258, 1.08),
      new THREE.Vector2(0.228, 1.24),
      new THREE.Vector2(0.188, 1.33),
      new THREE.Vector2(0.01, 1.33),
    ];
    const skirt = new THREE.Mesh(new THREE.LatheGeometry(skirtPts, 48), navyMat);
    skirt.scale.set(1.06, 1.0, 0.76);
    skirt.position.y = baseY;
    skirt.castShadow = true;
    root.add(skirt);

    // Waistband trim
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.204, 0.055, 40), navyMat);
    band.scale.set(1.06, 1.0, 0.76);
    band.position.y = baseY + 1.32;
    root.add(band);
  } else {
    // Male: polished black dress shoes + tailored dark navy trousers + black leather belt
    for (const side of [-1, 1]) {
      const x = side * 0.125;
      const legGroup = new THREE.Group();
      legGroup.position.set(x, baseY, 0);

      // Dress shoe
      const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.14, 10, 18), shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(0.95, 1.0, 0.62);
      shoe.position.set(0, 0.044, 0.05);
      shoe.castShadow = true;
      legGroup.add(shoe);

      // Tailored trouser leg
      const pantPts = [
        new THREE.Vector2(0.068, 0.07),
        new THREE.Vector2(0.078, 0.38),
        new THREE.Vector2(0.092, 0.74),
        new THREE.Vector2(0.118, 1.12),
      ];
      const pant = new THREE.Mesh(new THREE.LatheGeometry(pantPts, 32), navyMat);
      pant.scale.set(1.0, 1.0, 0.92);
      pant.castShadow = true;
      legGroup.add(pant);

      root.add(legGroup);
    }

    // Pelvis / upper trousers
    const hipPts = [
      new THREE.Vector2(0.01, 1.02),
      new THREE.Vector2(0.24, 1.06),
      new THREE.Vector2(0.245, 1.24),
      new THREE.Vector2(0.228, 1.34),
      new THREE.Vector2(0.01, 1.34),
    ];
    const hips = new THREE.Mesh(new THREE.LatheGeometry(hipPts, 44), navyMat);
    hips.scale.set(1.05, 1.0, 0.76);
    hips.position.y = baseY;
    hips.castShadow = true;
    root.add(hips);

    // Black leather belt + silver buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.232, 0.236, 0.055, 44), shoeMat);
    belt.scale.set(1.05, 1.0, 0.77);
    belt.position.y = baseY + 1.32;
    root.add(belt);

    const buckle = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.052, 0.025),
      new THREE.MeshStandardMaterial({ color: 0xd0d7de, roughness: 0.2, metalness: 0.9 })
    );
    buckle.position.set(0, baseY + 1.32, 0.18);
    root.add(buckle);
  }

  // ==================== 2. TORSO (VNA YOUTH UNION SHIRT) ====================
  const torsoPts = isMale
    ? [
        new THREE.Vector2(0.01, 1.31),
        new THREE.Vector2(0.224, 1.32),
        new THREE.Vector2(0.242, 1.54),
        new THREE.Vector2(0.278, 1.78),
        new THREE.Vector2(0.268, 1.92),
        new THREE.Vector2(0.115, 1.97),
        new THREE.Vector2(0.01, 1.97),
      ]
    : [
        new THREE.Vector2(0.01, 1.31),
        new THREE.Vector2(0.184, 1.32),
        new THREE.Vector2(0.215, 1.54),
        new THREE.Vector2(0.245, 1.72),
        new THREE.Vector2(0.232, 1.88),
        new THREE.Vector2(0.105, 1.94),
        new THREE.Vector2(0.01, 1.94),
      ];

  const torsoGeo = new THREE.LatheGeometry(torsoPts, 56);
  torsoGeo.rotateY(Math.PI); // puts U=0.5 (front logo & pockets) at +Z BEFORE applying X/Z scale!
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.scale.set(1.08, 1.0, 0.72);
  torso.position.y = baseY;
  torso.castShadow = true;
  root.add(torso);

  // Seamless 3D Shoulder Yoke Bridge (eliminates any gap between torso & sleeves!)
  const yokeY = baseY + (isMale ? 1.84 : 1.80);
  const yokeSpan = isMale ? 0.44 : 0.36;
  const shoulderBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(isMale ? 0.082 : 0.072, yokeSpan, 14, 24),
    shirtSolidMat
  );
  shoulderBridge.rotation.z = Math.PI / 2;
  shoulderBridge.scale.set(1.0, 1.0, 0.92);
  shoulderBridge.position.set(0, yokeY, 0);
  shoulderBridge.castShadow = true;
  root.add(shoulderBridge);

  // 3D Folded Shirt Collar
  const collarY = baseY + (isMale ? 1.95 : 1.92);
  const collarRing = new THREE.Mesh(
    new THREE.TorusGeometry(isMale ? 0.105 : 0.095, 0.026, 14, 36),
    shirtSolidMat
  );
  collarRing.rotation.x = Math.PI / 2 + 0.12;
  collarRing.position.set(0, collarY, 0.005);
  root.add(collarRing);

  // Left & Right Collar Tips
  for (const side of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.068, 0.018), shirtSolidMat);
    tip.position.set(side * 0.056, collarY - 0.022, 0.098);
    tip.rotation.z = side * 0.38;
    tip.rotation.y = -side * 0.25;
    root.add(tip);
  }

  // 3D White Necktie + Youth Union Pin (positioned cleanly in front of chest contour!)
  const tieZ = isMale ? 0.204 : 0.182;
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.062, 16), tieMat);
  knot.rotation.x = Math.PI;
  knot.position.set(0, collarY - 0.032, 0.125);
  root.add(knot);

  const tieShape = new THREE.Shape();
  tieShape.moveTo(-0.022, 0);
  tieShape.lineTo(0.022, 0);
  tieShape.lineTo(0.044, -0.44);
  tieShape.lineTo(0, -0.52);
  tieShape.lineTo(-0.044, -0.44);
  tieShape.closePath();

  const tieGeo = new THREE.ExtrudeGeometry(tieShape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 3,
  });
  const tieMesh = new THREE.Mesh(tieGeo, tieMat);
  tieMesh.position.set(0, collarY - 0.055, tieZ);
  tieMesh.rotation.x = 0.04;
  tieMesh.castShadow = true;
  root.add(tieMesh);

  // Youth Union Pin cleanly mounted on front of tie
  const pinTex = buildYouthPinTexture();
  const pin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.012, 24),
    [goldMat, new THREE.MeshStandardMaterial({ map: pinTex, roughness: 0.25 }), goldMat]
  );
  pin.rotation.x = Math.PI / 2;
  pin.position.set(0, collarY - 0.28, tieZ + 0.024);
  root.add(pin);

  // ==================== 3. ARMS & HANDS (CONNECTED SEAMLESSLY TO SHOULDERS) ====================
  const shoulderY = yokeY;
  const shoulderX = isMale ? 0.255 : 0.212;

  for (const side of [-1, 1]) {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * shoulderX, shoulderY, 0);

    // Seamless rounded shoulder cap fused with yoke
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(isMale ? 0.076 : 0.068, 22, 18), shirtSolidMat);
    shoulder.castShadow = true;
    armGroup.add(shoulder);

    // Short royal-blue sleeve angled naturally downward
    const sleeve = new THREE.Mesh(
      new THREE.CylinderGeometry(isMale ? 0.066 : 0.058, isMale ? 0.058 : 0.050, 0.24, 24),
      shirtSolidMat
    );
    sleeve.position.set(side * 0.028, -0.115, 0);
    sleeve.rotation.z = side * 0.16;
    sleeve.castShadow = true;
    armGroup.add(sleeve);

    if (!isMale) {
      // Graceful welcoming flight-attendant posture: continuous upper arm -> elbow -> forearm -> clasped hands
      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.20, 12, 18), skinMat);
      upperArm.position.set(side * 0.054, -0.295, 0.018);
      upperArm.rotation.z = side * 0.06;
      upperArm.rotation.x = -0.14;
      upperArm.castShadow = true;
      armGroup.add(upperArm);

      const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.043, 16, 14), skinMat);
      elbow.position.set(side * 0.058, -0.415, 0.042);
      armGroup.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.038, 0.24, 12, 18), skinMat);
      forearm.position.set(-side * 0.048, -0.475, 0.145);
      forearm.rotation.z = -side * 1.12;
      forearm.rotation.x = -0.52;
      forearm.castShadow = true;
      armGroup.add(forearm);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 18, 14), skinMat);
      hand.scale.set(1.18, 0.72, 0.85);
      hand.position.set(-side * 0.185, -0.525, 0.215);
      armGroup.add(hand);
    } else {
      // Confident straight male stance
      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.42, 12, 18), skinMat);
      forearm.position.set(side * 0.052, -0.40, 0.015);
      forearm.rotation.z = side * 0.04;
      forearm.castShadow = true;
      armGroup.add(forearm);

      const hand = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.06, 12, 16), skinMat);
      hand.scale.set(0.85, 1.0, 0.65);
      hand.position.set(side * 0.060, -0.65, 0.025);
      armGroup.add(hand);
    }

    root.add(armGroup);
  }

  // ==================== 4. NECK, 3D SCULPTED HEAD, EARS & 3D HAIR ====================
  const neckY = baseY + (isMale ? 2.02 : 1.99);
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(isMale ? 0.068 : 0.056, isMale ? 0.078 : 0.066, 0.15, 24),
    skinMat
  );
  neck.position.y = neckY;
  neck.castShadow = true;
  root.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, neckY + 0.215, 0.01);

  // Sculpted 3D Head Sphere (ovoid adult proportions)
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.195, 48, 36), headMat);
  headMesh.scale.set(0.92, 1.08, 0.96);
  headMesh.rotation.y = -Math.PI / 2; // centers U=0.5 face directly toward +Z!
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // 3D Ears (+ pearl stud earrings for female officers)
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), skinMat);
    ear.scale.set(0.45, 1.05, 0.72);
    ear.position.set(side * 0.178, -0.01, -0.005);
    headGroup.add(ear);

    if (!isMale) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.012, 14, 12), pearlMat);
      pearl.position.set(side * 0.184, -0.044, 0.004);
      headGroup.add(pearl);
    }
  }

  // 3D Sculpted Hair Volume (tilted cleanly behind forehead so face & brows are 100% clear!)
  if (isMale) {
    // Styled male short hair (top quiff + tapered back & sides)
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.scale.set(0.94, 1.05, 0.98);
    hairCap.position.set(0, 0.042, -0.036);
    hairCap.rotation.x = -0.52;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    // Styled front quiff
    const quiff = new THREE.Mesh(new THREE.SphereGeometry(0.115, 24, 18), hairMat);
    quiff.scale.set(1.22, 0.48, 0.85);
    quiff.position.set(0.015, 0.195, 0.03);
    quiff.rotation.z = -0.14;
    headGroup.add(quiff);

    // Back nape hair
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.185, 32, 24), hairMat);
    backHair.scale.set(0.92, 0.92, 0.65);
    backHair.position.set(0, -0.01, -0.088);
    headGroup.add(backHair);
  } else if (isLongHair) {
    // Long straight dark hair (Ngô Thị Xuân Phương): top dome + cascading back & side drapes
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.206, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairTop.scale.set(0.96, 1.06, 1.0);
    hairTop.position.set(0, 0.045, -0.038);
    hairTop.rotation.x = -0.52;
    hairTop.castShadow = true;
    headGroup.add(hairTop);

    // Flowing back hair sheet over shoulders & upper back
    const backCurtain = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.44, 14, 28), hairMat);
    backCurtain.scale.set(1.18, 1.0, 0.42);
    backCurtain.position.set(0, -0.21, -0.145);
    backCurtain.rotation.x = 0.08;
    backCurtain.castShadow = true;
    headGroup.add(backCurtain);

    // Side strands framing cheeks
    for (const side of [-1, 1]) {
      const strand = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.34, 10, 18), hairMat);
      strand.scale.set(0.75, 1.0, 0.85);
      strand.position.set(side * 0.175, -0.14, -0.03);
      strand.rotation.z = side * 0.08;
      headGroup.add(strand);
    }
  } else {
    // Classic Vietnam Airlines Flight Attendant Updo + 3D Sculpted Chignon Bun + Gold Hair Pin
    const hairDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.205, 44, 30, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairDome.scale.set(0.95, 1.06, 0.99);
    hairDome.position.set(0, 0.048, -0.044);
    hairDome.rotation.x = -0.58;
    hairDome.castShadow = true;
    headGroup.add(hairDome);

    // Sleek side-swept top wave sitting high above forehead
    const wave = new THREE.Mesh(new THREE.SphereGeometry(0.125, 24, 18), hairMat);
    wave.scale.set(1.22, 0.48, 0.9);
    wave.position.set(-0.015, 0.195, 0.005);
    wave.rotation.z = 0.14;
    headGroup.add(wave);

    // Full back hair wrap
    const backWrap = new THREE.Mesh(new THREE.SphereGeometry(0.188, 32, 24), hairMat);
    backWrap.scale.set(0.92, 0.96, 0.72);
    backWrap.position.set(0, -0.008, -0.085);
    headGroup.add(backWrap);

    // 3D Sculpted Chignon Bun (búi tóc tiếp viên) at the back of the head!
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.105, 32, 24), hairMat);
    bun.scale.set(1.08, 0.92, 0.86);
    bun.position.set(0, -0.02, -0.22);
    bun.castShadow = true;
    headGroup.add(bun);

    // Golden hair-bun ornament ring
    const pinRing = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.01, 14, 40), goldMat);
    pinRing.position.set(0, -0.02, -0.195);
    headGroup.add(pinRing);
  }

  root.add(headGroup);

  return { root, headGroup };
}

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        for (const val of Object.values(m)) {
          if (val && val.isTexture) val.dispose();
        }
        m.dispose();
      }
    }
  });
}

/**
 * Interactive Full-360° 3D Character Statue Stage (Front, Back, Left, Right, Top, Bottom)
 */
export class SummonStage3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    this.defaultTarget = new THREE.Vector3(0, 1.38, 0);
    this.defaultCamPos = new THREE.Vector3(0, 1.62, 5.15);
    this.camera.position.copy(this.defaultCamPos);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 7.8;
    // Allow full inspection from top-down all the way to low-angle upward view!
    this.controls.minPolarAngle = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.72;
    this.controls.target.copy(this.defaultTarget);

    this.timer = new THREE.Timer();
    this.timer.connect(document);

    this.running = false;
    this.entranceProgress = 0;
    this.camLerpTarget = null;
    this.characterGroup = null;
    this.headGroup = null;
    this.haloRing = null;
    this.outerRing = null;
    this.particles = null;

    this._setupLights();
    this._setupPedestal();
    this._setupParticles();
    this._bindResize();

    this.controls.addEventListener("start", () => {
      this.camLerpTarget = null;
    });
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xffffff, 0xcadbe5, 1.35);
    this.scene.add(hemi);

    const keyFront = new THREE.DirectionalLight(0xfffaf0, 1.55);
    keyFront.position.set(2.8, 5.0, 4.4);
    keyFront.castShadow = true;
    keyFront.shadow.mapSize.set(1024, 1024);
    keyFront.shadow.camera.near = 1;
    keyFront.shadow.camera.far = 15;
    this.scene.add(keyFront);

    const keyBack = new THREE.DirectionalLight(0xf6f9fc, 1.25);
    keyBack.position.set(-2.8, 4.2, -4.4);
    this.scene.add(keyBack);

    const rimGold = new THREE.DirectionalLight(0xe8c468, 0.85);
    rimGold.position.set(3.4, 2.8, -2.2);
    this.scene.add(rimGold);

    const fillLeft = new THREE.DirectionalLight(0xe3f1f6, 0.7);
    fillLeft.position.set(-4.0, 2.2, 1.8);
    this.scene.add(fillLeft);
  }

  _setupPedestal() {
    this.pedestalGroup = new THREE.Group();

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0xf4f7f9,
      roughness: 0.35,
      metalness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd1aa4e,
      roughness: 0.24,
      metalness: 0.85,
    });
    const tealMat = new THREE.MeshStandardMaterial({
      color: 0x005b6e,
      roughness: 0.32,
      metalness: 0.35,
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.22, 64), stoneMat);
    base.position.y = -0.18;
    base.receiveShadow = true;
    this.pedestalGroup.add(base);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.1, 0.14, 64), tealMat);
    mid.position.y = -0.02;
    mid.receiveShadow = true;
    this.pedestalGroup.add(mid);

    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.99, 0.08, 64), stoneMat);
    top.position.y = 0.08;
    top.receiveShadow = true;
    this.pedestalGroup.add(top);

    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.97, 0.022, 20, 96), goldMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.12;
    this.pedestalGroup.add(trim);

    this.haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.01, 16, 120),
      new THREE.MeshStandardMaterial({
        color: 0xd8b45a,
        roughness: 0.2,
        metalness: 0.9,
        emissive: 0x614810,
        emissiveIntensity: 0.25,
      })
    );
    this.haloRing.position.y = 1.32;
    this.haloRing.rotation.x = Math.PI * 0.44;
    this.haloRing.rotation.y = Math.PI * 0.12;
    this.pedestalGroup.add(this.haloRing);

    this.outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.66, 0.007, 12, 120),
      new THREE.MeshStandardMaterial({
        color: 0x00798f,
        roughness: 0.3,
        metalness: 0.6,
        transparent: true,
        opacity: 0.4,
      })
    );
    this.outerRing.position.y = 1.32;
    this.outerRing.rotation.x = Math.PI * 0.54;
    this.outerRing.rotation.z = -Math.PI * 0.14;
    this.pedestalGroup.add(this.outerRing);

    const shadowPlane = new THREE.Mesh(
      new THREE.CircleGeometry(2.1, 48),
      new THREE.ShadowMaterial({ opacity: 0.13 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.29;
    shadowPlane.receiveShadow = true;
    this.pedestalGroup.add(shadowPlane);

    this.scene.add(this.pedestalGroup);
  }

  _setupParticles() {
    const count = 44;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.05 + Math.random() * 1.15;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0.25 + Math.random() * 2.45;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcfa74a,
      size: 0.04,
      transparent: true,
      opacity: 0.65,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _bindResize() {
    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setViewAngle(view) {
    const presets = {
      front: new THREE.Vector3(0, 1.62, 5.15),
      back: new THREE.Vector3(0, 1.62, -5.15),
      left: new THREE.Vector3(-5.15, 1.62, 0),
      right: new THREE.Vector3(5.15, 1.62, 0),
      top: new THREE.Vector3(0, 5.45, 1.35),
      bottom: new THREE.Vector3(0, 0.42, 4.45),
    };
    this.camLerpTarget = (presets[view] || presets.front).clone();
    this.controls.target.copy(this.defaultTarget);
  }

  resetCamera() {
    this.setViewAngle("front");
  }

  async showCharacter(person) {
    this.resize();
    this.camLerpTarget = null;
    this.camera.position.copy(this.defaultCamPos);
    this.controls.target.copy(this.defaultTarget);
    this.controls.update();
    this.entranceProgress = 0;

    if (this.characterGroup) {
      this.scene.remove(this.characterGroup);
      disposeObject3D(this.characterGroup);
      this.characterGroup = null;
      this.headGroup = null;
    }

    let headData = null;
    const faceSrc = person.faceImg || person.img;
    if (faceSrc) {
      try {
        const img = await new Promise((resolve, reject) => {
          const el = new Image();
          el.crossOrigin = "anonymous";
          el.onload = () => resolve(el);
          el.onerror = reject;
          el.src = faceSrc;
        });
        headData = buildHeadTextureAndSkin(img);
      } catch {
        headData = buildMonogramFaceTexture(person.initials);
      }
    } else {
      headData = buildMonogramFaceTexture(person.initials);
    }

    const built = createFull3DHumanoid(person, headData);
    this.characterGroup = built.root;
    this.headGroup = built.headGroup;
    this.scene.add(this.characterGroup);
    this.start();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.renderer.setAnimationLoop(() => this._tick());
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  _tick() {
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    const t = this.timer.getElapsed();

    if (this.entranceProgress < 1) {
      this.entranceProgress = Math.min(1, this.entranceProgress + dt * 1.15);
    }
    const ease = 1 - Math.pow(1 - this.entranceProgress, 3);

    if (this.characterGroup) {
      this.characterGroup.position.y = (1 - ease) * -0.45;
      const introSpin = (1 - ease) * Math.PI * 2;
      this.characterGroup.rotation.y = introSpin;
      const s = 0.88 + 0.12 * ease;
      this.characterGroup.scale.setScalar(s);
    }

    if (this.headGroup) {
      this.headGroup.rotation.y = Math.sin(t * 0.75) * 0.08;
      this.headGroup.rotation.x = Math.sin(t * 1.1) * 0.025;
    }

    if (this.camLerpTarget) {
      const curCyl = new THREE.Spherical().setFromVector3(
        this.camera.position.clone().sub(this.defaultTarget)
      );
      const tgtCyl = new THREE.Spherical().setFromVector3(
        this.camLerpTarget.clone().sub(this.defaultTarget)
      );
      let dTheta = tgtCyl.theta - curCyl.theta;
      while (dTheta > Math.PI) dTheta -= Math.PI * 2;
      while (dTheta < -Math.PI) dTheta += Math.PI * 2;

      const k = Math.min(1, dt * 6.5);
      curCyl.theta += dTheta * k;
      curCyl.phi = THREE.MathUtils.lerp(curCyl.phi, tgtCyl.phi, k);
      curCyl.radius = THREE.MathUtils.lerp(curCyl.radius, tgtCyl.radius, k);

      this.camera.position.setFromSpherical(curCyl).add(this.defaultTarget);
      if (
        Math.abs(dTheta) < 0.01 &&
        Math.abs(curCyl.phi - tgtCyl.phi) < 0.01 &&
        Math.abs(curCyl.radius - tgtCyl.radius) < 0.02
      ) {
        this.camera.position.copy(this.camLerpTarget);
        this.camLerpTarget = null;
      }
    }

    if (this.haloRing) this.haloRing.rotation.z = t * 0.32;
    if (this.outerRing) this.outerRing.rotation.z = -t * 0.22;
    if (this.particles) this.particles.rotation.y = t * 0.12;

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

/**
 * Lightweight minimalist 3D Aviation Globe & Golden Orbit for the 2026 Report Hero
 */
export class ReportHero3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    this.camera.position.set(0, 0.4, 6.2);

    this.group = new THREE.Group();
    this.group.position.set(2.1, -0.1, 0);

    const wireGlobe = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.75, 2),
      new THREE.MeshBasicMaterial({
        color: 0x005b6e,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      })
    );
    this.group.add(wireGlobe);

    const orbit1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.012, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0xc69f47, transparent: true, opacity: 0.55 })
    );
    orbit1.rotation.x = Math.PI * 0.36;
    orbit1.rotation.y = Math.PI * 0.18;
    this.group.add(orbit1);

    const orbit2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.008, 12, 120),
      new THREE.MeshBasicMaterial({ color: 0x005b6e, transparent: true, opacity: 0.25 })
    );
    orbit2.rotation.x = Math.PI * 0.58;
    orbit2.rotation.z = -Math.PI * 0.22;
    this.group.add(orbit2);

    this.scene.add(this.group);

    this.timer = new THREE.Timer();
    this.timer.connect(document);
    this.running = false;
    window.addEventListener("resize", () => this.resize());
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(1, parent.clientWidth);
    const h = Math.max(1, parent.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.group.position.x = w < 768 ? 0 : 2.15;
  }

  start() {
    this.resize();
    if (this.running) return;
    this.running = true;
    this.renderer.setAnimationLoop(() => {
      this.timer.update();
      const t = this.timer.getElapsed();
      this.group.rotation.y = t * 0.14;
      this.group.rotation.x = Math.sin(t * 0.3) * 0.08;
      this.renderer.render(this.scene, this.camera);
    });
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }
}
