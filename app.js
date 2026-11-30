/* UI de geolocalización consciente (sin async/await) */

function mostrarSelectorManual(mensaje) {
  var selector = document.getElementById('selector-zona');
  var mensajeFallback = document.getElementById('mensaje-fallback');
  mensajeFallback.textContent = mensaje;
  selector.hidden = false;
}

function ocultarSelectorManual() {
  document.getElementById('selector-zona').hidden = true;
}

function renderizarResultadoUbicacion(ubicacion) {
  var seccion = document.getElementById('resultado-ubicacion');
  var coords = document.getElementById('coords-texto');
  var precision = document.getElementById('precision-texto');
  var etiqueta = document.getElementById('etiqueta-precision');

  coords.textContent =
    'Latitud: ' + ubicacion.latitud.toFixed(6) +
    ' | Longitud: ' + ubicacion.longitud.toFixed(6);

  precision.textContent = 'Margen de error: ±' + ubicacion.precisionMetros + ' metros';

  if (ubicacion.precisionMetros < 30) {
    etiqueta.textContent = 'Precisión GPS Alta';
    etiqueta.className = 'etiqueta alta';
  } else {
    etiqueta.textContent = 'Ubicación Aproximada (Wi-Fi / IP)';
    etiqueta.className = 'etiqueta aproximada';
  }

  seccion.hidden = false;
}

function solicitarUbicacionReal() {
  document.getElementById('aviso-permiso').hidden = true;

  return obtenerUbicacionActual({
    enableHighAccuracy: true,
    timeout: 8000,
    maximumAge: 30000
  })
    .then(function (ubicacion) {
      ocultarSelectorManual();
      renderizarResultadoUbicacion(ubicacion);
      console.log('[Geo] Ubicación obtenida:', ubicacion);
    })
    .catch(function (error) {
      console.warn('[Geo] Fallback activado:', error.message);
      document.getElementById('resultado-ubicacion').hidden = true;
      mostrarSelectorManual(error.message + ' Usa el selector manual para continuar.');
    });
}

function iniciarFlujoUbicacion() {
  return consultarEstadoPermisoGeo().then(function (estado) {
    console.log('[Geo] Estado de permiso:', estado);

    if (estado === 'granted') {
      return solicitarUbicacionReal();
    }

    if (estado === 'denied') {
      document.getElementById('aviso-permiso').hidden = true;
      mostrarSelectorManual(
        'El permiso de ubicación está bloqueado. Puedes reactivarlo en la configuración del navegador o elegir una zona manualmente.'
      );
      return;
    }

    // estado === 'prompt'
    document.getElementById('aviso-permiso').hidden = false;
  });
}

function registrarServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  navigator.serviceWorker
    .register('./sw.js')
    .then(function (registro) {
      console.log('[SW] Registrado:', registro.scope);
    })
    .catch(function (error) {
      console.error('[SW] Error de registro:', error);
    });
}

document.getElementById('btn-adjuntar-ubicacion').addEventListener('click', function () {
  iniciarFlujoUbicacion();
});

document.getElementById('btn-confirmar-ubicacion').addEventListener('click', function () {
  solicitarUbicacionReal();
});

document.getElementById('btn-guardar-zona').addEventListener('click', function () {
  var zona = document.getElementById('zona-manual').value;
  var salida = document.getElementById('zona-guardada');

  if (!zona) {
    salida.hidden = false;
    salida.textContent = 'Selecciona una zona válida.';
    return;
  }

  salida.hidden = false;
  salida.textContent = 'Zona manual guardada: ' + zona;
  console.log('[Geo] Zona manual seleccionada:', zona);
});

registrarServiceWorker();
