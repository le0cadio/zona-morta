// ---------- atividades da ilha ----------
let climb = null,
  fish = null;
function updLobby(dt) {
  for (const c of W.crys)
    if (c.m && Math.hypot(c.x - P.x, c.z - P.z) < 1.5 && Math.abs(c.y - P.y - 0.9) < 1.9) {
      W.g.remove(c.m);
      c.m = null;
      const d = daily('cr');
      d.ids.push(c.i);
      S.silver += 8;
      snd.play('coin');
      burst(c.x, c.y, c.z, '#a58cff', 14, 3);
      const n = d.ids.length;
      feed(`Cristal ${n} de ${CRYSTALS}: +8 prata`, '#c9b8ff');
      if (n === CRYSTALS) {
        S.gold += 6;
        ct('cristais');
        toast('Todos os cristais');
        feed('+6 ouro. Voltam amanhã.', '#ffc72e');
        snd.play('win');
      }
      store.save();
      hud();
    }
  const on = Math.hypot(W.pad[0] - P.x, W.pad[1] - P.z) < 1.6 && P.y < 0.3;
  if (on) climb = { t: 0, g: 0 };
  else if (climb) {
    climb.t += dt;
    climb.g = P.gr && P.y < 0.12 ? climb.g + dt : 0;
    if (climb.t > 4 && climb.g > 0.4) {
      climb = null;
      tip('Caiu da escalada. Volte ao círculo amarelo para recomeçar.');
    } else {
      const f = W.park[W.park.length - 1];
      if (P.gr && P.y > 14.5 && Math.hypot(f[0] - P.x, f[2] - P.z) < 3.2) {
        const t = climb.t,
          rec = !S.park || t < S.park,
          first = !S.park;
        climb = null;
        ct('escalada');
        const s = first ? 120 : rec ? 50 : 10;
        S.silver += s;
        if (first) S.gold += 5;
        if (rec) S.park = t;
        store.save();
        hud();
        snd.play('win');
        toast(rec ? 'Recorde: ' + t.toFixed(1) + 's' : t.toFixed(1) + 's');
        feed('+' + s + ' prata' + (first ? ', +5 ouro' : ''), '#e8f0f2');
      }
    }
  }
  if (fish) {
    if (Math.hypot(P.x, P.z - W.pier + 1) > 3.4) {
      fish = null;
      W.bob.visible = false;
    } else {
      fish.t -= dt;
      W.bob.visible = true;
      W.bob.position.y = -2.45 + Math.sin(time * 2.4) * 0.07 - (fish.bite ? 0.45 + Math.sin(time * 26) * 0.1 : 0);
      if (fish.t < 0) {
        if (fish.bite) {
          fish = { t: rnd(1.6, 4.5), bite: false };
          tip('Escapou. Puxe assim que a boia afundar.');
        } else {
          fish = { t: 0.95, bite: true };
          snd.play('item');
          burst(0, -2.2, W.bob.position.z, '#bfeef5', 8, 2);
        }
      }
    }
  }
}
function doFish() {
  const d = daily('fish');
  if (!fish) {
    if (d.n >= FISH_MAX) return tip('Os peixes sumiram por hoje. Volte amanhã.');
    fish = { t: rnd(1.6, 4.5), bite: false };
    snd.play('jump');
    return;
  }
  if (!fish.bite) {
    fish = { t: rnd(1.8, 4.5), bite: false };
    tip('Cedo demais');
    return;
  }
  const q = RND();
  d.n++;
  let good = false;
  ct('peixe');
  if (q < 0.5) {
    S.cesta++;
    feed('Sardinha: +1 porção', '#bfeef5');
  } else if (q < 0.72) {
    S.cesta += 2;
    feed('Dourado: +2 porções', '#bfeef5');
  } else if (q < 0.8) {
    S.cesta += 3;
    feed('Atum: +3 porções', '#bfeef5');
  } else if (q < 0.93) {
    good = true;
    if (ganhaPot()) feed('Pescou uma poção de vida', '#ff9aa6');
    else {
      S.silver += 40;
      feed('Poções no máximo: +40 prata', '#e8f0f2');
    }
  } else {
    const v = RND() < 0.5 && S.pots < POTS;
    S.silver += 50;
    S.gold += 2;
    if (v) ganhaPot();
    good = true;
    feed('Baú afundado: +50 prata, +2 ouro' + (v ? ', +1 poção' : ''), '#ffc72e');
  }
  if (!S.fishTip) {
    S.fishTip = 1;
    tip('Coma os peixes na fase: cada porção cura 20');
  }
  snd.play(good ? 'win' : 'coin');
  burst(0, -1.5, W.bob.position.z, '#bfeef5', 14, 3);
  fish = d.n < FISH_MAX ? { t: rnd(1.6, 4.5), bite: false } : null;
  if (!fish) W.bob.visible = false;
  store.save();
  hud();
}
