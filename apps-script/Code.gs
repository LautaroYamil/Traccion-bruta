/**
 * Tracción Bruta — endpoint de inscripciones.
 * Recibe el POST del formulario web y escribe una fila en esta planilla.
 *
 * Setup: ver apps-script/README.md
 */

var SHEET_NAME = 'Inscripciones'; // debe coincidir con el nombre real de la hoja
var ID_PREFIX = 'TB-';

var REQUIRED_FIELDS = [
  'nombre',
  'apellido',
  'dni',
  'whatsapp',
  'localidad',
  'vehiculoMarca',
  'vehiculoModelo',
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    var data = parseBody(e);

    // Honeypot: si vino completo, es un bot. No lo delatamos, pero tampoco
    // escribimos nada en la planilla.
    if (data.website) {
      return jsonResponse({ ok: true, id: 'IGNORED' });
    }

    var missing = REQUIRED_FIELDS.filter(function (field) {
      return !data[field] || String(data[field]).trim() === '';
    });
    if (missing.length > 0) {
      return jsonResponse({ ok: false, error: 'Faltan campos: ' + missing.join(', ') }, 400);
    }

    var sheet = getSheet();
    var id = nextId(sheet);

    sheet.appendRow([
      id,
      new Date(),
      sanitize(data.nombre),
      sanitize(data.apellido),
      sanitize(data.dni || ''),
      sanitize(data.whatsapp),
      sanitize(data.localidad),
      sanitize(data.categoria || ''),
      sanitize(data.vehiculoMarca),
      sanitize(data.vehiculoModelo),
      sanitize(data.patente || ''),
      'Pendiente', // Pago: Pendiente | Pago
    ]);

    return jsonResponse({ ok: true, id: id });
  } catch (err) {
    return jsonResponse({ ok: false, error: 'internal_error' }, 500);
  } finally {
    lock.releaseLock();
  }
}

// Permite abrir la URL del deploy en el navegador para verificar que está activo.
function doGet() {
  return jsonResponse({ ok: true, message: 'Tracción Bruta — endpoint de inscripciones activo' });
}

function parseBody(e) {
  if (!e || !e.postData || !e.postData.contents) {
    throw new Error('empty_body');
  }
  return JSON.parse(e.postData.contents);
}

function getSheet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error('sheet_not_found: ' + SHEET_NAME);
  }
  return sheet;
}

// Numera según la cantidad de filas ya escritas (fila 1 = encabezado).
// Si se borran filas a mano se pueden repetir IDs — no borrar filas,
// usar la columna "Pago" en su lugar si hace falta marcar algo como inválido.
function nextId(sheet) {
  var lastRow = sheet.getLastRow();
  var n = lastRow < 2 ? 1 : lastRow;
  return ID_PREFIX + ('000' + n).slice(-3);
}

function sanitize(value) {
  return String(value).replace(/[<>]/g, '').trim().slice(0, 500);
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Utilidad de formato — se corre UNA VEZ a mano, no la llama la web.
 * En el editor de Apps Script: elegí "formatSheet" en el desplegable de
 * funciones (al lado del botón ▷ Ejecutar) y tocá Ejecutar.
 * Se puede volver a correr las veces que quieras, deja todo prolijo de nuevo.
 * Si la hoja tiene columnas viejas de más (por ejemplo Acompañantes,
 * Observaciones o Estado de una versión anterior), las borra.
 */
function formatSheet() {
  var sheet = getSheet();
  var headers = [
    'ID',
    'Fecha',
    'Nombre',
    'Apellido',
    'DNI',
    'WhatsApp',
    'Localidad',
    'Categoría',
    'Vehículo',
    'Modelo',
    'Patente',
    'Pago',
  ];

  // Si quedaron columnas de una estructura vieja (más ancha), las borramos.
  var currentMaxCols = sheet.getMaxColumns();
  if (currentMaxCols > headers.length) {
    sheet.deleteColumns(headers.length + 1, currentMaxCols - headers.length);
  }

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Encabezado
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange
    .setBackground('#241a12')
    .setFontColor('#ede6d6')
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);

  // Anchos de columna razonables (ID, Fecha, Nombre, Apellido, DNI, WhatsApp,
  // Localidad, Categoría, Vehículo, Modelo, Patente, Pago)
  var widths = [70, 130, 110, 110, 90, 120, 120, 130, 100, 100, 90, 100];
  widths.forEach(function (w, i) {
    sheet.setColumnWidth(i + 1, w);
  });

  // Formato de fecha consistente
  sheet.getRange(2, 2, Math.max(sheet.getMaxRows() - 1, 1), 1).setNumberFormat('dd/mm/yyyy hh:mm');

  // Bordes + banda de colores alternados en todo el rango con datos
  var lastRow = Math.max(sheet.getLastRow(), 2);
  var fullRange = sheet.getRange(1, 1, lastRow, headers.length);
  fullRange.setBorder(true, true, true, true, true, true, '#d9d2c5', SpreadsheetApp.BorderStyle.SOLID);

  var existingBandings = sheet.getBandings();
  existingBandings.forEach(function (b) {
    b.remove();
  });
  sheet
    .getRange(1, 1, lastRow, headers.length)
    .applyRowBanding(SpreadsheetApp.BandingTheme.BROWN, true, false);

  // Desplegable para Pago, en vez de escribirlo a mano
  var pagoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Pendiente', 'Pago'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, headers.length, sheet.getMaxRows() - 1, 1).setDataValidation(pagoRule);

  // Colores condicionales para Pago
  var rules = sheet.getConditionalFormatRules();
  rules = rules.filter(function (r) {
    return false;
  }); // limpiamos reglas previas para no duplicar

  var pagoRange = sheet.getRange(2, headers.length, sheet.getMaxRows() - 1, 1);

  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Pendiente')
      .setBackground('#fff2cc')
      .setFontColor('#7f6000')
      .setRanges([pagoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Pago')
      .setBackground('#d9ead3')
      .setFontColor('#274e13')
      .setRanges([pagoRange])
      .build()
  );
  sheet.setConditionalFormatRules(rules);
}
