# Stadium Casablanca · Juvenil B

App del cuerpo técnico en siete bloques: plantilla, jornada (alineación, roles y ABP), entrenamiento,
psicología, preparador físico (tests y carga), analista y scouting.
Se instala en el móvil y el ordenador y se sincroniza entre los miembros del cuerpo técnico.

**Este repositorio es público y no contiene datos del equipo.** Plantilla, jugadas, sesiones y scouting
viven en la nube del equipo (Firebase, con acceso solo para sus miembros) y en cada dispositivo.
No subas aquí Excels ni copias `.json`: el `.gitignore` ya los bloquea.

## Cómo funciona

- `index.html`, `home.js`, `rival.js`: la pizarra. Guarda todo en el almacenamiento del navegador (`pizarra…`).
- Un archivo `.js` y su `.css` por bloque: `plantilla`, `entreno`, `analista`, `ojeador`, `psico` y `fisico`.
- `store.js`: avisa de cada cambio en esas claves.
- `cloud.js`: inicio de sesión con Google y sincronización con Firestore
  (`equipos/{equipo}/datos/{clave}`). Si no hay conexión, la app sigue funcionando y sube los cambios al volver.
- `sw.js` + `manifest.json`: app instalable.
- `vendor/xlsx.full.min.js`: SheetJS 0.18.5 para leer los Excel.

## Puesta en marcha (una vez)

1. **GitHub Pages**: Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
   La app queda en `https://pablozgz7betis-creator.github.io/Pizarra/`.
2. **Firebase** (proyecto `pizarra-5bcfc`):
   - Authentication → Método de acceso → Google: habilitado.
   - Authentication → Configuración → Dominios autorizados: `pablozgz7betis-creator.github.io`.
   - Firestore → Reglas: pegar `firestore.rules` y **Publicar**.
3. Abrir la app → **Entrar con Google** → **Crear equipo** → **Importar copia** (el `.json` exportado de la pizarra).
4. **Copiar código** y pasárselo al resto del cuerpo técnico: entran con su Google, pegan el código y pulsan **Unirme**.
   Cuando estéis todos, **Cerrar invitaciones**.

## Instalar en el móvil

- Android (Chrome): menú ⋮ → *Instalar aplicación*.
- iPhone (Safari): Compartir → *Añadir a pantalla de inicio*.

## Copias de seguridad

**Exportar copia** en la portada descarga un `.json` con todos los datos del equipo. Guárdalo fuera del repositorio.
