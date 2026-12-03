// Equipos lejanos: los equipos y objetos del mundo (palas, camiones parados, dozers, perforadoras, postes, radares…) que quedan a más de RADIO m de la camioneta no se dibujan.
// Se registran una vez armado el mundo (cada objeto con el centro y el radio de su caja) y se revisan unas pocas veces por segundo. Lo grande (terreno, cables largos, camino) no se registra.
import { pickup } from './estado.js';

const RADIO = 700, HISTERESIS = 60, MAX_TAM = 120;      // m: se ocultan pasados RADIO y vuelven a verse a RADIO − HISTERESIS; lo de más de MAX_TAM de largo se deja siempre visible
const lista = []; let t = 0;
const caja = new THREE.Box3(), c = new THREE.Vector3(), tam = new THREE.Vector3();

function registrarLejanos(objetos) {
  for (const o of objetos) {
    if (o === pickup || o.isLight || o.isCamera) continue;
    o.updateMatrixWorld(true); caja.setFromObject(o); if (caja.isEmpty()) continue;
    caja.getSize(tam); if (Math.max(tam.x, tam.y, tam.z) > MAX_TAM) continue;
    caja.getCenter(c); lista.push({ o, x: c.x, z: c.z, r: Math.hypot(tam.x, tam.z) / 2 });
  }
  return lista.length;
}

function updateLejanos(dt) {
  t -= dt; if (t > 0) return; t = 0.2;
  const px = pickup.position.x, pz = pickup.position.z;
  for (const e of lista) {
    const d = Math.hypot(e.x - px, e.z - pz) - e.r;
    if (e.o.visible) { if (d > RADIO) e.o.visible = false; } else if (d < RADIO - HISTERESIS) e.o.visible = true;
  }
}

export { registrarLejanos, updateLejanos };
