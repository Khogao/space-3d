/**
 * Refined Observatory-Grade 3D POI Renderers (Delicate Luminous Sprites & Hairline Vectors)
 * Zero bulky low-poly cones or toy spheres + Real Wikipedia/NASA/JWST Photo Loader
 */
(function (global) {
  function makeGlowTex(inner, mid, outer) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, inner);
    g.addColorStop(0.28, mid);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  const TEX_STAR = makeGlowTex('rgba(255,255,255,0.95)', 'rgba(220,232,250,0.32)', 'rgba(0,0,0,0)');
  const TEX_HAZE = makeGlowTex('rgba(255,255,255,0.45)', 'rgba(255,255,255,0.12)', 'rgba(0,0,0,0)');

  // Shared 2K NASA Photographic Texture Loader (same high-res textures/ as Solar System 3D!)
  const mwTexLoader = new THREE.TextureLoader();
  const mwTexCache = new Map();
  function getRealTex(name) {
    if (mwTexCache.has(name)) return mwTexCache.get(name);
    const t = mwTexLoader.load(`textures/${name}.jpg`);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.encoding = THREE.sRGBEncoding;
    mwTexCache.set(name, t);
    return t;
  }

  // Shared smooth sphere geometries (minimal memory footprint for 150+ POIs)
  const GEO_STAR_SM = new THREE.SphereGeometry(0.11, 28, 28);
  const GEO_STAR_LG = new THREE.SphereGeometry(0.19, 32, 32);
  const GEO_EXO_HOST = new THREE.SphereGeometry(0.085, 24, 24);
  const GEO_EXO_PLANET = new THREE.SphereGeometry(0.068, 28, 28);
  const GEO_EXO_ATMO = new THREE.SphereGeometry(0.074, 24, 24);

  // Crisp 2K Photosphere Star Shader (real textures/sun.jpg + spectral tint + SDO limb darkening)
  function makeStarPhotosphereMat(hexColor) {
    const tint = new THREE.Color(hexColor || 0xf4e8d2);
    return new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: getRealTex('sun') },
        uTint: { value: tint }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex; uniform vec3 uTint;
        varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir;
        void main() {
          vec3 raw = pow(texture2D(uTex, vUv).rgb, vec3(1.6));
          float lum = dot(raw, vec3(0.3, 0.59, 0.11));
          // Preserve crisp dark convection granules & bright plages tinted to true spectral class
          vec3 base = uTint * (0.62 + lum * 1.15);
          float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
          float limb = mix(0.42, 1.18, pow(ndotv, 0.45));
          vec3 col = base * limb + uTint * pow(1.0 - ndotv, 3.6) * 0.55;
          gl_FragColor = vec4(col, 1.0);
        }
      `
    });
  }

  // Real 2K Textured Exoplanet Shader (self-lit by host star direction + Fresnel atmosphere)
  function makeExoplanetMat(texName, tintHex, atmoHex) {
    const tint = new THREE.Color(tintHex || 0xffffff);
    const atmo = new THREE.Color(atmoHex || 0x7dd3fc);
    return new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: getRealTex(texName) },
        uTint: { value: tint },
        uAtmo: { value: atmo }
      },
      vertexShader: `
        varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir; varying vec3 vLocalN;
        void main() {
          vUv = uv;
          vLocalN = normalize(normal);
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vViewDir = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex; uniform vec3 uTint; uniform vec3 uAtmo;
        varying vec2 vUv; varying vec3 vNormal; varying vec3 vViewDir; varying vec3 vLocalN;
        void main() {
          vec3 tex = texture2D(uTex, vUv).rgb * uTint;
          // Host star sits toward -X from exoplanet
          float diff = clamp(dot(vLocalN, normalize(vec3(-0.85, 0.25, 0.45))) * 0.85 + 0.35, 0.14, 1.18);
          float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
          float rim = pow(1.0 - ndotv, 2.8) * 0.55;
          gl_FragColor = vec4(tex * diff + uAtmo * rim, 1.0);
        }
      `
    });
  }

  function isBlackHole(id, lbl) {
    return /bh|cygnus-x|v404|v616|grs-1915|ss-433|irs-13e/.test(id) || /hố đen|microquasar/i.test(lbl);
  }
  function isPulsar(id, lbl) {
    return /pulsar|geminga|sgr-1806|sgr-j1745|hulse-taylor|psr-b1257|crab-nebula/.test(id) || /sao xung|magnetar|sao từ/i.test(lbl);
  }
  function isCluster(id, lbl) {
    return /cluster|omega-centauri|tucanae|pleiades|westerlund|m13|m22|m5|m3|m15|ngc-2419|hyades|beehive|jewel-box/.test(id) || /cụm sao/i.test(lbl);
  }
  function isNebula(id, lbl) {
    return /nebula|pillars|horsehead|lagoon|trifid|omega-m17|rosette|north-america|heart|soul|california|witch|tarantula|w49a|w51|w43|w3-w4|g305|sgr-b2|sgr-c|ngc-3603|the-brick|smith-cloud|helix|ring-m57|dumbbell|cats-eye|butterfly|southern-ring|bubble|boomerang|veil|cas-a|tycho|kepler-snr|sgr-a-east/.test(id)
      || /tinh vân|vùng sinh sao|vùng h-ii|đám mây|siêu tân tinh/i.test(lbl);
  }

  function makeThinCircle(radius, color, opacity) {
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    );
  }

  function buildBlackHole(id) {
    const g = new THREE.Group();
    // Event horizon black sphere + luminous golden-orange Gargantua accretion disk
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 24), new THREE.MeshBasicMaterial({ color: 0x000000 })));
    const diskMat = new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        varying vec2 vUv;
        void main(){
          float r = length(vUv - 0.5) * 2.0;
          if(r < 0.34 || r > 1.0) discard;
          float t = (r - 0.34) / 0.66;
          float band = 0.72 + 0.28 * sin(t * 24.0);
          vec3 col = mix(vec3(1.0, 0.94, 0.78), vec3(0.88, 0.42, 0.08), pow(t, 0.7));
          float a = smoothstep(0.0, 0.12, t) * pow(1.0 - t, 1.4) * band * 0.9;
          gl_FragColor = vec4(col, a);
        }
      `
    });
    const disk = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.28, 48), diskMat);
    disk.rotation.x = Math.PI / 2 - 0.35;
    g.add(disk);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_STAR, color: 0xd4a853, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    halo.scale.set(0.55, 0.55, 1);
    g.add(halo);

    if (/grs-1915|ss-433|cygnus-x1|cygnus-x3/.test(id)) {
      const jetPts = [new THREE.Vector3(0, -0.45, 0), new THREE.Vector3(0, 0.45, 0)];
      g.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(jetPts),
        new THREE.LineBasicMaterial({ color: 0x8ab0d4, transparent: true, opacity: 0.58 })
      ));
    }
    return g;
  }

  function buildPulsar(id) {
    const g = new THREE.Group();
    // Textured blazing blue-white neutron star core
    g.add(new THREE.Mesh(GEO_EXO_HOST, makeStarPhotosphereMat(0xbfe3ff)));
    const core = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_STAR, color: 0x93c5fd, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    core.scale.set(0.42, 0.42, 1);
    g.add(core);

    const rotor = new THREE.Group();
    const beam = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -0.42, 0), new THREE.Vector3(0, 0.42, 0)]),
      new THREE.LineBasicMaterial({ color: 0x8ab0d4, transparent: true, opacity: 0.58 })
    );
    rotor.add(beam);
    rotor.rotation.z = 0.52;
    g.add(rotor);
    return g;
  }

  function buildNebula(id, colorHex) {
    const g = new THREE.Group();
    const c = new THREE.Color(colorHex || 0xc96a7e).lerp(new THREE.Color(0xcbd5e1), 0.25);
    const haze = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_HAZE, color: c, transparent: true, opacity: 0.46, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    haze.scale.set(0.92, 0.72, 1);
    g.add(haze);

    const core = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_STAR, color: 0xf4f1ea, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    core.scale.set(0.32, 0.32, 1);
    g.add(core);
    return g;
  }

  function buildCluster(id, colorHex) {
    const g = new THREE.Group();
    const n = 55;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = Math.pow(Math.random(), 1.9) * 0.42;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.add(new THREE.Points(geo, new THREE.PointsMaterial({
      size: 0.055, color: id === 'pleiades' ? 0x9bb8d8 : 0xf2dfc0, transparent: true, opacity: 0.88, blending: THREE.AdditiveBlending, depthWrite: false
    })));
    return g;
  }

  function buildExoplanetSystem(id) {
    const g = new THREE.Group();
    // 1. Real 2K photosphere host star (red dwarf vs sun-like vs blue-white A-star)
    const isRedDwarf = /proxima|trappist|kepler-186|k2-18|lhs-1140|gliese-436|gj-1214|toi-700/.test(id);
    const isHotBlue = /kelt-9|fomalhaut|beta-pictoris|hr-8799/.test(id);
    const hostCol = isRedDwarf ? 0xff7b42 : (isHotBlue ? 0xcfe4ff : 0xffe4a8);
    const starMesh = new THREE.Mesh(GEO_EXO_HOST, makeStarPhotosphereMat(hostCol));
    g.add(starMesh);

    const starHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_STAR, color: hostCol, transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    starHalo.scale.set(0.36, 0.36, 1);
    g.add(starHalo);

    // 2. Real 2K NASA Textured Exoplanet orbiting host star!
    let pTex = 'earth', pTint = 0xffffff, pAtmo = 0x60a5fa;
    if (/hd189733b|k2-18b|gliese-436b|gj-1214b|ogle-hoth/.test(id)) {
      pTex = 'neptune'; pTint = 0xa5d8ff; pAtmo = 0x38bdf8;
    } else if (/cancri-e|wasp-12b|wasp-76b|wasp-121b|kelt-9b|hat-p-7b/.test(id)) {
      pTex = 'venus'; pTint = 0xff9b54; pAtmo = 0xf97316;
    } else if (/j1407b|51-peg-b|hd-209458b|hr-8799|beta-pictoris|kepler-16b|methuselah|sweeps-11/.test(id)) {
      pTex = 'jupiter'; pTint = 0xf5d9b5; pAtmo = 0xfde68a;
    } else if (/proxima-b|kepler-186f|mars/.test(id)) {
      pTex = 'mars'; pTint = 0xe8b49a; pAtmo = 0xfb923c;
    } else if (/psr-b1257|ots-44/.test(id)) {
      pTex = 'mercury'; pTint = 0xcbd5e1; pAtmo = 0x94a3b8;
    }

    const orbR = id === 'j1407b' ? 0.28 : 0.21;
    g.add(makeThinCircle(orbR, 0x8ab0d4, 0.36));

    const planet = new THREE.Mesh(GEO_EXO_PLANET, makeExoplanetMat(pTex, pTint, pAtmo));
    planet.position.set(orbR, 0, 0);
    g.add(planet);

    // Super-Saturn J1407b iconic giant ring system (200x wider than Saturn's!)
    if (id === 'j1407b') {
      const rMat = new THREE.MeshBasicMaterial({ color: 0xd9c298, side: THREE.DoubleSide, transparent: true, opacity: 0.62 });
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.095, 0.22, 48), rMat);
      ring.rotation.x = Math.PI / 2 - 0.32;
      planet.add(ring);
    }
    return g;
  }

  function buildStar(id, colorHex) {
    const g = new THREE.Group();
    const isSuper = /betelgeuse|stephenson|uy-scuti|vy-cma|nml-cygni|woh-g64|antares|eta-carinae|pistol-star|r136a1|deneb|rigel|polaris|aldebaran|arcturus|canopus/.test(id);
    const col = colorHex || 0xf4e8d2;
    // Real 2K photosphere sphere + soft spectral corona halo
    const sphere = new THREE.Mesh(isSuper ? GEO_STAR_LG : GEO_STAR_SM, makeStarPhotosphereMat(col));
    g.add(sphere);

    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: TEX_STAR, color: col, transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false
    }));
    const s = isSuper ? 0.85 : 0.48;
    sp.scale.set(s, s, 1);
    g.add(sp);
    return g;
  }

  global.createPoiModel = function (item) {
    const id = item.id || '';
    const lbl = item.catLabel || '';
    let model;

    if (item.cat === 'exoplanet') model = buildExoplanetSystem(id);
    else if (isBlackHole(id, lbl)) model = buildBlackHole(id);
    else if (isPulsar(id, lbl)) model = buildPulsar(id);
    else if (isCluster(id, lbl)) model = buildCluster(id, item.markerColor);
    else if (isNebula(id, lbl)) model = buildNebula(id, item.markerColor);
    else model = buildStar(id, item.markerColor);

    // Invisible click target sphere
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    model.add(hit);
    model.traverse(obj => { if (obj.isMesh || obj.isSprite) obj.userData.bodyId = id; });
    return model;
  };

  // ===========================================================================
  // REAL NASA / HUBBLE / JWST / WIKIPEDIA PHOTOGRAPH LOADER (REST API w/ CORS)
  // ===========================================================================
  const WIKI_TITLES = {
    'milky-way': 'Milky_Way', 'sgr-a': 'Sagittarius_A*', 'solar-system': 'Solar_System',
    'sun': 'Sun', 'mercury': 'Mercury_(planet)', 'venus': 'Venus', 'earth': 'Earth', 'mars': 'Mars',
    'jupiter': 'Jupiter', 'saturn': 'Saturn', 'uranus': 'Uranus', 'neptune': 'Neptune',
    'pluto': 'Pluto', 'ceres': 'Ceres_(dwarf_planet)', 'eris': 'Eris_(dwarf_planet)', 'haumea': 'Haumea', 'makemake': 'Makemake',
    'vesta': '4_Vesta', 'bennu': '101955_Bennu', 'oumuamua': 'ʻOumuamua',
    'halley': "Halley's_Comet", 'halebopp': 'Comet_Hale–Bopp', 'neowise': 'C/2020_F3_(NEOWISE)', 'comet67p': '67P/Churyumov–Gerasimenko',
    'moon': 'Moon', 'phobos': 'Phobos_(moon)', 'deimos': 'Deimos_(moon)',
    'europa': 'Europa_(moon)', 'io': 'Io_(moon)', 'ganymede': 'Ganymede_(moon)', 'callisto': 'Callisto_(moon)',
    'titan': 'Titan_(moon)', 'enceladus': 'Enceladus', 'miranda': 'Miranda_(moon)', 'triton': 'Triton_(moon)',
    'jwst': 'James_Webb_Space_Telescope', 'parker': 'Parker_Solar_Probe', 'iss': 'International_Space_Station',
    'hubble': 'Hubble_Space_Telescope', 'juno': 'Juno_(spacecraft)', 'oort': 'Oort_cloud', 'astbelt': 'Asteroid_belt',
    'voyager1': 'Voyager_1', 'voyager2': 'Voyager_2', 'pioneer10': 'Pioneer_10', 'pioneer11': 'Pioneer_11', 'newhorizons': 'New_Horizons',
    'star-s2': 'S2_(star)', 'fermi-bubbles': 'Fermi_Gamma-ray_Space_Telescope', 'arches-cluster': 'Arches_Cluster',
    'pistol-star': 'Pistol_Star', 'sgr-b2': 'Sagittarius_B2', 'the-brick': 'G0.253+0.016', 'sgr-c': 'Sagittarius_C',
    'sgr-a-east': 'Sagittarius_A_East', 'sgr-j1745': 'SGR_J1745-2900', 'irs-13e': 'GCIRS_13E',
    'lmc': 'Large_Magellanic_Cloud', 'smc': 'Small_Magellanic_Cloud',
    'orion-nebula': 'Orion_Nebula', 'betelgeuse': 'Betelgeuse', 'sirius': 'Sirius', 'crab-nebula': 'Crab_Nebula',
    'cygnus-x1': 'Cygnus_X-1', 'omega-centauri': 'Omega_Centauri', 'stephenson-218': 'Stephenson_2_DFK_1',
    'proxima-b': 'Proxima_Centauri_b', 'trappist-1': 'TRAPPIST-1', 'trappist-1e': 'TRAPPIST-1e',
    'cancri-e': '55_Cancri_e', 'hd189733b': 'HD_189733_b', 'j1407b': '1SWASP_J140747.93-394542.6',
    'kepler-186f': 'Kepler-186f', 'vega': 'Vega', 'polaris': 'Polaris', 'eta-carinae': 'Eta_Carinae',
    'pillars-of-creation': 'Pillars_of_Creation', 'helix-nebula': 'Helix_Nebula', 'gaia-bh1': 'Gaia_BH1',
    'k2-18b': 'K2-18b', 'wasp-12b': 'WASP-12b', 'gliese-436b': 'Gliese_436_b', 'pleiades': 'Pleiades', 'sgr-1806': 'SGR_1806-20',
    'alpha-centauri': 'Alpha_Centauri', 'lhs-1140b': 'LHS_1140_b', 'kelt-9b': 'KELT-9b', 'kepler-452b': 'Kepler-452b',
    'methuselah': 'PSR_B1620-26_b', 'rigel': 'Rigel', 'antares': 'Antares', 'deneb': 'Deneb', 'vy-cma': 'VY_Canis_Majoris',
    'westerlund-1': 'Westerlund_1', 'carina-nebula': 'Carina_Nebula', 'horsehead': 'Horsehead_Nebula', 'cas-a': 'Cassiopeia_A',
    'tucanae-47': '47_Tucanae', 'ngc-3603': 'NGC_3603', 'w49a': 'W49A',
    'toi-700d': 'TOI-700_d', 'kepler-22b': 'Kepler-22b', 'kepler-62f': 'Kepler-62f', 'kepler-16b': 'Kepler-16b',
    'kepler-442b': 'Kepler-442b', 'gj-1214b': 'Gliese_1214_b', '51-peg-b': '51_Pegasi_b', 'hd-209458b': 'HD_209458_b',
    'hr-8799': 'HR_8799', 'beta-pictoris': 'Beta_Pictoris', 'wasp-76b': 'WASP-76b', 'wasp-121b': 'WASP-121b',
    'hat-p-7b': 'HAT-P-7b', 'ogle-hoth': 'OGLE-2005-BLG-390Lb', 'sweeps-11': 'SWEEPS-11', 'psr-b1257': 'PSR_B1257+12',
    'hd-106906b': 'HD_106906_b', 'ots-44': 'OTS_44', 'fomalhaut-disk': 'Fomalhaut',
    'barnards-star': "Barnard's_Star", 'wolf-359': 'Wolf_359', 'epsilon-eridani': 'Epsilon_Eridani', 'tau-ceti': 'Tau_Ceti',
    'thuban': 'Thuban', 'kochab': 'Kochab', 'dubhe': 'Dubhe', 'acrux': 'Acrux', 'big-dipper': 'Big_Dipper',
    'altair': 'Altair', 'arcturus': 'Arcturus', 'capella': 'Capella', 'aldebaran': 'Aldebaran', 'spica': 'Spica',
    'canopus': 'Canopus', 'achernar': 'Achernar', 'procyon': 'Procyon', 'regulus': 'Regulus', 'alnilam': 'Alnilam',
    'uy-scuti': 'UY_Scuti', 'nml-cygni': 'NML_Cygni', 'woh-g64': 'WOH_G64', 'r136a1': 'R136a1', 'wr-104': 'WR_104', 'wr-124': 'WR_124',
    'pollux': 'Pollux_(star)', 'bellatrix': 'Bellatrix', 'alnitak': 'Alnitak', 'mintaka': 'Mintaka', 'fomalhaut': 'Fomalhaut',
    'lagoon-m8': 'Lagoon_Nebula', 'trifid-m20': 'Trifid_Nebula', 'omega-m17': 'Omega_Nebula', 'rosette': 'Rosette_Nebula',
    'ring-m57': 'Ring_Nebula', 'dumbbell-m27': 'Dumbbell_Nebula', 'cats-eye': "Cat's_Eye_Nebula", 'veil-nebula': 'Veil_Nebula',
    'north-america': 'North_America_Nebula', 'heart-nebula': 'Heart_Nebula', 'soul-nebula': 'Westerhout_5',
    'bubble-nebula': 'NGC_7635', 'california-neb': 'California_Nebula', 'witch-head': 'IC_2118', 'butterfly-neb': 'NGC_6302',
    'boomerang': 'Boomerang_Nebula', 'southern-ring': 'NGC_3132', 'tarantula': 'Tarantula_Nebula',
    'tycho-snr': 'SN_1572', 'kepler-snr': 'SN_1604', 'w51': 'W51_(nebula)', 'w43': 'W43', 'w3-w4-w5': 'Westerhout_4', 'g305': 'G305_star-forming_complex',
    'vela-pulsar': 'Vela_Pulsar', 'geminga': 'Geminga', 'v616-mon': 'A0620-00', 'v404-cygni': 'V404_Cygni',
    'grs-1915': 'GRS_1915+105', 'ss-433': 'SS_433', 'gaia-bh2': 'Gaia_BH2', 'gaia-bh3': 'Gaia_BH3',
    'mouse-pulsar': 'G359.23-0.82', 'fastest-pulsar': 'PSR_J1748-2446ad', 'cygnus-x3': 'Cygnus_X-3', 'hulse-taylor': 'Hulse–Taylor_binary',
    'm13-hercules': 'Messier_13', 'm22-sgr': 'Messier_22', 'm5': 'Messier_5', 'm3': 'Messier_3', 'm15': 'Messier_15',
    'ngc-2419': 'NGC_2419', 'double-cluster': 'Double_Cluster', 'hyades': 'Hyades_(star_cluster)', 'beehive-m44': 'Beehive_Cluster',
    'jewel-box': 'NGC_4755', 'westerlund-2': 'Westerlund_2', 'sgr-dwarf': 'Sagittarius_Dwarf_Spheroidal_Galaxy',
    'canis-major-od': 'Canis_Major_Overdensity', 'monoceros-ring': 'Monoceros_Ring', 'smith-cloud': "Smith's_Cloud"
  };

  const photoCache = new Map();
  const deepCache = new Map();

  function splitWikiParas(text) {
    if (!text) return [];
    return text.split(/\n+/).map(s => s.trim()).filter(s => s.length > 35).slice(0, 5);
  }

  global.fetchWikiPhoto = async function (id, fallbackTitle) {
    if (photoCache.has(id)) return photoCache.get(id);
    const slug = WIKI_TITLES[id] || (fallbackTitle || id).replace(/\s*\(.*?\)\s*/g, '').trim().replace(/\s+/g, '_');
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const out = {
        img: (data.thumbnail && data.thumbnail.source) || (data.originalimage && data.originalimage.source) || null,
        fullImg: (data.originalimage && data.originalimage.source) || (data.thumbnail && data.thumbnail.source) || null,
        wikiUrl: (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) || `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`,
        caption: data.description || '',
        extract: data.extract || ''
      };
      photoCache.set(id, out);
      return out;
    } catch (_) {
      const fallback = { img: null, fullImg: null, wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`, caption: '', extract: '' };
      photoCache.set(id, fallback);
      return fallback;
    }
  };

  // Multi-paragraph bilingual (VI / EN) Wikipedia encyclopedia fetcher via MediaWiki Action API (CORS origin=*)
  global.fetchWikiDeep = async function (id, fallbackTitle, lang) {
    const useLang = lang === 'en' ? 'en' : 'vi';
    const key = id + ':' + useLang;
    if (deepCache.has(key)) return deepCache.get(key);
    const slug = WIKI_TITLES[id] || (fallbackTitle || id).replace(/\s*\(.*?\)\s*/g, '').trim().replace(/\s+/g, '_');
    try {
      const enUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(slug)}&redirects=1&prop=extracts|langlinks|info&inprop=url&exintro=1&explaintext=1&lllang=vi&format=json&origin=*`;
      const enRes = await fetch(enUrl);
      const enData = await enRes.json();
      const pages = enData && enData.query && enData.query.pages ? Object.values(enData.query.pages) : [];
      const p = pages[0] || {};
      const enParas = splitWikiParas(p.extract || '');
      const enFullUrl = p.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`;

      if (useLang === 'vi' && p.langlinks && p.langlinks.length > 0) {
        const viTitle = p.langlinks[0]['*'];
        const viApi = `https://vi.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(viTitle)}&redirects=1&prop=extracts|info&inprop=url&exintro=1&explaintext=1&format=json&origin=*`;
        const viRes = await fetch(viApi);
        const viData = await viRes.json();
        const viPages = viData && viData.query && viData.query.pages ? Object.values(viData.query.pages) : [];
        const vp = viPages[0] || {};
        const viParas = splitWikiParas(vp.extract || '');
        if (viParas.length > 0) {
          const out = { paragraphs: viParas, wikiUrl: vp.fullurl || `https://vi.wikipedia.org/wiki/${encodeURIComponent(viTitle)}`, langUsed: 'vi', title: viTitle };
          deepCache.set(key, out);
          return out;
        }
      }
      const out = { paragraphs: enParas, wikiUrl: enFullUrl, langUsed: 'en', title: p.title || slug };
      deepCache.set(key, out);
      return out;
    } catch (_) {
      const fallback = { paragraphs: [], wikiUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(slug)}`, langUsed: 'en', title: slug };
      deepCache.set(key, fallback);
      return fallback;
    }
  };
})(window);
