# Control de movimientos: tu sitio web

Funciona en cualquier navegador, sin Claude. Usa dos servicios gratuitos:

- **GitHub Pages** muestra la página. El código es público; tus datos no están ahí.
- **Firebase** guarda tus datos, protegidos con tu correo y contraseña.

Hazlo una vez, desde la PC. Los nombres de los menús pueden variar un poco.

## 1. Crear la base de datos en Firebase

1. Entra en https://console.firebase.google.com con tu cuenta de Google y crea un proyecto. Quédate en el plan **Spark** (gratis). No necesitas Google Analytics.
2. Abre **Firestore Database** y elige **Crear base de datos**, en **modo de producción**.
3. En la pestaña **Reglas**, borra lo que haya, pega el contenido de `firestore.rules` y pulsa **Publicar**. Este paso protege tus datos: no lo omitas.
4. Abre **Authentication > Método de acceso** y habilita **Correo electrónico/contraseña**.
5. En **Authentication > Usuarios**, pulsa **Agregar usuario** y crea el tuyo con una contraseña larga que no uses en otro sitio.
6. En **Authentication > Configuración > Acciones del usuario**, desactiva la creación de cuentas (registro). Así nadie más puede registrarse.

## 2. Conectar la página

1. En **Configuración del proyecto > Tus apps**, pulsa el icono web `</>` y registra una app. No actives Hosting.
2. Copia `apiKey`, `authDomain`, `projectId` y `appId` en el archivo `config.js`, entre las comillas.

Estos cuatro datos identifican tu proyecto y pueden ser públicos: quien protege tus datos son las reglas y tu contraseña. Nunca subas tu contraseña ni una "cuenta de servicio".

## 3. Publicar en GitHub

1. Crea una cuenta en https://github.com y un repositorio **público**, por ejemplo `movimientos`.
2. Pulsa **Add file > Upload files** y arrastra **todos los archivos de esta carpeta** (no la carpeta ni el .zip). Pulsa **Commit changes**.
3. Ve a **Settings > Pages**. En **Branch** elige `main` y `/ (root)`, y pulsa **Save**.
4. En unos minutos tu sitio estará en `https://TU-USUARIO.github.io/movimientos/`.

## 4. En el teléfono

Abre esa dirección, entra con tu correo y contraseña y elige **Agregar a pantalla de inicio** en el menú del navegador.

## Uso

- **Tasas:** al abrir, y cada 3 horas, la app anota el BCV (DolarApi) y el USDT de Binance P2P (CriptoYa, promedio entre compra y venta). Si un servicio falla, escríbelas en **Tasas**. Lo que anotas a mano no se cambia solo ese día.
- **Respaldo:** pulsa **Descargar respaldo** una vez por semana, al pie de la página, y guárdalo en un lugar privado.
- **Restaurar respaldo** reemplaza TODO lo que hay en la app por el contenido del archivo. Antes descarga una copia de lo actual.
- No subas a GitHub tus respaldos ni `Saldos iniciales.json`: el repositorio es público.
- **Sin configurar:** si `config.js` está vacío, los datos quedan solo en ese navegador. Sirve para probar. Para pasarlos a Firebase, descarga el respaldo y restáuralo después de entrar.
- **Sin internet:** puedes abrirla y anotar. Se envía al volver la conexión.

## Dictar desde el iPhone

Crea un atajo con estas acciones, en este orden:

1. **Dictar texto**, en español.
2. **Codificar URL**, aplicada al texto dictado.
3. **URL**: `https://TU-USUARIO.github.io/movimientos/#decir=` y, pegado al final, el texto codificado.
4. **Abrir URL**.

La página prepara el movimiento y tú lo revisas y guardas. Nunca se guarda solo.

Empieza la frase con el negocio: "Boltro, compré 200 de Zelle a 1020 por pago móvil", "Only Monaco, gasté 20 dólares en publicidad", "Hertz, compré exhibidores por 200 dólares", "Personal, gasté 15 dólares en comida". Si dictas varios movimientos seguidos, el negocio vale para los siguientes hasta que nombres otro.
