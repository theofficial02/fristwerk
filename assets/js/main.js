/* ==========================================================================
   Fristwerk – Skripte
   ========================================================================== */

/* ---------- Kauf-Mock ----------
   Es wird nichts bestellt oder verrechnet. Ein Klick auf „Kaufen“ zeigt nur
   einen Hinweis an, den Screenreader über role="status" (aria-live) vorlesen. */
(function () {
  "use strict";

  var status = document.getElementById("kauf-status");
  if (!status) return;

  document.querySelectorAll(".js-kaufen").forEach(function (button) {
    button.addEventListener("click", function () {
      var produkt = button.dataset.produkt;
      var text;

      if (produkt === "Pro") {
        var auswahl = document.querySelector('input[name="pro-zeitraum"]:checked');
        var zeitraum = auswahl ? auswahl.value : "monatlich";
        var preis = zeitraum === "jährlich" ? "39 €/Jahr" : "3,99 €/Monat";
        text = "Pro (" + zeitraum + ", " + preis + ")";
      } else {
        text = "Free (0 €)";
      }

      // Erst leeren, dann neu setzen, damit auch wiederholte Klicks angesagt werden.
      status.textContent = "";
      window.setTimeout(function () {
        status.textContent =
          "Bestellung simuliert: " + text + ". Es wurde nichts bestellt und nichts verrechnet – dies ist ein fiktiver Webshop.";
      }, 100);
    });
  });
})();

/* ---------- Kontaktformular ----------
   Prüft die Pflichtfelder, zeigt Fehler direkt am Feld und in einer
   Zusammenfassung an und setzt den Fokus auf das erste fehlerhafte Feld.
   Es wird nichts versendet. */
(function () {
  "use strict";

  var formular = document.getElementById("kontakt-formular");
  if (!formular) return;

  var zusammenfassung = document.getElementById("fehler-zusammenfassung");
  var liste = document.getElementById("fehler-liste");
  var status = document.getElementById("kontakt-status");

  var regeln = [
    {
      id: "name",
      pruefen: function (wert) {
        return wert ? "" : "Bitte gib deinen Namen ein.";
      }
    },
    {
      id: "email",
      pruefen: function (wert) {
        if (!wert) return "Bitte gib deine E-Mail-Adresse ein.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(wert)) {
          return "Die E-Mail-Adresse ist ungültig. Sie braucht ein @ und eine Domain, z. B. name@beispiel.at.";
        }
        return "";
      }
    },
    {
      id: "nachricht",
      pruefen: function (wert) {
        return wert ? "" : "Bitte schreib eine Nachricht.";
      }
    }
  ];

  function fehlerSetzen(feld, text) {
    var meldung = document.getElementById(feld.id + "-fehler");
    if (text) {
      feld.setAttribute("aria-invalid", "true");
      meldung.textContent = text;
      meldung.hidden = false;
    } else {
      feld.removeAttribute("aria-invalid");
      meldung.textContent = "";
      meldung.hidden = true;
    }
  }

  formular.addEventListener("submit", function (ereignis) {
    ereignis.preventDefault();
    status.textContent = "";
    liste.innerHTML = "";

    var fehler = [];
    regeln.forEach(function (regel) {
      var feld = document.getElementById(regel.id);
      var text = regel.pruefen(feld.value.trim());
      fehlerSetzen(feld, text);
      if (text) fehler.push({ feld: feld, text: text });
    });

    if (fehler.length) {
      fehler.forEach(function (f) {
        var eintrag = document.createElement("li");
        var link = document.createElement("a");
        link.href = "#" + f.feld.id;
        link.textContent = f.text;
        link.addEventListener("click", function (e) {
          e.preventDefault();
          f.feld.focus();
        });
        eintrag.appendChild(link);
        liste.appendChild(eintrag);
      });
      zusammenfassung.hidden = false;
      // Fokus auf das erste fehlerhafte Feld; der Screenreader liest Label und Fehler vor.
      fehler[0].feld.focus();
      return;
    }

    zusammenfassung.hidden = true;
    formular.reset();
    window.setTimeout(function () {
      status.textContent =
        "Danke! Deine Nachricht wurde simuliert – es wurde nichts gesendet, dies ist ein fiktiver Webshop.";
    }, 100);
  });

  // Fehler am Feld verschwinden, sobald die Eingabe korrigiert wurde.
  regeln.forEach(function (regel) {
    var feld = document.getElementById(regel.id);
    feld.addEventListener("blur", function () {
      if (feld.getAttribute("aria-invalid") === "true") {
        fehlerSetzen(feld, regel.pruefen(feld.value.trim()));
      }
    });
  });
})();

/* ---------- Cookie-Banner (Opt-in) ----------
   Ohne Entscheidung ist nur „notwendig“ aktiv. Die Auswahl wird im
   localStorage unter "fristwerk-einwilligung" gespeichert und kann über
   „Cookie-Einstellungen“ im Footer jederzeit geändert werden.
   Ein echter Analysedienst wird in diesem Studienprojekt nie geladen. */
(function () {
  "use strict";

  var SCHLUESSEL = "fristwerk-einwilligung";
  var VERSION = 1;

  var banner = document.getElementById("cookie-banner");
  if (!banner) return;

  var titel = document.getElementById("cookie-titel");
  var details = document.getElementById("cookie-details");
  var analyse = document.getElementById("cookie-analyse");
  var oeffnen = document.getElementById("cookie-einstellungen");

  function lesen() {
    try {
      var wert = JSON.parse(window.localStorage.getItem(SCHLUESSEL));
      return wert && wert.version === VERSION ? wert : null;
    } catch (e) {
      return null;
    }
  }

  function speichern(analyseErlaubt) {
    try {
      window.localStorage.setItem(SCHLUESSEL, JSON.stringify({
        version: VERSION,
        notwendig: true,
        analyse: analyseErlaubt,
        zeitpunkt: new Date().toISOString()
      }));
    } catch (e) {
      // Speichern nicht möglich (z. B. privater Modus): Banner erscheint beim nächsten Besuch erneut.
    }
    schliessen();
  }

  function anzeigen(fokus) {
    var einwilligung = lesen();
    analyse.checked = !!(einwilligung && einwilligung.analyse);
    banner.hidden = false;
    if (fokus) {
      details.open = true;
      titel.focus();
    }
  }

  function schliessen() {
    var hatteFokus = banner.contains(document.activeElement);
    banner.hidden = true;
    details.open = false;
    // Fokus nicht im Nichts verlieren: zurück zum Hauptinhalt.
    if (hatteFokus) document.getElementById("inhalt").focus();
  }

  document.getElementById("cookie-alle").addEventListener("click", function () {
    speichern(true);
  });
  document.getElementById("cookie-notwendig").addEventListener("click", function () {
    speichern(false);
  });
  document.getElementById("cookie-speichern").addEventListener("click", function () {
    speichern(analyse.checked);
  });

  if (oeffnen) {
    oeffnen.hidden = false;
    oeffnen.addEventListener("click", function () {
      anzeigen(true);
    });
  }

  if (!lesen()) anzeigen(false);
})();
