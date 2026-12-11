/**
 * Hopwarts Check-in · Google Apps Script
 * Servește formularul (fișierul HTML „Index”) și scrie fiecare răspuns în tabul „Check-in” al foii Google.
 * Pașii de instalare sunt în CITESTE-MA.md.
 */
const TAB = "Check-in";
const COLOANE = ["trimis","nume","porecla","telefon","cu_cine","ora_sosire","bauturi","bautura_alta","mancare","alergii",
  "rugaminte","propozitie","costum","jocuri","mesaj","casa_palarie","scor_G","scor_S","scor_R","scor_H","raspunsuri_quiz"];

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("Hopwarts Check-in · Revelion 2027")
    .addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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

// Variantă pentru când formularul e găzduit în altă parte (CONFIG.SCRIPT_URL)
function doPost(e) {
  salveaza(JSON.parse(e.postData.contents));
  return ContentService.createTextOutput("ok");
}
