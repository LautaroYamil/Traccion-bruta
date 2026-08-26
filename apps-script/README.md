# Setup — Google Sheets + Apps Script

Guía para dejar funcionando de verdad el registro de inscripciones. Se hace una sola vez.

## 1. Crear la planilla

1. Andá a [sheets.google.com](https://sheets.google.com) → planilla en blanco.
2. Renombrala como quieras (ej. "Tracción Bruta — Inscripciones").
3. Renombrá la primera hoja (pestaña abajo) a **`Inscripciones`** — el script busca ese nombre exacto. Si preferís otro nombre, cambiá `SHEET_NAME` al principio de `Code.gs`.
4. En la fila 1, cargá estos encabezados, uno por columna, en este orden exacto:

   ```
   ID | Fecha | Nombre | Apellido | DNI | WhatsApp | Localidad | Categoría | Vehículo | Modelo | Patente | Pago
   ```

   La columna **Pago** admite dos valores: `Pendiente` o `Pago`.

   El orden importa: el script escribe cada fila como un array posicional, no por nombre de columna.

## 2. Pegar el script

1. En la planilla: **Extensiones → Apps Script**.
2. Borrá el contenido de `Código.gs` que viene por defecto y pegá todo el contenido de [`Code.gs`](./Code.gs) de esta carpeta.
3. Guardá (ícono de disco o `Ctrl+S`). Ponele un nombre al proyecto si te lo pide (ej. "Tracción Bruta API").

## 3. Desplegar como Web App

1. Arriba a la derecha: **Implementar → Nueva implementación**.
2. Tipo: ícono de engranaje → **Aplicación web**.
3. Configuración:
   - **Ejecutar como:** Yo (tu cuenta)
   - **Quién tiene acceso:** Cualquier usuario
4. **Implementar**. La primera vez te va a pedir autorizar permisos:
   - "Autorizar acceso" → elegís tu cuenta → va a decir "Google no verificó esta app" (normal, es tu propio script) → **Configuración avanzada** → **Ir a [nombre del proyecto] (no seguro)** → **Permitir**.
5. Copiá la **URL de la aplicación web** que te da al final (termina en `/exec`). Esa es la URL que va en la configuración del sitio.

### Si más adelante modificás `Code.gs`

Los cambios no se aplican solos al deploy existente. Tenés que ir a **Implementar → Gestionar implementaciones → ✏️ (editar) → Versión: Nueva versión → Implementar**. Así la URL se mantiene igual y no hay que volver a configurar el sitio.

## 4. Probar que funciona

Pegando la URL directamente en el navegador deberías ver:

```json
{"ok":true,"message":"Tracción Bruta — endpoint de inscripciones activo"}
```

Eso confirma que el `doGet` responde. Para probar el registro real (`doPost`), desde una terminal:

```bash
curl -X POST "TU_URL_AQUI" \
  -H "Content-Type: text/plain;charset=utf-8" \
  -d '{"nombre":"Juan","apellido":"Prueba","dni":"12345678","whatsapp":"+5493751000000","localidad":"Posadas","vehiculoMarca":"Toyota","vehiculoModelo":"Hilux"}'
```

Deberías obtener `{"ok":true,"id":"TB-001"}` y ver la fila nueva en la planilla. Si mandás el mismo comando de nuevo, tiene que aparecer `TB-002`, etc.

## 5. Conectar con el sitio

En [`src/config/event.ts`](../src/config/event.ts):

```ts
appsScript: {
  endpointUrl: "https://script.google.com/macros/s/AKfycb.../exec", // tu URL del paso 3
},

whatsapp: {
  number: "5493751000000", // tu número, formato internacional sin "+" ni espacios
  ...
},
```

En cuanto esos dos valores dejen de ser `null`, el formulario deja de simular y empieza a escribir en la planilla de verdad y a abrir WhatsApp con el mensaje real. No hace falta tocar nada más del código del sitio.

## Notas

- **No borres filas** de la planilla para "limpiar" pruebas — el ID de la siguiente inscripción se calcula contando filas, así que borrar filas puede generar IDs repetidos.
- Si actualizás `Code.gs` a esta versión y la planilla todavía tiene columnas viejas (Acompañantes, Observaciones, Estado), corré `formatSheet` de nuevo desde el editor de Apps Script — las borra automáticamente y deja solo las 12 columnas actuales.
- El honeypot (campo `website`) se revisa también del lado del servidor, no solo en el navegador — si algún bot manda el formulario sin pasar por el JS del sitio, igual se descarta.
- Si en algún momento activás el campo DNI (`eventConfig.form.collectDni = true` en `event.ts` + descomentar el campo en `RegistrationForm.astro`), no hace falta tocar `Code.gs`: la columna DNI ya está contemplada.
