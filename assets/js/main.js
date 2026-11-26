/* Fristwerk – Kauf-Mock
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
