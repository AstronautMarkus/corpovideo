# Capturas con Playwright

`plantilla/scripts/capturas.cjs` ya resuelve lo repetitivo. Lo que cambia de una app a otra es `BASE`, `entrar()` y `TOMAS`.

## Tamaño

Viewport 1440×810 a `deviceScaleFactor: 2`. Así salen PNG de 2880×1620, con la misma proporción 16:9 del video y el texto nítido. A 1440 px de ancho la interfaz se ve más grande que a 1920, y en un video eso se agradece. No subas a 1920 salvo que la app se rompa a 1440.

## Login

- Ve por la interfaz real (el formulario), igual que una persona. Mira primero la URL real: muchas apps no usan `/login`.
- Si hay un selector de empresa, colegio o tenant después del correo, inclúyelo en `entrar()` y escoge el tenant de demo.
- **2FA por correo en local:** el entorno de desarrollo suele mandar los correos a Mailpit o Mailhog. `codigoMailpit()` toma el código de 6 dígitos del correo más reciente desde `http://localhost:8025/api/v1/messages`. Estos envíos suelen tener límite (3 por minuto es típico), por eso el script guarda la sesión en `.sesion.json` y no vuelve a entrar mientras la sesión sirva. Si la app te devuelve al login, el script borra la sesión y para.
- **Apps con token en localStorage** (SPA, Expo web): en vez de pasar por el formulario, crea el token con la herramienta de la app (`php artisan tinker`, un comando de seed) e inyéctalo con `context.addInitScript(...)` antes de navegar.
- La clave entra por `CAP_CLAVE`. No la escribas en el script, en `.env` ni en memoria.

## Que salgan bien

- **Secciones que aparecen al hacer scroll:** con `fullPage: true` salen en blanco, porque la animación nunca se dispara. Usa `scroll: '<selector>'` para centrar la sección y captura solo el viewport. Si necesitas un bloque más alto que la pantalla, haz dos tomas.
- **Banners de demo, avisos de cookies, el widget de chat o la barra de depuración:** van en `ocultar: [...]`. Se ocultan con `visibility: hidden`, así que no mueven el resto del layout.
- **Gráficos animados:** sube `espera` a 2500–3000 ms.
- **Un modal, una pestaña o un menú abierto:** usa `antes: async (page) => { await page.click('...') }`.
- **Un bloque suelto** (una tarjeta, una tabla): usa `clip` y pon `"encuadre": "tarjeta"` en la escena, para que se vea centrado con sombra sobre el color de marca y no estirado.

## Confidencialidad

Antes de usar una captura, mírala entera. Revisa sobre todo:

- Nombres de personas reales: un superadmin en una auditoría, quien creó un registro, la sesión en la esquina.
- Otros clientes en selectores, listas o buscadores.
- Fondos o fotos de la pantalla de login. Suelen ser fotos de un cliente real; no la captures sin revisarla.
- Correos, RUT, teléfonos o direcciones.

Si aparece algo de eso, ocúltalo con `ocultar`, cambia de tenant o descarta la toma. No lo tapes con un rectángulo en el video: queda poco profesional y alguien puede pausar justo ahí.
