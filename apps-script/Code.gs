/**
 * Hopwarts Check-in · Google Apps Script
 * Primește răspunsurile de pe hopwarts.ionpeblog.ro (doPost) și le scrie în tabul „Check-in” al foii Google.
 * Se pune în foaie (Extensii > Apps Script) și se implementează ca aplicație web: Execută ca Eu, acces Oricine.
 */
const TAB = "Check-in";
const COLOANE = ["trimis","nume","porecla","telefon","cu_cine","ora_sosire","bauturi","bautura_alta","mancare","alergii",
  "rugaminte","propozitie","costum","jocuri","mesaj","casa_palarie","scor_G","scor_S","scor_R","scor_H","raspunsuri_quiz"];

function doGet() {
  // Formularul stă pe hopwarts.ionpeblog.ro; aici doar trimitem vizitatorii acolo.
  return HtmlService.createHtmlOutput('<script>window.top.location.href="https://hopwarts.ionpeblog.ro";</script>' +
    '<a href="https://hopwarts.ionpeblog.ro" target="_top">Hopwarts Check-in</a>')
    .setTitle("Hopwarts Check-in · Revelion 2027");
}

// Apelat din formular prin google.script.run
function salveaza(data) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(TAB);
    if (!sh) {
      sh = ss.insertSheet(TAB);
      sh.appendRow(COLOANE);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, COLOANE.length).setFontWeight("bold").setBackground("#f1e4c3");
    }
    data = data || {};
    data.trimis = new Date();
    // telefonul ca text, ca să nu-și piardă 0-ul din față
    if (data.telefon) data.telefon = "'" + String(data.telefon);
    sh.appendRow(COLOANE.map(function (c) { return data[c] === undefined ? "" : data[c]; }));
    return "ok";
  } finally {
    lock.releaseLock();
  }
}

// Formularul trimite aici (CONFIG.SCRIPT_URL din index.html)
function doPost(e) {
  salveaza(JSON.parse(e.postData.contents));
  return ContentService.createTextOutput("ok");
}
