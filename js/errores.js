/* Registro simple de errores (script clásico: se carga antes que los módulos para atrapar también los fallos de carga).
   - Guarda hasta 100 errores en localStorage ('rajoRojo.errores').
   - En localhost los envía además a POST /__log (si el servidor lo acepta; si no, se ignora).
   - En la consola: verErrores() los muestra, bajarErrores() descarga errores.txt, borrarErrores() los borra. */
(function () {
  var KEY = 'rajoRojo.errores', MAX = 100, local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  function leer() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function guardar(l) { try { localStorage.setItem(KEY, JSON.stringify(l.slice(-MAX))); } catch (e) {} }
  function registrar(tipo, msg, donde, pila) {
    var r = { t: new Date().toISOString(), tipo: tipo, msg: String(msg), donde: donde || '', pila: pila ? String(pila).split('\n').slice(0, 6).join('\n') : '', ua: navigator.userAgent.slice(0, 80) };
    var l = leer(), u = l[l.length - 1];
    if (u && u.msg === r.msg && u.donde === r.donde) { u.n = (u.n || 1) + 1; u.t = r.t; } else l.push(r);      // el mismo error repetido en cada cuadro no llena el registro
    guardar(l);
    if (local && !(u && u.msg === r.msg && u.donde === r.donde && u.n > 3)) { try { fetch('/__log', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(r) }).catch(function () {}); } catch (e) {} }
  }
  window.addEventListener('error', function (e) {
    if (e.target && e.target !== window && (e.target.src || e.target.href)) { registrar('recurso', 'No cargó ' + (e.target.src || e.target.href), '', ''); return; }
    registrar('error', e.message, (e.filename || '').split('/').slice(-2).join('/') + ':' + e.lineno + ':' + e.colno, e.error && e.error.stack);
  }, true);
  window.addEventListener('unhandledrejection', function (e) { var r = e.reason; registrar('promesa', r && r.message || r, '', r && r.stack); });
  var ce = console.error; console.error = function () { try { registrar('console.error', [].slice.call(arguments).join(' '), '', ''); } catch (e) {} ce.apply(console, arguments); };
  window.verErrores = function () { var l = leer(); console.table(l.map(function (r) { return { hora: r.t, tipo: r.tipo, veces: r.n || 1, msg: r.msg, donde: r.donde }; })); return l; };
  window.bajarErrores = function () {
    var txt = leer().map(function (r) { return r.t + ' [' + r.tipo + (r.n > 1 ? ' x' + r.n : '') + '] ' + r.msg + (r.donde ? ' @ ' + r.donde : '') + (r.pila ? '\n' + r.pila : ''); }).join('\n\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'errores.txt'; a.click();
  };
  window.borrarErrores = function () { guardar([]); };
})();
