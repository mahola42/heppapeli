// Core gameplay, movement, riding, interactions, UI, and main game loop
(function () {
  const K = window.Kotipolku;
  const { state, keys, girl, horse, sound, art, clamp, dist, spawnParticles } = K;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');

  // UI Elements
  const hudTopEl = document.getElementById('hud-top');
  const controlsBarEl = document.getElementById('controls-bar');
  const roomTitleEl = document.getElementById('room-title');
  const objectiveTextEl = document.getElementById('objective-text');

  const invHerbsEl = document.getElementById('inv-herbs');
  const invStickEl = document.getElementById('inv-stick');
  const invRibbonEl = document.getElementById('inv-ribbon');
  const invAppleEl = document.getElementById('inv-apple');

  const rideBtn = document.getElementById('ride-btn');
  const rideIcon = document.getElementById('ride-icon');
  const rideLabel = document.getElementById('ride-label');

  const muteBtn = document.getElementById('mute-btn');
  const muteIcon = document.getElementById('mute-icon');
  const muteLabel = document.getElementById('mute-label');

  const menuBtn = document.getElementById('menu-btn');
  const menuOverlay = document.getElementById('menu-overlay');
  const btnMenuResume = document.getElementById('btn-menu-resume');
  const btnMenuRestart = document.getElementById('btn-menu-restart');
  const btnMenuTitle = document.getElementById('btn-menu-title');

  const dialogueBox = document.getElementById('dialogue-box');
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const dialogueClose = document.getElementById('dialogue-close');

  const victoryOverlay = document.getElementById('victory-overlay');
  const btnPlayAgain = document.getElementById('btn-play-again');
  const btnKeepExploring = document.getElementById('btn-keep-exploring');

  // --- HUD & Dialogue Helpers ---
  function getCharScale() {
    return state.room === 3 ? K.stable.charScale : 1;
  }

  function updateRideUI() {
    if (state.isRiding) {
      rideBtn.classList.add('active');
      rideIcon.textContent = '⬇️';
      rideLabel.textContent = 'Laskeudu (R)';
    } else {
      rideBtn.classList.remove('active');
      rideIcon.textContent = '🐎';
      rideLabel.textContent = 'Ratsasta (R)';
    }
  }

  function updateHUD() {
    invHerbsEl.classList.toggle('show', state.hasHerbs && !state.fawnHealed);
    invStickEl.classList.toggle('show', state.hasStick && !state.fawnHealed);
    invRibbonEl.classList.toggle('show', state.hasRibbon && !state.fawnHealed);
    invAppleEl.classList.toggle('show', state.hasApple && !state.fedHorse);

    if (state.room === 0) {
      roomTitleEl.textContent = 'Usvainen suo';
      if (!state.fawnHealed) {
        const count = (state.hasHerbs ? 1 : 0) + (state.hasStick ? 1 : 0) + (state.hasRibbon ? 1 : 0);
        if (count < 3) {
          objectiveTextEl.textContent = `Auta peuranvasaa: kerää yrtit, keppi ja nauha (${count}/3).`;
        } else {
          objectiveTextEl.textContent = 'Vie parannustarvikkeet peuranvasalle ja sido sen jalka.';
        }
      } else if (!state.swampPathOpen) {
        objectiveTextEl.textContent = 'Seuraa emopeuraa — se näyttää turvallisen reitin suon yli.';
      } else {
        objectiveTextEl.textContent = 'Kulje mättäitä pitkin itään Kuiskaavaan korpeen.';
      }
    } else if (state.room === 1) {
      roomTitleEl.textContent = 'Kuiskaava korpi';
      if (!state.gateOpen) {
        objectiveTextEl.textContent = `Avaa portti aktivoimalla tietokivet oikeassa järjestyksessä (${state.waystoneProgress}/3).`;
      } else {
        objectiveTextEl.textContent = 'Portti on auki! Jatka polkua itään kohti Kotitilaa.';
      }
    } else if (state.room === 2) {
      roomTitleEl.textContent = 'Kotitila';
      objectiveTextEl.textContent = 'Olet melkein perillä! Mene punamultatalon kuistille tai käy katsomassa tallia.';
    } else if (state.room === 3) {
      roomTitleEl.textContent = 'Kotitalli';
      objectiveTextEl.textContent = 'Vanha 1700-luvun hirsitalli ja kolme pilttuuta. Voit palata pihalle etuovesta.';
    }
    updateRideUI();
  }

  function showDialogue(speaker, text, anchor = null) {
    dialogueSpeaker.textContent = speaker;
    dialogueText.textContent = text;
    dialogueBox.classList.add('open');
    state.dialogueOpen = true;
    state.dialogueAnchor = anchor;
  }

  function closeDialogue() {
    dialogueBox.classList.remove('open');
    state.dialogueOpen = false;
    state.dialogueAnchor = null;
  }

  function openMenu() {
    if (!state.started || victoryOverlay.classList.contains('open')) return;
    closeDialogue();
    girl.target = null;
    state.pendingInteractId = null;
    state.pendingMount = false;
    state.menuOpen = true;
    menuOverlay.classList.add('open');
  }

  function closeMenu() {
    state.menuOpen = false;
    menuOverlay.classList.remove('open');
  }

  function startGameFromTitle() {
    if (state.started) return;
    sound.unlock();
    sound.playPop(true);
    state.started = true;
    hudTopEl.classList.remove('hidden');
    controlsBarEl.classList.remove('hidden');
    updateHUD();
    showDialogue(
      'Usvainen suo',
      'Ilta hämärtyy, ja kotimatka kulkee suon yli. Kuuluuko polun varrelta vaimeaa vikinää? Käydään katsomassa, Apila!'
    );
  }

  function startGameInFarm() {
    if (state.started) return;
    sound.unlock();
    sound.playPop(true);
    state.started = true;
    state.room = 2;
    state.fawnHealed = true;
    state.swampPathOpen = true;
    state.gateOpen = true;
    girl.x = 660;
    girl.y = 420;
    girl.facing = 1;
    girl.target = null;
    girl.breadcrumbs = [];
    horse.x = 585;
    horse.y = 426;
    horse.facing = 1;
    horse.moving = false;
    K.snapCameraToGirl();
    hudTopEl.classList.remove('hidden');
    controlsBarEl.classList.remove('hidden');
    updateHUD();
  }

  function resetGame(showIntro = true) {
    victoryOverlay.classList.remove('open');
    closeMenu();
    closeDialogue();
    state.room = 0;
    state.hasHerbs = false;
    state.hasStick = false;
    state.hasRibbon = false;
    state.fawnHealed = false;
    state.swampPathOpen = false;
    state.hasApple = false;
    state.fedHorse = false;
    state.waystoneProgress = 0;
    state.gateOpen = false;
    state.metFox = false;
    state.isRiding = false;
    state.pendingMount = false;
    state.pendingInteractId = null;
    state.victoryShown = false;
    state.particles = [];
    state.smoke = [];
    state.transition.active = false;
    state.transition.alpha = 0;

    K.swampItems.herbs.collected = false;
    K.swampItems.stick.collected = false;
    K.swampItems.ribbon.collected = false;
    K.fawn.healed = false;
    K.motherDeer.visible = false;
    K.motherDeer.phase = 'hidden';
    K.motherDeer.x = 680;
    K.motherDeer.y = 120;
    K.motherDeer.wpIndex = 0;
    K.motherDeer.timer = 0;

    K.appleTree.hasApple = true;
    K.waystones.forEach((w) => { w.lit = false; });

    girl.x = 200;
    girl.y = 475;
    girl.facing = 1;
    girl.target = null;
    girl.breadcrumbs = [];

    horse.x = 130;
    horse.y = 482;
    horse.facing = 1;
    horse.moving = false;
    horse.facingCooldown = 0;

    K.snapCameraToGirl();
    updateHUD();

    if (showIntro && state.started) {
      showDialogue(
        'Usvainen suo',
        'Ilta hämärtyy, ja kotimatka kulkee suon yli. Kuuluuko polun varrelta vaimeaa vikinää? Käydään katsomassa, Apila!'
      );
    }
  }

  function returnToTitle() {
    closeMenu();
    resetGame(false);
    state.started = false;
    hudTopEl.classList.add('hidden');
    controlsBarEl.classList.add('hidden');
  }

  function triggerVictory() {
    if (state.victoryShown) return;
    state.victoryShown = true;
    closeDialogue();
    girl.target = null;
    sound.playVictory();
    victoryOverlay.classList.add('open');
  }

  // --- Riding Toggle ---
  function toggleRide() {
    if (!state.started || victoryOverlay.classList.contains('open') || state.menuOpen || state.transition.active) return;
    const s = getCharScale();
    if (state.isRiding) {
      state.isRiding = false;
      state.pendingMount = false;
      horse.x = girl.x;
      horse.y = girl.y;
      horse.facing = girl.facing;
      if (state.room === 3) {
        const b = K.stable.bounds;
        const belowY = clamp(horse.y + 34 * s, b.top, b.bottom);
        const aboveY = clamp(horse.y - 34 * s, b.top, b.bottom);
        girl.x = clamp(horse.x, b.left, b.right);
        girl.y = !isBlocked(girl.x, belowY) ? belowY : aboveY;
      } else {
        girl.x = clamp(horse.x, 70, K.WORLD_W - 70);
        girl.y = clamp(horse.y + 34, 150, K.WORLD_H - 70);
      }
      girl.breadcrumbs = [];
      sound.playPop(false);
      updateRideUI();
    } else {
      const d = dist(girl.x, girl.y, horse.x, horse.y);
      if (d <= 85 * s) {
        state.isRiding = true;
        state.pendingMount = false;
        girl.x = horse.x;
        girl.y = horse.y;
        girl.target = null;
        girl.breadcrumbs = [];
        sound.playHorseHappy();
        spawnParticles(horse.x, horse.y - 36 * s, '#f29cb0', 5, 'heart');
        updateRideUI();
      } else {
        state.pendingMount = true;
        girl.target = { x: horse.x, y: horse.y };
        sound.playPop(true);
      }
    }
  }

  function startTransition(nextRoom, spawnX, spawnY) {
    if (state.transition.active) return;
    closeDialogue();
    girl.target = null;
    state.pendingInteractId = null;
    state.pendingMount = false;
    state.transition = { active: true, alpha: 0, phase: 'out', nextRoom, spawnX, spawnY };
  }

  // --- Interactions ---
  function getInteractables() {
    const list = [];
    if (state.room === 0) {
      if (!K.swampItems.herbs.collected) {
        list.push({ id: 'herbs', x: K.swampItems.herbs.x, y: K.swampItems.herbs.y, r: 64, label: 'Kerää yrtit' });
      }
      if (!K.swampItems.stick.collected) {
        list.push({ id: 'stick', x: K.swampItems.stick.x, y: K.swampItems.stick.y, r: 64, label: 'Poimi keppi' });
      }
      if (!K.swampItems.ribbon.collected) {
        list.push({ id: 'ribbon', x: K.swampItems.ribbon.x, y: K.swampItems.ribbon.y, r: 64, label: 'Ota nauha' });
      }
      list.push({ id: 'fawn', x: K.fawn.x, y: K.fawn.y, r: 78, label: state.fawnHealed ? 'Peuranvasa' : 'Auta vasaa' });
      if (K.motherDeer.visible) {
        list.push({ id: 'motherDeer', x: K.motherDeer.x, y: K.motherDeer.y, r: 82, label: 'Emopeura' });
      }
    } else if (state.room === 1) {
      list.push({ id: 'signpost', x: K.signpost.x, y: K.signpost.y, r: 72, label: 'Lue kyltti' });
      if (K.appleTree.hasApple) {
        list.push({ id: 'appleTree', x: K.appleTree.x, y: K.appleTree.y + 35, r: 78, label: 'Poimi omena' });
      }
      K.waystones.forEach((w) => {
        list.push({ id: w.id, x: w.x, y: w.y, r: 74, label: w.label });
      });
      list.push({ id: 'fox', x: K.fox.x, y: K.fox.y, r: 80, label: 'Metsäkettu' });
      if (!state.gateOpen) {
        list.push({ id: 'gate', x: K.woodsGate.x, y: K.woodsGate.y, r: 82, label: 'Lukittu portti' });
      }
    } else if (state.room === 2) {
      list.push({ id: 'farmhouse', x: K.farmhouse.x, y: K.farmhouse.y + 92, r: 105, label: 'Kotitalo' });
      list.push({ id: 'barn', x: K.barn.x, y: K.barn.y + 82, r: 96, label: 'Mene talliin' });
    } else if (state.room === 3) {
      list.push({ id: 'stableExit', x: K.stable.exitDoor.x, y: K.stable.exitDoor.y - 12, r: 105, label: 'Ulos pihalle' });
      list.push({ id: 'mauku', x: K.stableCat.x, y: K.stableCat.y, r: 95, label: 'Silitä Maukua' });
    }

    list.push({
      id: 'horse',
      x: state.isRiding ? girl.x : horse.x,
      y: state.isRiding ? girl.y : horse.y,
      r: Math.round(76 * getCharScale()),
      label: state.hasApple && !state.fedHorse ? 'Anna omena Apilalle' : 'Silitä Apilaa',
      priority: state.isRiding ? 1 : 0
    });
    return list;
  }

  function getNearestInteractable() {
    const list = getInteractables();
    let best = null;
    let bestScore = Infinity;
    for (const item of list) {
      const d = dist(girl.x, girl.y, item.x, item.y);
      if (d <= item.r) {
        const score = d + (item.priority ? 120 : 0);
        if (score < bestScore) {
          bestScore = score;
          best = item;
        }
      }
    }
    return best;
  }

  function handleInteract(id) {
    if (id === 'horse') {
      const s = getCharScale();
      if (state.hasApple && !state.fedHorse) {
        state.fedHorse = true;
        horse.hopTimer = 0.5;
        sound.playHorseHappy();
        spawnParticles(horse.x, horse.y - 42 * s, '#f47b8c', 10, 'heart');
        updateHUD();
        showDialogue('Apila', 'Rousk, rousk! Apila nauttii makeasta punaisesta omenasta ja puskee sinua lempeästi olkapäähän.');
      } else {
        horse.hopTimer = 0.35;
        sound.playHorseHappy();
        spawnParticles(horse.x, horse.y - 42 * s, '#f497a9', 6, 'heart');
        showDialogue(
          'Apila',
          state.isRiding
            ? 'Taputat Apilan lämmintä kaulaa satulasta käsin. Se hörähtää luottavaisesti ja korvat kääntyvät kohti kotipolkua.'
            : 'Silität Apilan pehmeää turpaa. Se hörähtää hiljaa ja nyökkää — yhdessä löydämme kyllä kotiin.'
        );
      }
      return;
    }

    if (id === 'herbs') {
      K.swampItems.herbs.collected = true;
      state.hasHerbs = true;
      sound.playPickup();
      spawnParticles(K.swampItems.herbs.x, K.swampItems.herbs.y, '#9be08a', 12);
      updateHUD();
      showDialogue('Parantavat yrtit', 'Keräsit tuoksuvia suoyrttejä. Ne rauhoittavat kipua ja auttavat vasan jalkaa paranemaan.');
      return;
    }
    if (id === 'stick') {
      K.swampItems.stick.collected = true;
      state.hasStick = true;
      sound.playPickup();
      spawnParticles(K.swampItems.stick.x, K.swampItems.stick.y, '#d9b37c', 12);
      updateHUD();
      showDialogue('Tukeva keppi', 'Löysit suoran ja sileän koivukepin. Siitä saa hyvän lastan loukkaantuneelle jalalle.');
      return;
    }
    if (id === 'ribbon') {
      K.swampItems.ribbon.collected = true;
      state.hasRibbon = true;
      sound.playPickup();
      spawnParticles(K.swampItems.ribbon.x, K.swampItems.ribbon.y, '#f2e4c4', 12);
      updateHUD();
      showDialogue('Pellavanauha', 'Kannolta löytyi puhdas pellavanauha. Tällä saat lastan ja yrtit sidottua tukevasti kiinni.');
      return;
    }
    if (id === 'fawn') {
      if (!state.fawnHealed) {
        if (state.hasHerbs && state.hasStick && state.hasRibbon) {
          state.fawnHealed = true;
          K.fawn.healed = true;
          sound.playHeal();
          spawnParticles(K.fawn.x, K.fawn.y - 16, '#ffe28a', 18);
          spawnParticles(K.fawn.x, K.fawn.y - 24, '#f497a9', 7, 'heart');
          K.motherDeer.visible = true;
          K.motherDeer.phase = 'entering';
          K.motherDeer.x = 690;
          K.motherDeer.y = 120;
          K.motherDeer.wpIndex = 0;
          updateHUD();
          showDialogue(
            'Peuranvasa',
            'Asetat yrtit hellästi vasan jalalle ja sidot kepin pellavanauhalla lastaksi. Vasa nousee varovasti pystyyn! Samassa pohjoisen kuusikosta astuu esiin huolestunut emopeura.'
          );
        } else {
          const missing = [];
          if (!state.hasHerbs) missing.push('parantavia yrttejä');
          if (!state.hasStick) missing.push('tukevan kepin');
          if (!state.hasRibbon) missing.push('pellavanauhan');
          showDialogue(
            'Peuranvasa',
            `Pieni peuranvasa makaa sammaleella — sen etujalka on taittunut. Tarvitset vielä ${missing.join(', ')} auttaaksesi sitä.`
          );
        }
      } else {
        showDialogue('Peuranvasa', 'Vasan jalka on tukevasti sidottu ja se katsoo sinua kiitollisin silmin.');
      }
      return;
    }
    if (id === 'motherDeer') {
      showDialogue(
        'Emopeura',
        state.swampPathOpen
          ? 'Emopeura nyökkää lempeästi kohti itää. Sen näyttämät sammalmättäät kantavat teidät turvallisesti suon yli Kuiskaavaan korpeen.'
          : 'Emopeura nuolee vasansa otsaa kiitollisena ja lähtee johdattamaan teitä suon yli...'
      );
      return;
    }

    if (id === 'signpost') {
      showDialogue(
        'Vanha opaskyltti',
        'Kylttiin on kaiverrettu kulunut riimu: "Kun korven portti on suljettu, herätä tietokivet järjestyksessä: ensin LEHTI, sitten SIENI, ja viimeiseksi AURINKO."'
      );
      return;
    }
    if (id === 'appleTree') {
      K.appleTree.hasApple = false;
      state.hasApple = true;
      sound.playPickup();
      spawnParticles(K.appleTree.x, K.appleTree.y + 10, '#e35d5b', 12);
      updateHUD();
      showDialogue('Villiomenapuu', 'Poimit oksalta kypsän punaisen omenan! Apila varmasti ihastuisi siihen.');
      return;
    }
    if (id === 'fox') {
      state.metFox = true;
      K.fox.hopTimer = 0.4;
      sound.playFoxYip();
      spawnParticles(K.fox.x, K.fox.y - 18, '#f0a660', 8);
      showDialogue(
        'Metsäkettu',
        'Viu! Punaturkkinen kettu kallistaa päätään uteliaasti. "Olen nähnyt kivet hehkuvan sillan molemmin puolin — aloita etelän lehdestä!"'
      );
      return;
    }
    if (id === 'gate') {
      showDialogue('Korven portti', 'Tukeva puuportti on lukossa vanhalla riimulukolla. Ehkä opaskyltti kertoo, kuinka se avataan.');
      return;
    }
    if (id.startsWith('ws-')) {
      if (state.gateOpen) {
        showDialogue('Tietokivi', 'Kivi hehkuu rauhallista kultaista valoa. Portti Kotitilalle on jo auki.');
        return;
      }
      const order = ['ws-leaf', 'ws-mushroom', 'ws-sun'];
      const stone = K.waystones.find((w) => w.id === id);
      if (order[state.waystoneProgress] === id) {
        stone.lit = true;
        state.waystoneProgress++;
        sound.playChime(state.waystoneProgress - 1);
        spawnParticles(stone.x, stone.y - 24, '#ffd978', 16);
        if (state.waystoneProgress === 3) {
          state.gateOpen = true;
          sound.playUnlock();
          spawnParticles(K.woodsGate.x, K.woodsGate.y, '#ffd978', 24);
          updateHUD();
          showDialogue('Tietokivet', 'Kaikki kolme tietokiveä soivat yhteen! Kuiskaavan korven portti napsahtaa auki itälaidalla.');
        } else {
          updateHUD();
          showDialogue(stone.label, `${stone.label} syttyy lämpimään hehkuun! (${state.waystoneProgress}/3)`);
        }
      } else if (stone.lit) {
        showDialogue(stone.label, `${stone.label} hehkuu jo kirkkaana.`);
      } else {
        K.waystones.forEach((w) => { w.lit = false; });
        state.waystoneProgress = 0;
        sound.playWrong();
        updateHUD();
        showDialogue(stone.label, 'Kivi värähtää ja valo sammuu. Järjestys ei tainnut olla oikea — tarkista opaskyltti!');
      }
      return;
    }

    if (id === 'farmhouse') {
      triggerVictory();
      return;
    }
    if (id === 'barn') {
      sound.playPop(true);
      startTransition(3, K.stable.spawnX, K.stable.spawnY);
      return;
    }
    if (id === 'stableExit') {
      sound.playPop(false);
      startTransition(2, K.barn.x, K.barn.y + 94);
      return;
    }
    if (id === 'mauku') {
      const cat = K.stableCat;
      const wasStalking = cat.mode === 'stalk' || cat.mode === 'pounce';
      cat.petTimer = 1.6;
      cat.petCount++;
      sound.playCatMeow();
      spawnParticles(cat.x, cat.y - 42, '#f497a9', 7, 'heart');
      if (wasStalking) {
        showDialogue(
          'Mauku',
          'Miu! Mauku kehrää tyytyväisenä silitellessäsi sitä, mutta pitää silti silmäkulmallaan tarkasti vahtia tallihiirestä.'
        );
      } else {
        const lines = [
          'Miuu! Mauku puskee kättäsi ja kehrää kovaan ääneen. Tallikissa tuntuu pitävän seurasta.',
          'Krrr... Mauku kiehnää saappaasi ympärillä ja heiluttaa raidallista häntäänsä tyytyväisenä.',
          'Mauku siristää vihreitä silmiään onnellisena. Yksikään hiiri ei uskalla kauralaarille sen vahtiessa!'
        ];
        showDialogue('Mauku', lines[(cat.petCount - 1) % lines.length]);
      }
    }
  }

  // --- Collision & Bounds ---
  function isBlocked(x, y) {
    if (state.room === 3) {
      const b = K.stable.bounds;
      const door = K.stable.exitDoor;
      const inDoorway = Math.abs(x - door.x) < door.halfW - 14;
      if (y < b.top) return true;
      if (y > b.bottom && (!inDoorway || y > 676)) return true;
      if (x < b.left || x > b.right) return true;
      if (y < 408) {
        if (x < 246 || x > 1034) return true;
        if (Math.abs(x - 500) < 26 || Math.abs(x - 780) < 26) return true;
      }
      if (x > 1005 && y > 558) return true;
      return false;
    }

    if (y < 140 || y > K.WORLD_H - 65) return true;
    if (x < 45 || x > K.WORLD_W - 45) return true;

    if (state.room === 0) {
      if (x > 985) {
        if (!state.swampPathOpen) return true;
        const onHummock = K.swampHummocks.some((h) => {
          const dx = (x - h.x) / (h.rx + 20);
          const dy = (y - h.y) / (h.ry + 22);
          return dx * dx + dy * dy <= 1.25;
        });
        if (!onHummock) return true;
      }
      for (const r of K.swampRocks) {
        if (dist(x, y, r.x, r.y) < r.r + 14) return true;
      }
    } else if (state.room === 1) {
      const streamX = 820 + Math.sin(y / 110) * 38;
      const onBridge = Math.abs(y - K.woodsBridge.y) < K.woodsBridge.h * 0.48;
      if (!onBridge && Math.abs(x - streamX) < 42) return true;

      if (x > 1465 && x < 1515) {
        const inGateOpening = state.gateOpen && Math.abs(y - K.woodsGate.y) < 52;
        if (!inGateOpening) return true;
      }
      for (const r of K.woodsRocks) {
        if (dist(x, y, r.x, r.y) < r.r + 14) return true;
      }
    } else if (state.room === 2) {
      if (x > K.farmhouse.x - 135 && x < K.farmhouse.x + 135 && y > K.farmhouse.y - 55 && y < K.farmhouse.y + 62) return true;
      if (x > K.barn.x - 105 && x < K.barn.x + 105 && y > K.barn.y - 45 && y < K.barn.y + 52) return true;
      for (const r of K.farmRocks) {
        if (dist(x, y, r.x, r.y) < r.r + 14) return true;
      }
    }
    return false;
  }

  // --- Update ---
  function update(dt) {
    state.time += dt;

    for (const m of K.mistClouds) {
      m.x += m.speed * dt;
      if (m.x - m.r > K.WORLD_W) m.x = -m.r;
    }
    for (const p of state.motes) {
      p.x += (p.vx + Math.sin(state.time + p.phase) * 6) * dt;
      p.y += p.vy * dt;
      if (p.y < 0) { p.y = K.WORLD_H; p.x = Math.random() * K.WORLD_W; }
      if (p.x < 0) p.x = K.WORLD_W;
      if (p.x > K.WORLD_W) p.x = 0;
    }

    if (!state.started) return;

    if (state.transition.active) {
      const speed = 2.4;
      if (state.transition.phase === 'out') {
        state.transition.alpha += dt * speed;
        if (state.transition.alpha >= 1) {
          state.transition.alpha = 1;
          state.room = state.transition.nextRoom;
          girl.x = state.transition.spawnX;
          girl.y = state.transition.spawnY;
          girl.target = null;
          girl.breadcrumbs = [];
          if (state.isRiding) {
            horse.x = girl.x;
            horse.y = girl.y;
          } else if (state.room === 3) {
            const b = K.stable.bounds;
            horse.x = clamp(girl.x - (girl.facing * 96), b.left + 28, b.right - 28);
            horse.y = clamp(girl.y + 6, b.top, b.bottom);
            horse.facing = girl.facing;
          } else {
            horse.x = clamp(girl.x - (girl.facing * 58), 65, K.WORLD_W - 65);
            horse.y = girl.y + 6;
            horse.facing = girl.facing;
          }
          K.snapCameraToGirl();
          updateHUD();
          state.transition.phase = 'in';
        }
      } else {
        state.transition.alpha -= dt * speed;
        if (state.transition.alpha <= 0) {
          state.transition.alpha = 0;
          state.transition.active = false;
        }
      }
      return;
    }

    let moveX = 0;
    let moveY = 0;

    if (!victoryOverlay.classList.contains('open') && !state.menuOpen) {
      if (keys['w'] || keys['arrowup']) moveY -= 1;
      if (keys['s'] || keys['arrowdown']) moveY += 1;
      if (keys['a'] || keys['arrowleft']) moveX -= 1;
      if (keys['d'] || keys['arrowright']) moveX += 1;

      if (moveX !== 0 || moveY !== 0) {
        girl.target = null;
        state.pendingInteractId = null;
        state.pendingMount = false;
        const len = Math.hypot(moveX, moveY);
        moveX /= len;
        moveY /= len;
      } else if (girl.target) {
        const dx = girl.target.x - girl.x;
        const dy = girl.target.y - girl.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          moveX = dx / d;
          moveY = dy / d;
        } else {
          girl.target = null;
        }
      }
    }

    const nextX = girl.x + moveX * girl.speed * dt;
    const nextY = girl.y + moveY * girl.speed * dt;

    let moved = false;
    if (!isBlocked(nextX, girl.y)) {
      girl.x = nextX;
      moved = Math.abs(moveX) > 0.05;
    } else if (state.room === 0 && nextX > 985 && !state.swampPathOpen && !state.dialogueOpen) {
      girl.target = null;
      showDialogue('Upottava suo', 'Suo on liian petollinen ylitettäväksi ilman opasta! Ehkä metsän eläimet tuntevat turvallisen reitin.');
    }

    if (!isBlocked(girl.x, nextY)) {
      girl.y = nextY;
      if (Math.abs(moveY) > 0.05) moved = true;
    }

    if (moved) {
      girl.walkTime += dt * (state.isRiding ? 9 : 10);
      if (Math.abs(moveX) > 0.15) girl.facing = moveX > 0 ? 1 : -1;
      girl.stepTimer -= dt;
      if (girl.stepTimer <= 0) {
        sound.playStep(state.isRiding);
        girl.stepTimer = state.isRiding ? 0.28 : 0.34;
      }
      if (!state.isRiding) {
        const last = girl.breadcrumbs[girl.breadcrumbs.length - 1];
        if (!last || dist(last.x, last.y, girl.x, girl.y) > 16) {
          girl.breadcrumbs.push({ x: girl.x, y: girl.y });
          if (girl.breadcrumbs.length > 40) girl.breadcrumbs.shift();
        }
      }
    }

    const charScale = getCharScale();

    if (state.pendingMount && !state.isRiding && dist(girl.x, girl.y, horse.x, horse.y) <= 82 * charScale) {
      toggleRide();
    }

    if (state.pendingInteractId) {
      const item = getInteractables().find((i) => i.id === state.pendingInteractId);
      if (!item) {
        state.pendingInteractId = null;
      } else if (dist(girl.x, girl.y, item.x, item.y) <= item.r + 8) {
        const idToRun = state.pendingInteractId;
        state.pendingInteractId = null;
        girl.target = null;
        handleInteract(idToRun);
      }
    }

    horse.tailPhase += dt * 3.5;
    if (horse.hopTimer > 0) horse.hopTimer = Math.max(0, horse.hopTimer - dt);
    if (horse.facingCooldown > 0) horse.facingCooldown = Math.max(0, horse.facingCooldown - dt);

    if (state.isRiding) {
      horse.x = girl.x;
      horse.y = girl.y;
      horse.facing = girl.facing;
      horse.moving = moved;
      if (moved) horse.walkTime += dt * 9;
    } else {
      const dGirl = dist(horse.x, horse.y, girl.x, girl.y);
      const followStart = 66 * charScale;
      const followStop = 52 * charScale;
      if (!horse.moving && dGirl > followStart) horse.moving = true;
      if (horse.moving && dGirl < followStop) horse.moving = false;

      if (horse.moving) {
        while (girl.breadcrumbs.length > 1 && dist(horse.x, horse.y, girl.breadcrumbs[0].x, girl.breadcrumbs[0].y) < 22) {
          girl.breadcrumbs.shift();
        }
        const tgt = girl.breadcrumbs.length > 0 ? girl.breadcrumbs[0] : { x: girl.x, y: girl.y };
        const dx = tgt.x - horse.x;
        const dy = tgt.y - horse.y;
        const d = Math.hypot(dx, dy);
        if (d > 2) {
          const hSpeed = Math.min(185, 130 + (dGirl - followStop) * 1.1);
          horse.vx = (dx / d) * hSpeed;
          horse.vy = (dy / d) * hSpeed;
          horse.x += horse.vx * dt;
          horse.y += horse.vy * dt;
          horse.walkTime += dt * 8.5;

          if (Math.abs(horse.vx) > 25 && Math.abs(dx) > 14 && horse.facingCooldown <= 0) {
            const newFacing = horse.vx > 0 ? 1 : -1;
            if (newFacing !== horse.facing) {
              horse.facing = newFacing;
              horse.facingCooldown = 0.2;
            }
          }
        }
      } else {
        horse.vx = 0;
        horse.vy = 0;
      }
    }

    if (state.room === 0) {
      if (K.motherDeer.visible) {
        if (K.motherDeer.phase === 'entering' || K.motherDeer.phase === 'guiding') {
          const wp = K.motherDeer.waypoints[K.motherDeer.wpIndex];
          const dx = wp.x - K.motherDeer.x;
          const dy = wp.y - K.motherDeer.y;
          const d = Math.hypot(dx, dy);
          const spd = K.motherDeer.phase === 'entering' ? 125 : 135;
          if (d > 6) {
            K.motherDeer.x += (dx / d) * spd * dt;
            K.motherDeer.y += (dy / d) * spd * dt;
            K.motherDeer.walkTime += dt * 8;
            if (Math.abs(dx) > 4) K.motherDeer.facing = dx > 0 ? 1 : -1;
          } else {
            if (K.motherDeer.phase === 'entering') {
              K.motherDeer.phase = 'reunited';
              K.motherDeer.timer = 1.6;
              spawnParticles(K.fawn.x + 18, K.fawn.y - 26, '#f497a9', 8, 'heart');
            } else {
              K.motherDeer.wpIndex++;
              if (K.motherDeer.wpIndex >= K.motherDeer.waypoints.length) {
                K.motherDeer.phase = 'waiting';
                K.motherDeer.facing = -1;
                state.swampPathOpen = true;
                sound.playUnlock();
                updateHUD();
              }
            }
          }
        } else if (K.motherDeer.phase === 'reunited') {
          K.motherDeer.timer -= dt;
          if (K.motherDeer.timer <= 0) {
            K.motherDeer.phase = 'guiding';
            K.motherDeer.wpIndex = 1;
            state.swampPathOpen = true;
            updateHUD();
          }
        }
      }

      for (const f of K.swampFrogs) {
        if (f.croakAnim > 0) f.croakAnim = Math.max(0, f.croakAnim - dt);
        f.croakTimer -= dt;
        if (f.croakTimer <= 0 && f.hopT <= 0) {
          f.croakTimer = 3.2 + Math.random() * 4.0;
          f.croakAnim = 0.55;
          if (dist(girl.x, girl.y, f.x, f.y) < 380) sound.playCroak();
        }
        const dPlayer = dist(girl.x, girl.y, f.x, f.y);
        if (dPlayer < 75 && f.hopT <= 0) {
          const ang = Math.atan2(f.y - girl.y, f.x - girl.x);
          f.startX = f.x;
          f.startY = f.y;
          f.destX = clamp(f.x + Math.cos(ang) * 48, 995, 1520);
          f.destY = clamp(f.y + Math.sin(ang) * 36, 220, 720);
          f.facing = f.destX >= f.startX ? 1 : -1;
          f.hopT = f.hopDur;
          spawnParticles(f.x, f.y, '#9bc8d4', 5);
        } else if (f.hopT > 0) {
          f.hopT = Math.max(0, f.hopT - dt);
          const t = 1 - f.hopT / f.hopDur;
          f.x = f.startX + (f.destX - f.startX) * t;
          f.y = f.startY + (f.destY - f.startY) * t;
        } else {
          f.waitTimer -= dt;
          if (f.waitTimer <= 0) {
            f.waitTimer = 1.6 + Math.random() * 2.5;
            f.startX = f.x;
            f.startY = f.y;
            f.destX = f.homeX + (Math.random() - 0.5) * 60;
            f.destY = f.homeY + (Math.random() - 0.5) * 40;
            f.facing = f.destX >= f.startX ? 1 : -1;
            f.hopT = f.hopDur;
          }
        }
      }
    }

    if (state.room === 1) {
      if (K.fox.hopTimer > 0) K.fox.hopTimer = Math.max(0, K.fox.hopTimer - dt);
      const dFox = dist(girl.x, girl.y, K.fox.x, K.fox.y);
      if (dFox < 64 && K.fox.hopTimer <= 0) {
        K.fox.wpIndex = (K.fox.wpIndex + 1) % K.fox.waypoints.length;
        K.fox.waitTimer = 0;
        K.fox.hopTimer = 0.35;
      }
      if (K.fox.waitTimer > 0) {
        K.fox.waitTimer -= dt;
      } else {
        const wp = K.fox.waypoints[K.fox.wpIndex];
        const dx = wp.x - K.fox.x;
        const dy = wp.y - K.fox.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          K.fox.x += (dx / d) * 82 * dt;
          K.fox.y += (dy / d) * 82 * dt;
          K.fox.walkTime += dt * 9;
          if (Math.abs(dx) > 4) K.fox.facing = dx > 0 ? 1 : -1;
        } else {
          K.fox.wpIndex = (K.fox.wpIndex + 1) % K.fox.waypoints.length;
          K.fox.waitTimer = 2.0 + Math.random() * 2.2;
        }
      }
    }

    if (state.room === 2) {
      if (Math.random() < dt * 3.2) {
        state.smoke.push({
          x: K.farmhouse.x + 76,
          y: K.farmhouse.y - 120,
          r: 8 + Math.random() * 6,
          vy: -22 - Math.random() * 10,
          vx: 10 + Math.random() * 10,
          alpha: 0.45
        });
      }
      for (let i = state.smoke.length - 1; i >= 0; i--) {
        const s = state.smoke[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.r += dt * 7;
        s.alpha -= dt * 0.14;
        if (s.alpha <= 0) state.smoke.splice(i, 1);
      }
      if (!state.victoryShown && dist(girl.x, girl.y, K.farmhouse.x, K.farmhouse.y + 82) < 62) {
        triggerVictory();
      }
    }

    if (state.room === 3) {
      const cat = K.stableCat;
      const mouse = K.stableMouse;
      const b = K.stable.bounds;

      // Update barn mouse (spawns periodically, scurries, and flees back to a hole)
      if (!mouse.active) {
        mouse.spawnTimer -= dt;
        if (mouse.spawnTimer <= 0) {
          const farHoles = mouse.holes.filter((h) => dist(h.x, h.y, cat.x, cat.y) > 190);
          const pool = farHoles.length > 0 ? farHoles : mouse.holes;
          const hole = pool[Math.floor(Math.random() * pool.length)];
          mouse.holeX = hole.x;
          mouse.holeY = hole.y;
          mouse.x = hole.x;
          mouse.y = hole.y;
          mouse.targetX = clamp(320 + Math.random() * 620, b.left + 40, b.right - 60);
          mouse.targetY = clamp(425 + Math.random() * 145, 420, b.bottom - 35);
          mouse.facing = mouse.targetX >= mouse.x ? 1 : -1;
          mouse.phase = 'scurry';
          mouse.timer = 2.0 + Math.random() * 2.0;
          mouse.active = true;
        }
      } else {
        if (mouse.phase !== 'flee' && dist(girl.x, girl.y, mouse.x, mouse.y) < 88) {
          mouse.phase = 'flee';
          sound.playMouseSqueak();
        }
        if (mouse.phase === 'scurry') {
          const dx = mouse.targetX - mouse.x;
          const dy = mouse.targetY - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d > 8) {
            mouse.x += (dx / d) * 105 * dt;
            mouse.y += (dy / d) * 105 * dt;
            mouse.walkTime += dt * 12;
            if (Math.abs(dx) > 2) mouse.facing = dx > 0 ? 1 : -1;
          } else {
            mouse.phase = 'pause';
            mouse.timer = 1.4 + Math.random() * 1.6;
          }
        } else if (mouse.phase === 'pause') {
          mouse.timer -= dt;
          if (mouse.timer <= 0) {
            if (Math.random() < 0.55) {
              mouse.targetX = clamp(mouse.x + (Math.random() - 0.5) * 260, b.left + 40, b.right - 60);
              mouse.targetY = clamp(mouse.y + (Math.random() - 0.5) * 110, 420, b.bottom - 35);
              mouse.phase = 'scurry';
            } else {
              mouse.phase = 'flee';
            }
          }
        } else if (mouse.phase === 'flee') {
          const dx = mouse.holeX - mouse.x;
          const dy = mouse.holeY - mouse.y;
          const d = Math.hypot(dx, dy);
          if (d > 10) {
            mouse.x += (dx / d) * 220 * dt;
            mouse.y += (dy / d) * 220 * dt;
            mouse.walkTime += dt * 20;
            if (Math.abs(dx) > 2) mouse.facing = dx > 0 ? 1 : -1;
          } else {
            mouse.active = false;
            mouse.phase = 'hidden';
            mouse.spawnTimer = 8.0 + Math.random() * 7.0;
          }
        }
      }

      // Update Mauku the stable cat
      cat.tailPhase += dt * 3.6;
      if (cat.petTimer > 0) cat.petTimer = Math.max(0, cat.petTimer - dt);

      if (cat.mode === 'pounce') {
        cat.pounceTimer = Math.max(0, cat.pounceTimer - dt);
        const t = 1 - cat.pounceTimer / cat.pounceDur;
        cat.x = cat.pounceStartX + (cat.pounceDestX - cat.pounceStartX) * t;
        cat.y = cat.pounceStartY + (cat.pounceDestY - cat.pounceStartY) * t;
        if (cat.pounceTimer <= 0) {
          cat.mode = 'idle';
          cat.waitTimer = 1.6;
          spawnParticles(cat.x, cat.y, '#d6b66f', 5);
        }
      } else if (mouse.active && mouse.phase !== 'flee' && cat.petTimer <= 0) {
        cat.mode = 'stalk';
        const dx = mouse.x - cat.x;
        const dy = mouse.y - cat.y;
        const d = Math.hypot(dx, dy);
        if (Math.abs(dx) > 2) cat.facing = dx > 0 ? 1 : -1;
        if (d <= 96) {
          cat.mode = 'pounce';
          cat.pounceTimer = cat.pounceDur;
          cat.pounceStartX = cat.x;
          cat.pounceStartY = cat.y;
          const leap = Math.min(76, d * 0.85);
          cat.pounceDestX = clamp(cat.x + (dx / Math.max(1, d)) * leap, b.left + 20, b.right - 35);
          cat.pounceDestY = clamp(cat.y + (dy / Math.max(1, d)) * leap, 415, b.bottom - 20);
          mouse.phase = 'flee';
          sound.playMouseSqueak();
        } else {
          cat.x = clamp(cat.x + (dx / d) * 56 * dt, b.left + 20, b.right - 35);
          cat.y = clamp(cat.y + (dy / d) * 56 * dt, 415, b.bottom - 20);
          cat.walkTime += dt * 5.8;
        }
      } else if (cat.mode === 'stalk') {
        cat.mode = 'idle';
        cat.waitTimer = 1.4;
      } else if (cat.petTimer > 0) {
        cat.mode = 'idle';
      } else if (cat.mode === 'idle') {
        cat.waitTimer -= dt;
        if (cat.waitTimer <= 0) {
          const spot = cat.spots[Math.floor(Math.random() * cat.spots.length)];
          cat.targetX = spot.x;
          cat.targetY = spot.y;
          cat.mode = 'wander';
        }
      } else if (cat.mode === 'wander') {
        const dx = cat.targetX - cat.x;
        const dy = cat.targetY - cat.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          cat.x += (dx / d) * 72 * dt;
          cat.y += (dy / d) * 72 * dt;
          cat.walkTime += dt * 8.5;
          if (Math.abs(dx) > 3) cat.facing = dx > 0 ? 1 : -1;
        } else {
          cat.mode = 'idle';
          cat.waitTimer = 2.5 + Math.random() * 3.0;
        }
      }
    }

    if (state.room === 0 && state.swampPathOpen && girl.x > K.WORLD_W - 62) {
      startTransition(1, 110, 465);
    } else if (state.room === 1 && girl.x < 58) {
      startTransition(0, K.WORLD_W - 115, 456);
    } else if (state.room === 1 && state.gateOpen && girl.x > K.WORLD_W - 62) {
      startTransition(2, 115, 475);
    } else if (state.room === 2 && girl.x < 58) {
      startTransition(1, K.WORLD_W - 125, 455);
    } else if (state.room === 3 && girl.y > 654 && Math.abs(girl.x - K.stable.exitDoor.x) < K.stable.exitDoor.halfW - 10) {
      startTransition(2, K.barn.x, K.barn.y + 94);
    }

    if (state.room === 3) {
      state.camera.x = 0;
      state.camera.y = 0;
    } else {
      const targetCamX = clamp(girl.x - K.VIEW_W / 2, 0, K.WORLD_W - K.VIEW_W);
      const targetCamY = clamp(girl.y - K.VIEW_H / 2, 0, K.WORLD_H - K.VIEW_H);
      state.camera.x += (targetCamX - state.camera.x) * Math.min(1, dt * 6.5);
      state.camera.y += (targetCamY - state.camera.y) * Math.min(1, dt * 6.5);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
  }

  // --- Render ---
  function render() {
    if (!state.started) {
      K.renderStartScreen(ctx);
      return;
    }

    ctx.clearRect(0, 0, K.VIEW_W, K.VIEW_H);

    ctx.save();
    ctx.translate(-Math.round(state.camera.x), -Math.round(state.camera.y));

    if (state.room === 0) art.drawSwampGround(ctx);
    else if (state.room === 1) art.drawWoodsGround(ctx);
    else if (state.room === 2) art.drawFarmGround(ctx);
    else art.drawStableInterior(ctx);

    const drawList = [];

    if (state.room === 0) {
      K.swampTrees.forEach((t) => drawList.push({ y: t.y, fn: () => art.drawTree(ctx, t) }));
      K.swampRocks.forEach((r) => drawList.push({ y: r.y, fn: () => art.drawRock(ctx, r) }));
      Object.values(K.swampItems).forEach((item) => {
        if (!item.collected) drawList.push({ y: item.y, fn: () => art.drawSwampItem(ctx, item) });
      });
      K.swampFrogs.forEach((f) => drawList.push({ y: f.y, fn: () => art.drawFrog(ctx, f) }));
      drawList.push({ y: K.fawn.y, fn: () => art.drawFawn(ctx) });
      if (K.motherDeer.visible) drawList.push({ y: K.motherDeer.y, fn: () => art.drawMotherDeer(ctx) });
    } else if (state.room === 1) {
      K.woodsTrees.forEach((t) => drawList.push({ y: t.y, fn: () => art.drawTree(ctx, t) }));
      K.woodsRocks.forEach((r) => drawList.push({ y: r.y, fn: () => art.drawRock(ctx, r) }));
      drawList.push({ y: K.appleTree.y, fn: () => art.drawAppleTree(ctx) });
      drawList.push({ y: K.signpost.y, fn: () => art.drawSignpost(ctx) });
      K.waystones.forEach((w) => drawList.push({ y: w.y, fn: () => art.drawWaystone(ctx, w) }));
      drawList.push({ y: K.fox.y, fn: () => art.drawFox(ctx) });
      drawList.push({ y: K.woodsGate.y, fn: () => art.drawWoodsGateFence(ctx) });
    } else if (state.room === 2) {
      K.farmTrees.forEach((t) => drawList.push({ y: t.y, fn: () => art.drawTree(ctx, t) }));
      K.farmRocks.forEach((r) => drawList.push({ y: r.y, fn: () => art.drawRock(ctx, r) }));
      drawList.push({ y: K.barn.y + 40, fn: () => art.drawBarn(ctx) });
      drawList.push({ y: K.farmhouse.y + 52, fn: () => art.drawFarmhouse(ctx) });
    } else if (state.room === 3) {
      K.stable.dividersX.forEach((dx, idx) => {
        const hasLantern = idx === 0 || idx === K.stable.dividersX.length - 1;
        drawList.push({ y: 395, fn: () => art.drawStableDivider(ctx, dx, hasLantern) });
      });
      drawList.push({ y: K.stable.props.oatChest.y + 16, fn: () => art.drawStableOatChest(ctx) });
      drawList.push({ y: K.stable.props.waterStation.y + 14, fn: () => art.drawStableWaterStation(ctx) });
      drawList.push({ y: K.stable.props.hayPile.y + 12, fn: () => art.drawStableHayPile(ctx) });
      if (K.stableMouse.active) {
        drawList.push({ y: K.stableMouse.y, fn: () => art.drawStableMouse(ctx) });
      }
      drawList.push({ y: K.stableCat.y, fn: () => art.drawStableCat(ctx) });
    }

    const charScale = getCharScale();
    drawList.push({ y: horse.y, fn: () => art.drawHorse(ctx, charScale) });
    if (!state.isRiding) {
      drawList.push({ y: girl.y, fn: () => art.drawGirl(ctx, girl.x, girl.y, girl.facing, girl.walkTime, false, charScale) });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (const d of drawList) d.fn();

    if (state.room === 2) {
      for (const s of state.smoke) {
        ctx.fillStyle = `rgba(220, 224, 222, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (const p of state.particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'heart') {
        ctx.font = '14px sans-serif';
        ctx.fillText('❤', p.x - 6, p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (state.room === 0 || state.room === 1) {
      art.drawSoftMist(ctx);
    } else if (state.room === 3) {
      art.drawStableLighting(ctx);
    }

    ctx.fillStyle = state.room === 3
      ? 'rgba(255, 224, 152, 0.32)'
      : (state.room === 2 ? 'rgba(255, 232, 168, 0.38)' : 'rgba(195, 228, 220, 0.28)');
    for (const m of state.motes) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!state.dialogueOpen && !state.menuOpen && !victoryOverlay.classList.contains('open') && !state.transition.active) {
      const nearest = getNearestInteractable();
      if (nearest) {
        const yOff = state.room === 3 ? (nearest.id === 'horse' ? 118 : (nearest.id === 'mauku' ? 68 : 54)) : 78;
        art.drawPromptBubble(ctx, nearest.x, nearest.y, nearest.label, yOff);
      }
    }

    ctx.restore();

    const vig = ctx.createRadialGradient(K.VIEW_W / 2, K.VIEW_H / 2, K.VIEW_W * 0.28, K.VIEW_W / 2, K.VIEW_H / 2, K.VIEW_W * 0.65);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, state.room === 3 ? 'rgba(16, 10, 6, 0.44)' : (state.room === 2 ? 'rgba(10, 16, 14, 0.34)' : 'rgba(8, 14, 16, 0.52)'));
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);

    if (state.transition.alpha > 0) {
      ctx.fillStyle = `rgba(6, 10, 10, ${state.transition.alpha})`;
      ctx.fillRect(0, 0, K.VIEW_W, K.VIEW_H);
    }
  }

  // --- Input Listeners ---
  window.addEventListener('keydown', (e) => {
    if (!state.started) {
      if (e.key.toLowerCase() === 'f') startGameInFarm();
      else startGameFromTitle();
      return;
    }
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === 'escape') {
      if (state.dialogueOpen) closeDialogue();
      else if (state.menuOpen) closeMenu();
      else if (!victoryOverlay.classList.contains('open')) openMenu();
    } else if (k === 'r' && !state.menuOpen && !victoryOverlay.classList.contains('open')) {
      toggleRide();
    } else if ((k === ' ' || k === 'e' || k === 'enter') && !state.menuOpen && !victoryOverlay.classList.contains('open')) {
      e.preventDefault();
      if (state.dialogueOpen) {
        closeDialogue();
      } else {
        const nearest = getNearestInteractable();
        if (nearest) handleInteract(nearest.id);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.key.toLowerCase()] = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    sound.unlock();
    if (!state.started) {
      const rect = canvas.getBoundingClientRect();
      const tx = ((e.clientX - rect.left) / rect.width) * 960;
      const ty = ((e.clientY - rect.top) / rect.height) * 540;
      const b = K.titleFarmBtn;
      if (b && tx >= b.x && tx <= b.x + b.w && ty >= b.y && ty <= b.y + b.h) {
        startGameInFarm();
      } else {
        startGameFromTitle();
      }
      return;
    }
    if (victoryOverlay.classList.contains('open') || state.menuOpen || state.transition.active) return;

    const rect = canvas.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * K.VIEW_W + state.camera.x;
    const wy = ((e.clientY - rect.top) / rect.height) * K.VIEW_H + state.camera.y;

    if (state.dialogueOpen) closeDialogue();

    let clickedItem = null;
    const clickHitR = 46 * getCharScale();
    for (const item of getInteractables()) {
      if (dist(wx, wy, item.x, item.y - 16 * getCharScale()) <= clickHitR) {
        clickedItem = item;
        break;
      }
    }

    if (clickedItem) {
      if (dist(girl.x, girl.y, clickedItem.x, clickedItem.y) <= clickedItem.r + 10) {
        handleInteract(clickedItem.id);
      } else {
        state.pendingInteractId = clickedItem.id;
        girl.target = { x: clickedItem.x, y: clickedItem.y };
      }
    } else {
      state.pendingInteractId = null;
      state.pendingMount = false;
      if (state.room === 3) {
        const b = K.stable.bounds;
        const door = K.stable.exitDoor;
        const maxY = Math.abs(wx - door.x) < door.halfW - 14 ? 664 : b.bottom;
        girl.target = { x: clamp(wx, b.left, b.right), y: clamp(wy, b.top, maxY) };
      } else {
        girl.target = { x: clamp(wx, 50, K.WORLD_W - 50), y: clamp(wy, 145, K.WORLD_H - 70) };
      }
    }
  });

  // UI Button Listeners
  rideBtn.addEventListener('click', () => {
    sound.unlock();
    toggleRide();
  });

  muteBtn.addEventListener('click', () => {
    sound.unlock();
    const isMuted = sound.toggleMute();
    muteIcon.textContent = isMuted ? '🔇' : '🔊';
    muteLabel.textContent = isMuted ? 'Äänet pois' : 'Äänet päällä';
  });

  menuBtn.addEventListener('click', () => {
    sound.unlock();
    if (state.menuOpen) closeMenu();
    else openMenu();
  });

  btnMenuResume.addEventListener('click', closeMenu);
  btnMenuRestart.addEventListener('click', () => {
    sound.playPop(false);
    resetGame(true);
  });
  btnMenuTitle.addEventListener('click', () => {
    sound.playPop(false);
    returnToTitle();
  });
  menuOverlay.addEventListener('click', (e) => {
    if (e.target === menuOverlay) closeMenu();
  });
  dialogueClose.addEventListener('click', closeDialogue);
  btnPlayAgain.addEventListener('click', () => {
    sound.playPop(true);
    resetGame(true);
  });
  btnKeepExploring.addEventListener('click', () => {
    victoryOverlay.classList.remove('open');
  });

  // --- Boot & Main Loop ---
  K.initMotes();
  K.snapCameraToGirl();
  let lastTime = performance.now();

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
})();