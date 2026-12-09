/*
 * Einstellungen für den Betrieb. Im Repo stehen die Vorgaben für die lokale Nutzung; wer die App
 * ausliefert, ersetzt diese Datei.
 *
 *   parentOrigin  Herkunft der Seite, die die App nach der Anmeldung einbettet und den Abgleich
 *                 übernimmt, genau so, wie der Browser sie meldet: etwa 'https://beispiel.de', ohne
 *                 Pfad und ohne Schrägstrich am Ende.
 *                 Leer: Es gibt keine Anmeldung. Die App speichert nur im Browser, alles ist frei.
 *                 Gesetzt: Allein aufgerufen kann man nur lernen. Eigene Vokabeln eintragen, ändern,
 *                 löschen und einlesen geht nur eingebettet, also angemeldet.
 *   loginUrl      Ziel des Links „Anmelden“, wenn die App allein aufgerufen wird. Leer: parentOrigin.
 */
window.VokabelConfig = {
  parentOrigin: '',
  loginUrl: '',
};
