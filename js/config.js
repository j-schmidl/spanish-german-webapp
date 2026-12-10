/*
 * Einstellungen für den Betrieb. Im Repo stehen die Vorgaben für die lokale Nutzung; wer die App
 * ausliefert, ersetzt diese Datei.
 *
 *   parentOrigin  Herkunft der Seite, die die App nach der Anmeldung einbettet und den Abgleich
 *                 übernimmt, genau so, wie der Browser sie meldet: etwa 'https://beispiel.de', ohne
 *                 Pfad und ohne Schrägstrich am Ende.
 *                 Eigene Vokabeln eintragen, ändern, löschen und einlesen geht nur eingebettet in
 *                 diese Seite, also angemeldet. Allein aufgerufen kann man nur lernen.
 *                 Leer: Es gibt keine Anmeldung. Man kann nur lernen, der Lernstand bleibt im Browser.
 *   loginUrl      Ziel des Links „Anmelden“, wenn die App allein aufgerufen wird. Leer: parentOrigin.
 *                 Sind beide leer, fehlt der Link.
 *   translateLanguages
 *                 Sprachen, für die die einbettende Seite fehlende Seiten eigener Vokabeln übersetzt
 *                 (Nachrichten im Kopf von js/translate.js). Fehlt die Angabe: ['es']. Leer: keine
 *                 Übersetzung. Ohne Anmeldung wird nie übersetzt.
 */
window.VokabelConfig = {
  parentOrigin: '',
  loginUrl: '',
  translateLanguages: ['es'],
};
