// Capturas reales del producto para el video. Adapta BASE, entrar() y TOMAS a la app; el resto sirve tal cual.
//
//   CAP_USUARIO=demo@acme.cl CAP_CLAVE=... node scripts/capturas.cjs            todas
//   CAP_USUARIO=demo@acme.cl CAP_CLAVE=... node scripts/capturas.cjs panel      solo las nombradas
//
// La clave solo entra por variable de entorno: nunca la escribas en un archivo.
// La sesión queda en .sesion.json (ignorado por git) para no repetir el login ni el 2FA en cada corrida.
const fs = require('fs');
const {chromium} = require('playwright');

const BASE = process.env.BASE_URL || 'http://localhost:8000';
const MAILPIT = process.env.MAILPIT_URL || 'http://localhost:8025';
const SESION = '.sesion.json';
const ES_LOGIN = /login|iniciar-sesion|verificar/; // URL a la que la app manda cuando la sesión venció
const OUT = 'public/capturas';

// 1440x810 a 2x = 2880x1620 px: misma proporción que el video y texto nítido. La UI se ve más grande que a 1920.
const CONTEXTO = {viewport: {width: 1440, height: 810}, deviceScaleFactor: 2, locale: 'es-CL', timezoneId: 'America/Santiago'};

// nombre: archivo en public/capturas/<nombre>.png
// ruta: URL relativa a BASE
// scroll: selector a centrar en pantalla (las secciones que aparecen al hacer scroll salen en blanco si no)
// ocultar: selectores que no deben salir (banners de demo, avisos, nombres reales, el widget de chat...)
// clip: {x, y, width, height} en px del viewport, para recortar un bloque (usa "encuadre": "tarjeta" en el guion)
// antes: async (page) => {...} para clics, abrir un modal, elegir una pestaña
// espera: ms extra después de cargar (gráficos animados, fuentes)
const TOMAS = [
  {nombre: 'panel', ruta: '/dashboard'},
  {nombre: 'acciones', ruta: '/acciones', scroll: '#plan-semanal', ocultar: ['.banner-demo']},
];

// Login de la app. Ejemplo con 2FA por correo leído desde Mailpit; cámbialo según la app.
async function entrar(page) {
  await page.goto(`${BASE}/login`);
  await page.fill('input[type=email]', process.env.CAP_USUARIO);
  await page.fill('input[type=password]', process.env.CAP_CLAVE);
  const desde = Date.now();
  await page.click('button[type=submit]');
  await page.waitForLoadState('networkidle');
  if (page.url().includes('verificar')) {
    await page.fill('input[name=code]', await codigoMailpit(desde));
    await page.click('button[type=submit]');
    await page.waitForLoadState('networkidle');
  }
}

// Último código de 6 dígitos que llegó a Mailpit después de `desde` (asunto o vista previa).
async function codigoMailpit(desde, intentos = 20) {
  for (let i = 0; i < intentos; i++) {
    const {messages = []} = await (await fetch(`${MAILPIT}/api/v1/messages?limit=5`)).json();
    for (const m of messages) {
      const codigo = `${m.Subject} ${m.Snippet}`.match(/\b\d{6}\b/);
      if (codigo && Date.parse(m.Created) >= desde - 2000) return codigo[0];
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error('No llegó el código a Mailpit');
}

(async () => {
  const solo = process.argv.slice(2);
  fs.mkdirSync(OUT, {recursive: true});
  const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {});
  const ctx = await browser.newContext({...CONTEXTO, storageState: fs.existsSync(SESION) ? SESION : undefined});
  const page = await ctx.newPage();

  if (!fs.existsSync(SESION)) {
    if (!process.env.CAP_USUARIO || !process.env.CAP_CLAVE) throw new Error('Faltan CAP_USUARIO y CAP_CLAVE');
    await entrar(page);
    await ctx.storageState({path: SESION});
  }

  for (const t of TOMAS) {
    if (solo.length && !solo.includes(t.nombre)) continue;
    await page.goto(BASE + t.ruta, {waitUntil: 'networkidle'});
    if (ES_LOGIN.test(page.url())) {
      fs.rmSync(SESION, {force: true});
      throw new Error('La sesión venció; vuelve a correr el script para entrar de nuevo');
    }
    if (t.antes) await t.antes(page);
    if (t.ocultar?.length) await page.addStyleTag({content: `${t.ocultar.join(',')} {visibility: hidden !important}`});
    if (t.scroll) await page.locator(t.scroll).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(t.espera ?? 1500);
    await page.mouse.move(0, 0); // sin hover pegado en botones
    await page.screenshot({path: `${OUT}/${t.nombre}.png`, clip: t.clip});
    console.log('✓', t.nombre, '→', page.url().replace(BASE, ''));
  }
  await browser.close();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
