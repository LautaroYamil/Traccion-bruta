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
      Number(data.acompanantes) || 0,
      sanitize(data.observaciones || ''),
      'Pendiente', // Pago
      'Pendiente', // Estado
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
// usar la columna "Estado" (Cancelado) en su lugar.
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
 * Se puede volver a correr las veces que quieras, deja todo como la
 * primera vez (no duplica nada).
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
    'Acompañantes',
    'Observaciones',
    'Pago',
    'Estado',
  ];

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
  // Localidad, Categoría, Vehículo, Modelo, Patente, Acompañantes, Observaciones, Pago, Estado)
  var widths = [70, 130, 110, 110, 90, 120, 120, 130, 100, 100, 90, 100, 220, 100, 100];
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

  // Desplegables para Pago y Estado, en vez de escribirlos a mano
  var estadoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Pendiente', 'Confirmado', 'Cancelado'], true)
    .setAllowInvalid(false)
    .build();
  var pagoRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Pendiente', 'Pagado', 'Exento'], true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, 14, sheet.getMaxRows() - 1, 1).setDataValidation(pagoRule); // N: Pago
  sheet.getRange(2, 15, sheet.getMaxRows() - 1, 1).setDataValidation(estadoRule); // O: Estado

  // Colores condicionales para Estado (O) y Pago (N)
  var rules = sheet.getConditionalFormatRules();
  rules = rules.filter(function (r) {
    return false;
  }); // limpiamos reglas previas para no duplicar

  var estadoRange = sheet.getRange(2, 15, sheet.getMaxRows() - 1, 1);
  var pagoRange = sheet.getRange(2, 14, sheet.getMaxRows() - 1, 1);

  rules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Confirmado')
      .setBackground('#d9ead3')
      .setFontColor('#274e13')
      .setRanges([estadoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Cancelado')
      .setBackground('#f4cccc')
      .setFontColor('#7a2e1b')
      .setRanges([estadoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Pendiente')
      .setBackground('#fff2cc')
      .setFontColor('#7f6000')
      .setRanges([estadoRange, pagoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Pagado')
      .setBackground('#d9ead3')
      .setFontColor('#274e13')
      .setRanges([pagoRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo('Exento')
      .setBackground('#cfe2f3')
      .setFontColor('#1155cc')
      .setRanges([pagoRange])
      .build()
  );
  sheet.setConditionalFormatRules(rules);
}
