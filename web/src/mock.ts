// Mode démo : données simulées quand l'API NestJS n'est pas joignable.
import type { Arrosage, Mesure, Plante } from './types';

const STEP = 5 * 60_000;
let nextId = 1;
let mesures: Mesure[] = [];
let arrosages: Arrosage[] = [];
let valveOpenUntil = 0;
let lastAuto = 0;
let ready = false;

const plantes: Plante[] = [
  { id: 1, nom: 'Cactus', profil: 'grasse', seuilHumidite: 15 },
  { id: 2, nom: 'Monstera', profil: 'interieur', seuilHumidite: 40 },
  { id: 3, nom: 'Basilic', profil: 'aromatique', seuilHumidite: 35 },
];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const iso = (t: number) => new Date(t).toISOString();

function tempAt(t: number) {
  const h = new Date(t).getHours() + new Date(t).getMinutes() / 60;
  return 21 + 3.5 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
}

function init() {
  if (ready) return;
  ready = true;
  const now = Date.now();
  let soil = 58;
  for (let t = now - 72 * 3_600_000; t <= now; t += STEP) {
    const temp = tempAt(t) + rnd(-0.3, 0.3);
    soil -= 0.1 + Math.max(0, temp - 20) * 0.02 + rnd(0, 0.03);
    if (soil < 31) {
      const duree = Math.round(rnd(12, 22));
      arrosages.push({ id: nextId++, horodatage: iso(t), dureeS: duree, source: Math.random() < 0.65 ? 'ia' : 'regle' });
      soil += rnd(24, 30);
    }
    const rain = Math.random() < 0.08 ? +rnd(0.4, 3.5).toFixed(1) : 0;
    mesures.push({
      id: nextId++,
      horodatage: iso(t),
      humiditeSol: +soil.toFixed(1),
      temperature: +temp.toFixed(1),
      humiditeAir: +(62 - (temp - 20) * 2.2 + rnd(-1.5, 1.5)).toFixed(1),
      pluiePrevue: rain,
    });
  }
}

function tick() {
  const now = Date.now();
  const last = mesures[mesures.length - 1];
  if (last && now - new Date(last.horodatage).getTime() < 4200) return;
  const open = now < valveOpenUntil;
  let soil = (last?.humiditeSol ?? 50) + (open ? 0.9 : -0.07);
  if (!open && soil < 28 && now - lastAuto > 120_000) {
    lastAuto = now;
    valveOpenUntil = now + 14_000;
    arrosages.push({ id: nextId++, horodatage: iso(now), dureeS: 14, source: 'ia' });
  }
  const temp = tempAt(now) + rnd(-0.2, 0.2);
  mesures.push({
    id: nextId++,
    horodatage: iso(now),
    humiditeSol: +Math.min(95, soil).toFixed(1),
    temperature: +temp.toFixed(1),
    humiditeAir: +(62 - (temp - 20) * 2.2 + rnd(-1, 1)).toFixed(1),
    pluiePrevue: last?.pluiePrevue ?? 0,
  });
  if (mesures.length > 4000) mesures = mesures.slice(-3000);
}

export function mockRequest(method: string, path: string, body?: any): unknown {
  init();
  const [route, query = ''] = path.split('?');
  const qs = new URLSearchParams(query);

  if (method === 'GET' && route === '/mesures/dernier') {
    tick();
    return mesures[mesures.length - 1];
  }
  if (method === 'GET' && route === '/mesures') {
    tick();
    const de = qs.get('de') ? new Date(qs.get('de')!).getTime() : 0;
    const a = qs.get('a') ? new Date(qs.get('a')!).getTime() : Infinity;
    return mesures.filter((m) => {
      const t = new Date(m.horodatage).getTime();
      return t >= de && t <= a;
    });
  }
  if (method === 'GET' && route === '/arrosages') {
    tick();
    return [...arrosages].reverse();
  }
  if (method === 'GET' && route === '/plantes') return plantes;
  if (method === 'PUT' && route.startsWith('/plantes/')) {
    const p = plantes.find((x) => x.id === Number(route.split('/')[2]));
    if (!p) throw new Error('Plante introuvable');
    if (typeof body?.seuilHumidite === 'number') p.seuilHumidite = body.seuilHumidite;
    return p;
  }
  if (method === 'POST' && route === '/commandes') {
    const now = Date.now();
    if (body?.type === 'ouvrir') {
      valveOpenUntil = now + 15_000;
      arrosages.push({ id: nextId++, horodatage: iso(now), dureeS: 15, source: 'manuel' });
    } else {
      valveOpenUntil = 0;
      const a = arrosages[arrosages.length - 1];
      if (a) a.dureeS = Math.max(1, Math.round((now - new Date(a.horodatage).getTime()) / 1000));
    }
    return { id: nextId++, type: body?.type, statut: 'en_attente' };
  }
  if (method === 'POST' && route === '/feedback') return { id: nextId++, ...body };
  throw new Error(`Route démo inconnue : ${method} ${route}`);
}
