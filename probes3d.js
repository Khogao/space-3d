/**
 * Museum-Grade Procedural 3D Spacecraft Models for Three.js (Zero external assets)
 * Models: Voyager 1/2, Pioneer 10/11, New Horizons, JWST, Parker Solar Probe, ISS, Hubble, Juno
 */
(function (global) {
  // --- Procedural Metallic / Photovoltaic / Crinkled Gold MLI Canvas Textures ---
  function makeSolarTexture(bgHex, cellHex, lineHex) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = bgHex; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = cellHex;
    for (let x = 2; x < 256; x += 16) {
      for (let y = 2; y < 128; y += 16) ctx.fillRect(x, y, 13, 13);
    }
    ctx.strokeStyle = lineHex; ctx.lineWidth = 1;
    for (let x = 0; x <= 256; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
    for (let y = 0; y <= 128; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  function makeGoldFoilTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#d4a238'; ctx.fillRect(0, 0, 128, 128);
    let s = 42;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,232,145,0.28)' : 'rgba(130,82,12,0.28)';
      ctx.beginPath();
      const x = rnd() * 128, y = rnd() * 128;
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rnd() - 0.5) * 26, y + (rnd() - 0.5) * 26);
      ctx.lineTo(x + (rnd() - 0.5) * 26, y + (rnd() - 0.5) * 26);
      ctx.closePath(); ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  const TEX_SOLAR_BLUE   = makeSolarTexture('#0f172a', '#1e3a8a', 'rgba(148,185,245,0.45)');
  const TEX_SOLAR_COPPER = makeSolarTexture('#3b210b', '#b86f28', 'rgba(255,215,140,0.42)');
  const TEX_ISS_SOLAR    = (function () {
    // Authentic SpaceX Crew Dragon 5 ISS SAW texture: dark bronze-charcoal cells + crisp silver-white accordion grid lines!
    const c = document.createElement('canvas');
    c.width = 128; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1d1613'; ctx.fillRect(0, 0, 128, 512);
    for (let y = 0; y < 512; y += 16) {
      for (let x = 0; x < 128; x += 16) {
        ctx.fillStyle = ((x + y) / 16) % 2 === 0 ? '#3d2a1e' : '#2f2018';
        ctx.fillRect(x + 1, y + 1, 14, 14);
      }
    }
    // Crisp bright silver horizontal fold lines & fine vertical bus bars (signature ISS look!)
    ctx.strokeStyle = 'rgba(220, 228, 238, 0.72)'; ctx.lineWidth = 1.5;
    for (let y = 0; y <= 512; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(200, 212, 226, 0.48)'; ctx.lineWidth = 1;
    for (let x = 0; x <= 128; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke(); }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  })();
  const TEX_GOLD_FOIL    = makeGoldFoilTexture();

  const MAT_GOLD_FOIL = new THREE.MeshStandardMaterial({ map: TEX_GOLD_FOIL, bumpMap: TEX_GOLD_FOIL, bumpScale: 0.025, metalness: 0.86, roughness: 0.28 });
  const MAT_GOLD_MIRROR = new THREE.MeshStandardMaterial({ color: 0xffc940, metalness: 0.96, roughness: 0.14, emissive: 0x422a00, emissiveIntensity: 0.32 });
  const MAT_DARK_CARBON = new THREE.MeshStandardMaterial({ color: 0x151922, roughness: 0.65, metalness: 0.45 });
  const MAT_CHARCOAL_MLI = new THREE.MeshStandardMaterial({ color: 0x222733, bumpMap: TEX_GOLD_FOIL, bumpScale: 0.015, roughness: 0.5, metalness: 0.6 });
  const MAT_TITANIUM = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.34, metalness: 0.78 });
  const MAT_WHITE_THERM = new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.38, metalness: 0.22 });
  const MAT_SOLAR_BLUE = new THREE.MeshStandardMaterial({ map: TEX_SOLAR_BLUE, metalness: 0.68, roughness: 0.24, side: THREE.DoubleSide });
  const MAT_SOLAR_COPPER = new THREE.MeshStandardMaterial({ map: TEX_SOLAR_COPPER, metalness: 0.72, roughness: 0.26, side: THREE.DoubleSide });

  function makeParabolicDish(radius, depth, segments) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push(new THREE.Vector2(t * radius, t * t * depth));
    }
    const dish = new THREE.Mesh(
      new THREE.LatheGeometry(pts, segments || 32),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4, metalness: 0.18, side: THREE.DoubleSide })
    );
    // Rim ring + sub-reflector feed horn + 3 tripod struts
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.018, 8, 32), MAT_TITANIUM);
    rim.rotation.x = Math.PI / 2; rim.position.y = depth;
    dish.add(rim);

    const feed = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.075, radius * 0.11, depth * 0.58, 12), MAT_TITANIUM);
    feed.position.y = depth * 1.48;
    dish.add(feed);

    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      dish.add(makeRod(
        new THREE.Vector3(Math.cos(a) * radius * 0.74, depth * 0.54, Math.sin(a) * radius * 0.74),
        new THREE.Vector3(0, depth * 1.48, 0),
        radius * 0.015, 0x94a3b8
      ));
    }
    return dish;
  }

  function makeRod(p1, p2, radius, color) {
    const dir = p2.clone().sub(p1);
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, dir.length(), 8),
      color ? new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.32 }) : MAT_TITANIUM
    );
    rod.position.copy(p1).add(p2).multiplyScalar(0.5);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return rod;
  }

  function makeFinnedRTG(radius, length) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 10), MAT_DARK_CARBON));
    for (let k = 0; k < 4; k++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.5, length * 0.88, radius * 0.14), MAT_CHARCOAL_MLI);
      fin.rotation.y = (k / 4) * Math.PI;
      g.add(fin);
    }
    return g;
  }

  // 1. VOYAGER 1 & 2 (3.7m HGA dish, 10-bay bus, Golden Record, finned 3-RTG boom, Science Scan Platform, 13m Mag & V-whips)
  function buildVoyager() {
    const g = new THREE.Group();
    const dish = makeParabolicDish(1.0, 0.28, 32);
    dish.position.y = 0.16;
    g.add(dish);

    // 10-sided Decagonal Bus + 10 individual equipment bay modules
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.32, 10), MAT_CHARCOAL_MLI);
    bus.position.y = -0.04;
    g.add(bus);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const bay = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.08), k % 3 === 0 ? MAT_GOLD_FOIL : MAT_DARK_CARBON);
      bay.position.set(Math.cos(a) * 0.45, -0.04, Math.sin(a) * 0.45);
      bay.rotation.y = -a + Math.PI / 2;
      g.add(bay);
    }

    // Iconic Golden Record with center spindle ring
    const record = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.025, 24), MAT_GOLD_MIRROR);
    record.rotation.z = Math.PI / 2; record.position.set(0.50, -0.04, 0);
    g.add(record);

    // RTG Boom + 3 Finned MHW-RTG nuclear canisters
    const rtgStart = new THREE.Vector3(-0.36, -0.08, 0.12);
    const rtgEnd = new THREE.Vector3(-1.52, -0.40, 0.44);
    g.add(makeRod(rtgStart, rtgEnd, 0.024, 0x94a3b8));
    const rtgDir = rtgEnd.clone().sub(rtgStart).normalize();
    for (let i = 0; i < 3; i++) {
      const rtg = makeFinnedRTG(0.075, 0.23);
      rtg.position.lerpVectors(rtgStart, rtgEnd, 0.44 + i * 0.25);
      rtg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rtgDir);
      g.add(rtg);
    }

    // Articulated Science Scan Platform with dual ISS camera lenses & IRIS spectrometer
    const scanStart = new THREE.Vector3(0.32, -0.08, -0.15);
    const scanEnd = new THREE.Vector3(1.25, -0.22, -0.48);
    g.add(makeRod(scanStart, scanEnd, 0.020, 0x94a3b8));
    const plat = new THREE.Group();
    plat.position.copy(scanEnd);
    plat.add(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.22), MAT_GOLD_FOIL));
    const lens1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), MAT_DARK_CARBON);
    lens1.rotation.z = Math.PI / 2; lens1.position.set(0.15, 0.03, 0.04); plat.add(lens1);
    const lens2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 10), MAT_TITANIUM);
    lens2.rotation.z = Math.PI / 2; lens2.position.set(0.14, -0.03, -0.05); plat.add(lens2);
    g.add(plat);

    // 13m Magnetometer Boom with 2 sensor pods + Twin 10m V-whip antennas
    const magEnd = new THREE.Vector3(0.15, -0.35, 3.2);
    g.add(makeRod(new THREE.Vector3(0, -0.1, 0.42), magEnd, 0.014, 0x94a3b8));
    [0.62, 0.98].forEach(t => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 8), MAT_GOLD_FOIL);
      pod.position.lerpVectors(new THREE.Vector3(0, -0.1, 0.42), magEnd, t);
      g.add(pod);
    });
    g.add(makeRod(new THREE.Vector3(-0.15, -0.12, -0.35), new THREE.Vector3(-1.45, -0.82, -2.4), 0.008, 0xe2e8f0));
    g.add(makeRod(new THREE.Vector3(0.15, -0.12, -0.35), new THREE.Vector3(1.3, -0.95, -2.35), 0.008, 0xe2e8f0));
    return g;
  }

  // 2. PIONEER 10 & 11 (2.74m HGA dish, crinkled Gold-MLI hexagonal bus, 2 dual-finned SNAP-19 RTG trusses, Magnetometer & Pioneer Plaque)
  function buildPioneer() {
    const g = new THREE.Group();
    const dish = makeParabolicDish(0.88, 0.24, 30);
    dish.position.y = 0.16;
    g.add(dish);

    // Crinkled Gold-MLI Hexagonal Bus + side instrument compartment
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 6), MAT_GOLD_FOIL);
    bus.position.y = -0.02;
    g.add(bus);
    const sideBay = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.28), MAT_CHARCOAL_MLI);
    sideBay.position.set(0, -0.02, 0.34);
    g.add(sideBay);

    // 2 Diverging Dual-Truss RTG Booms (120 deg apart) with finned SNAP-19 RTGs
    [-0.95, 0.95].forEach(ang => {
      const p1a = new THREE.Vector3(Math.cos(ang - 0.14) * 0.32, -0.02, Math.sin(ang - 0.14) * 0.32);
      const p1b = new THREE.Vector3(Math.cos(ang + 0.14) * 0.32, -0.02, Math.sin(ang + 0.14) * 0.32);
      const p2 = new THREE.Vector3(Math.cos(ang) * 1.72, -0.18, Math.sin(ang) * 1.72);
      g.add(makeRod(p1a, p2, 0.013, 0xcbd5e1));
      g.add(makeRod(p1b, p2, 0.013, 0xcbd5e1));
      const dir = p2.clone().sub(p1a).normalize();
      [0.78, 0.96].forEach(t => {
        const cyl = makeFinnedRTG(0.068, 0.18);
        cyl.position.lerpVectors(p1a, p2, t);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        g.add(cyl);
      });
    });

    // Long Magnetometer Boom + sensor cylinder
    const magEnd = new THREE.Vector3(-2.55, -0.1, 0);
    g.add(makeRod(new THREE.Vector3(-0.34, -0.04, 0), magEnd, 0.013, 0x94a3b8));
    const magHead = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 10), MAT_WHITE_THERM);
    magHead.rotation.z = Math.PI / 2; magHead.position.copy(magEnd);
    g.add(magHead);

    // Etched Gold Pioneer Plaque
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.015), MAT_GOLD_MIRROR);
    plaque.position.set(0.37, -0.02, 0); plaque.rotation.y = Math.PI / 2;
    g.add(plaque);
    return g;
  }

  // 3. NEW HORIZONS ("Grand Piano" Crinkled Gold-MLI Triangular Bus + 2.1m HGA & MGA stacked dishes + Finned GPHS-RTG + LORRI)
  function buildNewHorizons() {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-0.58, -0.46); shape.lineTo(0.70, -0.34); shape.lineTo(0.12, 0.66); shape.closePath();
    const extrude = new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    extrude.rotateX(Math.PI / 2);
    const bus = new THREE.Mesh(extrude, MAT_GOLD_FOIL);
    bus.position.y = 0.08;
    g.add(bus);

    // Dark thermal louver panels on bus sides
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.04), MAT_DARK_CARBON);
    louver.position.set(0.08, -0.09, -0.42);
    g.add(louver);

    // 2.1m White Parabolic HGA Dish + stacked Medium-Gain Dish
    const dish = makeParabolicDish(0.76, 0.21, 30);
    dish.position.set(0.05, 0.14, 0.02);
    g.add(dish);
    const mga = makeParabolicDish(0.18, 0.05, 16);
    mga.position.set(0.05, 0.48, 0.02);
    g.add(mga);

    // Finned Black GPHS-RTG jutting diagonally from corner
    const rtgStart = new THREE.Vector3(-0.46, -0.06, -0.34);
    const rtgEnd = new THREE.Vector3(-1.35, -0.18, -0.82);
    const rtg = makeFinnedRTG(0.11, 0.72);
    rtg.position.lerpVectors(rtgStart, rtgEnd, 0.54);
    rtg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), rtgEnd.clone().sub(rtgStart).normalize());
    g.add(rtg);

    // LORRI Telescope Barrel + Ralph & Alice optical housings
    const lorri = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.32, 14), MAT_WHITE_THERM);
    lorri.rotation.z = Math.PI / 2; lorri.position.set(0.58, -0.05, -0.12);
    g.add(lorri);
    const ralph = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.22), MAT_CHARCOAL_MLI);
    ralph.position.set(0.45, -0.08, 0.22);
    g.add(ralph);
    return g;
  }

  // 4. JAMES WEBB SPACE TELESCOPE (JWST): 18 INDIVIDUAL Gold Hexagonal Mirror Segments + ISIM + 5-Layer Flared Kapton Sunshield
  function buildJWST() {
    const g = new THREE.Group();
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 1.55); shieldShape.lineTo(0.84, 0.22); shieldShape.lineTo(0.56, -0.78);
    shieldShape.lineTo(0, -1.18); shieldShape.lineTo(-0.56, -0.78); shieldShape.lineTo(-0.84, 0.22);
    shieldShape.closePath();

    const shieldGeo = new THREE.ShapeGeometry(shieldShape);
    shieldGeo.rotateX(Math.PI / 2);
    const layerCols = [0xc98eb8, 0xcbd5e1, 0xd8e2ee, 0xe2e8f0, 0xf1f5f9];
    for (let i = 0; i < 5; i++) {
      const layer = new THREE.Mesh(shieldGeo, new THREE.MeshStandardMaterial({ color: layerCols[i], metalness: 0.78, roughness: 0.24, side: THREE.DoubleSide }));
      layer.position.y = -0.26 + i * 0.052;
      const sc = 1.0 - i * 0.028;
      layer.scale.set(sc, 1, sc);
      g.add(layer);
    }
    [[0, 1.55], [0.84, 0.22], [-0.84, 0.22], [0, -1.18]].forEach(([sx, sz]) => {
      g.add(makeRod(new THREE.Vector3(sx, -0.28, sz), new THREE.Vector3(sx * 0.89, -0.04, sz * 0.89), 0.015, 0x94a3b8));
    });
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.24), MAT_TITANIUM);
    flap.position.set(0, -0.24, -1.32); flap.rotation.x = 0.22; g.add(flap);

    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.44, 8), MAT_DARK_CARBON);
    tower.position.set(0, 0.14, -0.14); g.add(tower);

    const mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(0, 0.62, -0.12);
    g.add(mirrorGroup);

    const segR = 0.105, pitch = segR * Math.sqrt(3) * 1.07;
    const segGeo = new THREE.CylinderGeometry(segR, segR, 0.032, 6);
    segGeo.rotateX(Math.PI / 2); segGeo.rotateZ(Math.PI / 6);
    for (let q = -2; q <= 2; q++) {
      for (let r = -2; r <= 2; r++) {
        const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(-q - r));
        if (dist !== 1 && dist !== 2) continue;
        const hx = pitch * (q + r * 0.5), hy = pitch * (r * Math.sqrt(3) / 2);
        const tile = new THREE.Mesh(segGeo, MAT_GOLD_MIRROR);
        tile.position.set(hx, hy, (hx * hx + hy * hy) * 0.22);
        tile.lookAt(new THREE.Vector3(0, 0, 2.2));
        mirrorGroup.add(tile);
      }
    }
    const baffle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 0.24, 6), MAT_DARK_CARBON);
    baffle.rotation.x = Math.PI / 2; baffle.position.set(0, 0, 0.10); mirrorGroup.add(baffle);
    const backplane = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.05, 6), MAT_DARK_CARBON);
    backplane.rotation.x = Math.PI / 2; backplane.position.set(0, 0, -0.04); mirrorGroup.add(backplane);
    const isim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.34), MAT_DARK_CARBON);
    isim.position.set(0, -0.02, -0.22); mirrorGroup.add(isim);

    const secPos = new THREE.Vector3(0, 0.02, 0.78);
    const secHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.105, 0.06, 16), MAT_DARK_CARBON);
    secHousing.rotation.x = Math.PI / 2; secHousing.position.copy(secPos); mirrorGroup.add(secHousing);
    const secMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 16), MAT_GOLD_MIRROR);
    secMirror.rotation.x = Math.PI / 2; secMirror.position.set(0, 0.02, 0.75); mirrorGroup.add(secMirror);
    mirrorGroup.add(makeRod(new THREE.Vector3(0, 0.50, 0.04), secPos, 0.015, 0x1e293b));
    mirrorGroup.add(makeRod(new THREE.Vector3(-0.34, -0.42, 0.04), secPos, 0.015, 0x1e293b));
    mirrorGroup.add(makeRod(new THREE.Vector3(0.34, -0.42, 0.04), secPos, 0.015, 0x1e293b));

    const bus = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.48), MAT_DARK_CARBON);
    bus.position.set(0, -0.38, -0.22); g.add(bus);
    const solarWing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.65), MAT_SOLAR_BLUE);
    solarWing.position.set(0, -0.42, -0.78); solarWing.rotation.x = -0.15; g.add(solarWing);
    const hga = makeParabolicDish(0.15, 0.045, 16);
    hga.position.set(0.26, -0.46, -0.28); hga.rotation.x = Math.PI; g.add(hga);
    return g;
  }

  // 5. PARKER SOLAR PROBE: Fiery Hexagonal TPS Heat Shield + 6 Titanium Truss Struts + Charcoal Bus + Radiators + HGA + Solar Probe Cup
  function buildParker() {
    const g = new THREE.Group();
    const shieldFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.66, 0.055, 6),
      new THREE.MeshStandardMaterial({ color: 0xfef9ef, roughness: 0.32, metalness: 0.12, emissive: 0xff8c24, emissiveIntensity: 0.35 })
    );
    shieldFront.rotation.x = Math.PI / 2; shieldFront.position.z = 0.56; g.add(shieldFront);
    const shieldCore = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.61, 0.07, 6), MAT_DARK_CARBON);
    shieldCore.rotation.x = Math.PI / 2; shieldCore.position.z = 0.50; g.add(shieldCore);

    for (let k = 0; k < 6; k++) {
      const a1 = (k / 6) * Math.PI * 2, a2 = ((k + 0.5) / 6) * Math.PI * 2;
      g.add(makeRod(new THREE.Vector3(Math.cos(a1) * 0.46, Math.sin(a1) * 0.46, 0.47), new THREE.Vector3(Math.cos(a2) * 0.33, Math.sin(a2) * 0.33, 0.26), 0.016, 0x94a3b8));
    }
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const radPanel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.22), MAT_WHITE_THERM);
      radPanel.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.22); radPanel.rotation.z = a; g.add(radPanel);
    }
    const mainBus = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.72, 6), MAT_CHARCOAL_MLI);
    mainBus.rotation.x = Math.PI / 2; mainBus.position.z = -0.10; g.add(mainBus);
    const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.355, 0.37, 0.16, 6), MAT_GOLD_FOIL);
    goldBand.rotation.x = Math.PI / 2; goldBand.position.z = -0.22; g.add(goldBand);
    const rearCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.16, 6), MAT_DARK_CARBON);
    rearCollar.rotation.x = Math.PI / 2; rearCollar.position.z = -0.52; g.add(rearCollar);

    const hga = makeParabolicDish(0.24, 0.07, 20);
    hga.position.set(0.42, 0.08, -0.22); hga.rotation.z = -Math.PI / 2.2; g.add(hga);
    g.add(makeRod(new THREE.Vector3(-0.32, 0.12, 0.22), new THREE.Vector3(-0.62, 0.22, 0.50), 0.02, 0xcbd5e1));
    const spc = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.12, 12), MAT_TITANIUM);
    spc.rotation.x = Math.PI / 2; spc.position.set(-0.63, 0.22, 0.54); g.add(spc);

    [-1, 1].forEach(s => {
      g.add(makeRod(new THREE.Vector3(s * 0.34, -0.08, -0.16), new THREE.Vector3(s * 0.56, -0.12, -0.24), 0.018, 0x94a3b8));
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.028, 0.24), MAT_SOLAR_BLUE);
      wing.position.set(s * 0.76, -0.14, -0.28); wing.rotation.y = s * 0.26; wing.rotation.x = 0.18; g.add(wing);
    });
    [0, 1, 2, 3].forEach(k => {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      g.add(makeRod(new THREE.Vector3(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.44), new THREE.Vector3(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0.30), 0.010, 0xe2e8f0));
    });
    const magEnd = new THREE.Vector3(0, 0.18, -1.72);
    g.add(makeRod(new THREE.Vector3(0, 0.02, -0.56), magEnd, 0.015, 0x94a3b8));
    [0.55, 0.78, 0.98].forEach(t => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.10), t > 0.9 ? MAT_GOLD_FOIL : MAT_TITANIUM);
      box.position.lerpVectors(new THREE.Vector3(0, 0.02, -0.56), magEnd, t); g.add(box);
    });
    return g;
  }

  // 6. INTERNATIONAL SPACE STATION (ISS): Photo-Accurate to SpaceX Crew Dragon 5 Reference (109m x 73m exact proportions!)
  function buildISS() {
    const g = new THREE.Group();
    const matSilver = new THREE.MeshStandardMaterial({ color: 0xd8e2ee, metalness: 0.78, roughness: 0.24 });
    const matWhite  = new THREE.MeshStandardMaterial({ color: 0xedf2f7, metalness: 0.28, roughness: 0.32 });
    const matTruss  = new THREE.MeshStandardMaterial({ color: 0x9aa8ba, metalness: 0.84, roughness: 0.30 });
    const matDark   = new THREE.MeshStandardMaterial({ color: 0x222936, metalness: 0.72, roughness: 0.40 });
    const matRad    = new THREE.MeshStandardMaterial({ color: 0xe6edf5, metalness: 0.22, roughness: 0.34, side: THREE.DoubleSide });
    const matSaw    = new THREE.MeshStandardMaterial({
      map: TEX_ISS_SOLAR, color: 0xd8c4b2, metalness: 0.58, roughness: 0.30,
      emissive: 0x1c1410, emissiveIntensity: 0.25, side: THREE.DoubleSide
    });

    // 1. 109m Integrated Main Truss along X (-1.75 to +1.75) — bright silver end segments + open skeletal mid-bays!
    [-0.048, 0.048].forEach(y => [-0.048, 0.048].forEach(z => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.014, 0.014), matSilver);
      rail.position.set(0, y, z); g.add(rail);
    }));
    // Solid silver-white truss enclosures at center (S0) & outer rotary joints (P4/P6 & S4/S6)
    [[-1.38, 0.72], [0, 0.78], [1.38, 0.72]].forEach(([cx, w]) => {
      const seg = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.09), matSilver);
      seg.position.set(cx, 0, 0); g.add(seg);
    });
    // Open dark skeletal cross-ribs along the entire 109m span
    for (let x = -1.68; x <= 1.68; x += 0.14) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.11, 0.11), matDark);
      rib.position.set(x, 0, 0); g.add(rib);
    }

    // 2. Central US/ESA/JAXA Pressurized Cluster (silver-white cylinders, exact Crew Dragon 5 silhouette)
    const centralMods = [
      [0, -0.05,  0.10, 0.095, 0.36, matSilver], // Destiny Lab
      [0, -0.05,  0.42, 0.092, 0.28, matWhite],  // Harmony Node 2
      [0, -0.05, -0.22, 0.090, 0.24, matSilver], // Unity Node 1
      [0, -0.05, -0.52, 0.082, 0.34, matWhite],  // Zarya FGB
      [0, -0.05, -0.88, 0.080, 0.36, matSilver], // Zvezda Service Module
      [0, -0.05, -1.24, 0.052, 0.30, matDark]    // Docked Russian Progress / Soyuz at aft tail!
    ];
    centralMods.forEach(([x, y, z, r, len, mat]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 18), mat);
      m.rotation.x = Math.PI / 2; m.position.set(x, y, z); g.add(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.01, 8, 18), matDark);
      ring.position.set(x, y, z + len * 0.48); g.add(ring);
    });

    // Side Labs: ESA Columbus (port/left) & JAXA Kibo + Exposed Facility (starboard/right)
    const columbus = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.34, 16), matSilver);
    columbus.rotation.z = Math.PI / 2; columbus.position.set(-0.25, -0.05, 0.38); g.add(columbus);
    const kibo = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.46, 16), matSilver);
    kibo.rotation.z = Math.PI / 2; kibo.position.set(0.30, -0.05, 0.38); g.add(kibo);
    const kiboPorch = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.14), matTruss);
    kiboPorch.position.set(0.60, -0.05, 0.38); g.add(kiboPorch);

    // 3. Russian Segment Blue Solar Wings on Zvezda + tiny Soyuz/Progress tail wings (exact photo match!)
    [-0.28, 0.28].forEach(x => {
      const rw = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.01, 0.095), MAT_SOLAR_BLUE);
      rw.position.set(x, -0.05, -0.88); g.add(rw);
    });
    [-0.12, 0.12].forEach(x => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.048), MAT_SOLAR_BLUE);
      sw.position.set(x, -0.05, -1.32); g.add(sw);
    });

    // 4. Prominent Angled White Thermal Radiator Panels (2 inner EATCS sets + 4 outer PV radiators!)
    [-0.58, -0.44, 0.44, 0.58].forEach(x => {
      const rad = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.01, 0.46), matRad);
      rad.position.set(x, 0.04, -0.26); rad.rotation.z = x < 0 ? 0.18 : -0.18; g.add(rad);
    });
    [-1.56, -1.04, 1.04, 1.56].forEach(x => {
      const pvRad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.28), matRad);
      pvRad.position.set(x, -0.02, -0.20); g.add(pvRad);
    });

    // 5. 8 GIANT Signature Dark-Bronze Silver-Gridded Solar Array Wings (exact 73m tall x 109m wide proportions!)
    [-1.62, -1.24, 1.24, 1.62].forEach((x, idx) => {
      const sarj = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.09, 14), matSilver);
      sarj.rotation.z = Math.PI / 2; sarj.position.set(x, 0, 0); g.add(sarj);
      // Slight real-life solar tracking pitch difference between starboard & port pairs (just like Crew Dragon 5 photo!)
      const twistY = idx >= 2 ? 0.26 : -0.12;
      [-1, 1].forEach(side => {
        const wingGroup = new THREE.Group();
        wingGroup.position.set(x, 0, side * 0.08);
        wingGroup.rotation.y = twistY;
        // Thin bright silver central deployment mast
        const mast = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 1.38), matSilver);
        mast.position.set(0, 0, side * 0.70); wingGroup.add(mast);
        // Twin dark-bronze silver-gridded photovoltaic blankets flanking the central mast
        [-0.095, 0.095].forEach(dx => {
          const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.008, 1.34), matSaw);
          blanket.position.set(dx, 0, side * 0.70); wingGroup.add(blanket);
        });
        // Crisp silver end tension bar
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.022), matSilver);
        tip.position.set(0, 0, side * 1.38); wingGroup.add(tip);
        g.add(wingGroup);
      });
    });

    return g;
  }

  // 7. HUBBLE SPACE TELESCOPE: Multi-Stage Silver Foil Tube + Aft Shroud + Hinged Aperture Door + Twin Gridded Solar Wings + Dual HGA Dishes
  function buildHubble() {
    const g = new THREE.Group();
    const matSilver = new THREE.MeshStandardMaterial({ color: 0xdde5ef, bumpMap: TEX_GOLD_FOIL, bumpScale: 0.012, metalness: 0.84, roughness: 0.24 });

    // Wider Aft Shroud (Equipment Bay) + Forward Optical Light Shield
    const aft = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.56, 20), matSilver);
    aft.rotation.x = Math.PI / 2; aft.position.z = -0.36; g.add(aft);
    const fwd = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.26, 0.78, 20), matSilver);
    fwd.rotation.x = Math.PI / 2; fwd.position.z = 0.28; g.add(fwd);

    // Dark recessed interior baffle at front opening
    const aperture = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 20), MAT_DARK_CARBON);
    aperture.rotation.x = Math.PI / 2; aperture.position.z = 0.66; g.add(aperture);

    // Metallic structural rings + equipment bay boxes
    [-0.12, 0.25, 0.62].forEach(z => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(z < 0 ? 0.325 : 0.26, 0.016, 8, 24), MAT_DARK_CARBON);
      ring.position.z = z; g.add(ring);
    });

    // Iconic Hinged Open Aperture Door
    const door = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.025, 20), matSilver);
    door.position.set(0, 0.34, 0.74); door.rotation.x = -0.45; g.add(door);

    // Twin Deployable Dark-Blue Gridded Solar Array Wings
    [-1, 1].forEach(s => {
      g.add(makeRod(new THREE.Vector3(s * 0.26, 0, 0.05), new THREE.Vector3(s * 1.25, 0, 0.05), 0.015, 0x94a3b8));
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.022, 0.32), MAT_SOLAR_BLUE);
      panel.position.set(s * 0.80, 0, 0.05); panel.rotation.x = 0.25; g.add(panel);
    });

    // Twin Deployable High-Gain Dish Antennas (top & bottom masts)
    [1, -1].forEach(s => {
      g.add(makeRod(new THREE.Vector3(0, s * 0.26, 0.02), new THREE.Vector3(0, s * 0.72, 0.02), 0.012, 0x94a3b8));
      const d = makeParabolicDish(0.14, 0.04, 16);
      d.position.set(0, s * 0.74, 0.02);
      if (s < 0) d.rotation.x = Math.PI;
      g.add(d);
    });
    return g;
  }

  // 8. NASA JUNO: Hexagonal Armored Vault Bus + Top 2.5m HGA Dish + 3 Segmented 120° Windmill Solar Wings + Magnetometer Tip
  function buildJuno() {
    const g = new THREE.Group();
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.34, 6), MAT_CHARCOAL_MLI);
    g.add(bus);
    // Gold MLI upper deck + 6 side MWR radiometer panels
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 6), MAT_GOLD_FOIL);
    deck.position.y = 0.18; g.add(deck);

    const dish = makeParabolicDish(0.32, 0.09, 24);
    dish.position.y = 0.22; g.add(dish);

    // 3 Massive 120° Segmented Windmill Solar Array Wings (4 hinged panels each!)
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const wingGroup = new THREE.Group();
      wingGroup.rotation.y = a;
      for (let seg = 0; seg < 4; seg++) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.024, 0.30), MAT_SOLAR_BLUE);
        panel.position.set(0.52 + seg * 0.39, 0, 0);
        wingGroup.add(panel);
        const hinge = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.032, 0.28), MAT_TITANIUM);
        hinge.position.set(0.33 + seg * 0.39, 0, 0);
        wingGroup.add(hinge);
      }
      // Wing 0 carries the iconic twin Magnetometer boom at its outer tip!
      if (k === 0) {
        const mag = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.14), MAT_GOLD_FOIL);
        mag.position.set(2.06, 0, 0); wingGroup.add(mag);
      }
      g.add(wingGroup);
    }
    return g;
  }

  // ===========================================================================
  // OFFICIAL NASA 3D RESOURCES (.glb) LOADER WITH AUTO-NORMALIZATION & CACHING
  // ===========================================================================
  const NASA_GLB_MAP = {
    jwst:       'models/jwst.glb',
    hubble:     'models/hubble.glb',
    iss:        'models/iss.glb',
    parker:     'models/parker.glb',
    voyager1:   'models/voyager.glb',
    voyager2:   'models/voyager.glb',
    pioneer10:  'models/pioneer.glb',
    pioneer11:  'models/pioneer.glb',
    juno:       'models/juno.glb'
  };

  const glbPromiseCache = new Map();
  let gltfLoaderInstance = null;

  function loadNasaGlb(url) {
    if (glbPromiseCache.has(url)) return glbPromiseCache.get(url);
    if (!gltfLoaderInstance && THREE.GLTFLoader) {
      gltfLoaderInstance = new THREE.GLTFLoader();
      if (THREE.DRACOLoader) {
        const draco = new THREE.DRACOLoader();
        draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/libs/draco/gltf/');
        gltfLoaderInstance.setDRACOLoader(draco);
      }
    }
    if (!gltfLoaderInstance) return Promise.resolve(null);
    const p = new Promise(resolve => {
      gltfLoaderInstance.load(url, gltf => resolve(gltf.scene), undefined, err => {
        console.warn('[NASA GLB] Failed to load', url, err);
        resolve(null);
      });
    });
    glbPromiseCache.set(url, p);
    return p;
  }

  function buildProceduralById(id) {
    if (id === 'voyager1' || id === 'voyager2') return buildVoyager();
    if (id === 'pioneer10' || id === 'pioneer11') return buildPioneer();
    if (id === 'newhorizons') return buildNewHorizons();
    if (id === 'jwst') return buildJWST();
    if (id === 'parker') return buildParker();
    if (id === 'iss') return buildISS();
    if (id === 'hubble') return buildHubble();
    if (id === 'juno') return buildJuno();
    return buildVoyager();
  }

  // Helper: create a subtle metallic IBL environment so NASA gold mirrors & silver foil gleam realistically!
  global.setupSpaceMetalEnv = function (renderer, scene) {
    if (!THREE.PMREMGenerator) return;
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0b0f18);
    // Warm sunlit key reflection + cool cosmic fill panels
    const sunPanel = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ color: 0xfff0cc, side: THREE.DoubleSide }));
    sunPanel.position.set(14, 10, 14); sunPanel.lookAt(0, 0, 0); envScene.add(sunPanel);
    const fill1 = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ color: 0x6b8cae, side: THREE.DoubleSide }));
    fill1.position.set(-16, 6, -12); fill1.lookAt(0, 0, 0); envScene.add(fill1);
    const fill2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshBasicMaterial({ color: 0x3b4d66, side: THREE.DoubleSide }));
    fill2.position.set(0, -16, 0); fill2.lookAt(0, 0, 0); envScene.add(fill2);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  };

  global.createSpacecraftModel = function (id, scale) {
    const wrapper = new THREE.Group();
    const s = scale || 1;
    const glbUrl = NASA_GLB_MAP[id];

    // Invisible click target sphere so raycaster works immediately
    const hit = new THREE.Mesh(new THREE.SphereGeometry(s * 0.85, 8, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.userData.bodyId = id;
    wrapper.add(hit);

    if (glbUrl && THREE.GLTFLoader) {
      loadNasaGlb(glbUrl).then(origScene => {
        if (!origScene) {
          const fb = buildProceduralById(id);
          fb.scale.set(s, s, s);
          fb.traverse(o => { if (o.isMesh) o.userData.bodyId = id; });
          wrapper.add(fb);
          return;
        }
        const clone = origScene.clone(true);
        // Strip NASA ISS_stationary.glb's 7 detached floating orphan disc meshes ('bendedtru*' & 'pCylinder*' at y=+41)!
        if (id === 'iss') {
          const toRemove = [];
          clone.traverse(o => { if (/^(bendedtru|pCylinder)/i.test(o.name)) toRemove.push(o); });
          toRemove.forEach(o => o.parent && o.parent.remove(o));
        }
        // Compute bounding box, center at origin & normalize largest dimension cleanly!
        const box = new THREE.Box3().setFromObject(clone);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const targetSpan = s * 2.55;
        const normScale = targetSpan / maxDim;

        const pivot = new THREE.Group();
        clone.position.copy(center).multiplyScalar(-1);
        pivot.add(clone);
        pivot.scale.set(normScale, normScale, normScale);
        pivot.traverse(o => {
          if (o.isMesh) {
            o.userData.bodyId = id;
            if (id === 'iss' && o.material) {
              // Real NASA ISS_stationary.glb CAD geometry + auto-generated planar UVs + Crew Dragon 5 photographic colors!
              const mn = (o.material.name || '').toLowerCase();
              if (mn.includes('lambert7')) {
                // Generate crisp planar UVs along (Z, Y) for NASA's 8 giant solar wings so TEX_ISS_SOLAR grid renders razor-sharp!
                if (o.geometry && o.geometry.attributes.position && !o.geometry.attributes.uv) {
                  const pos = o.geometry.attributes.position;
                  const uvs = new Float32Array(pos.count * 2);
                  for (let i = 0; i < pos.count; i++) {
                    uvs[i * 2]     = pos.getZ(i) * 0.22;
                    uvs[i * 2 + 1] = pos.getY(i) * 0.22;
                  }
                  o.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
                }
                o.material = new THREE.MeshStandardMaterial({
                  map: TEX_ISS_SOLAR, color: 0xd8c4b2, metalness: 0.58, roughness: 0.30,
                  emissive: 0x1c1410, emissiveIntensity: 0.26, side: THREE.DoubleSide
                });
              } else if (mn.includes('anisotropic')) {
                // Bright anodized silver truss & structural segments
                o.material = new THREE.MeshStandardMaterial({ color: 0xd6e0ec, metalness: 0.80, roughness: 0.26 });
              } else if (mn.includes('apollohorns') || mn.includes('bendedtruss')) {
                // Dark skeletal truss cross-braces & solar mast frames
                o.material = new THREE.MeshStandardMaterial({ color: 0x242c3a, metalness: 0.74, roughness: 0.36 });
              } else if (mn.includes('soyuz')) {
                // Docked Russian Soyuz / Progress thermal blankets & small blue-grey solar wings
                o.material = new THREE.MeshStandardMaterial({ color: 0x333c44, metalness: 0.52, roughness: 0.44 });
              } else if (mn.includes('lambert3') || mn.includes('lambert4')) {
                // Crisp white EATCS & PV thermal radiator panels
                o.material = new THREE.MeshStandardMaterial({ color: 0xedf2f7, metalness: 0.22, roughness: 0.34, side: THREE.DoubleSide });
              } else if (mn.includes('blinn1') || mn.includes('blinn3') || mn.includes('blinn5')) {
                // Bright aerospace silver-white pressurized modules (Destiny, Harmony, Columbus, Kibo, Zvezda)
                o.material = new THREE.MeshStandardMaterial({ color: 0xdbe4ef, metalness: 0.68, roughness: 0.26 });
              } else {
                // Russian segment dark-blue solar wing accents & docking rings
                o.material = new THREE.MeshStandardMaterial({ color: 0x2b4b7c, metalness: 0.62, roughness: 0.30 });
              }
              o.material.envMapIntensity = 1.9;
              o.material.needsUpdate = true;
            } else if (o.material) {
              o.material = o.material.clone();
              o.material.envMapIntensity = 1.85;
              if (o.material.roughness !== undefined && o.material.roughness > 0.75) o.material.roughness = 0.58;
              o.material.needsUpdate = true;
            }
          }
        });
        wrapper.add(pivot);
      });
      return wrapper;
    }

    // Procedural high-detail fallback (used for New Horizons)
    const model = id === 'newhorizons' ? buildNewHorizons() : buildVoyager();
    model.scale.set(s, s, s);
    model.traverse(obj => { if (obj.isMesh) obj.userData.bodyId = id; });
    wrapper.add(model);
    return wrapper;
  };
})(window);
