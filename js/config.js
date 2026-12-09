/*
 * Einstellungen für den Betrieb. Im Repo stehen die Vorgaben für die lokale Nutzung; wer die App
 * ausliefert, ersetzt diese Datei.
 *
 *   parentOrigin  Herkunft der Seite, die die App einbettet und den Abgleich übernimmt,
 *                 etwa 'https://beispiel.de'. Leer: kein Abgleich, die App speichert nur im Browser.
 *   embedOnly     true: Auf einer ausgelieferten Adresse startet die App nur eingebettet und zeigt
 *                 direkt aufgerufen einen Hinweis. Lokal (Datei, localhost) läuft sie immer allein.
 */
window.VokabelConfig = {
  parentOrigin: '',
  embedOnly: false,
};
