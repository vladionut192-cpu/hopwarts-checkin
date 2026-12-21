/**
 * Hopwarts Check-in · Google Apps Script
 * Primește răspunsurile de pe hopwarts.ionpeblog.ro (doPost) și le scrie în tabul „Check-in” al foii Google.
 * Se pune în foaie (Extensii > Apps Script) și se implementează ca aplicație web: Execută ca Eu, acces Oricine.
 */
const TAB = "Check-in";
const COLOANE = ["trimis","nume","porecla","telefon","email","ora_sosire","bauturi","bautura_alta","mancare","alergii",
  "rugaminte","propozitie","costum","jocuri","mesaj","casa_palarie","scor_G","scor_S","scor_R","scor_H","raspunsuri_quiz"];

function doGet() {
  // Formularul stă pe hopwarts.ionpeblog.ro; aici doar trimitem vizitatorii acolo.
  return HtmlService.createHtmlOutput('<script>window.top.location.href="https://hopwarts.ionpeblog.ro";</script>' +
    '<a href="https://hopwarts.ionpeblog.ro" target="_top">Hopwarts Check-in</a>')
    .setTitle("Hopwarts Check-in · Revelion 2027");
}

// Înscrieri închise. Nu scriem în foaie nici din formulare deja deschise.
function salveaza() {
  throw new Error("Lista pentru Revelion s-a închis.");
}

function doPost() {
  return ContentService.createTextOutput(JSON.stringify({
    ok: false, closed: true, message: "Lista pentru Revelion s-a închis."
  })).setMimeType(ContentService.MimeType.JSON);
}
