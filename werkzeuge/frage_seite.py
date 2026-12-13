#!/usr/bin/env python3
# Erzeugt „Frag den Grow-Rechner“: frage.html und en/ask.html (Logik: frage.js, KI: ki-worker/src/frage.ts)
# Aufruf aus dem Projektordner: python3 werkzeuge/frage_seite.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

STIL = """
    <style>
      #frageBox{padding-bottom:1rem}
      .fr-verlauf{display:flex;flex-direction:column;gap:.7rem;margin:.4rem 0 1rem;min-height:2rem}
      .fr-blase{max-width:88%;padding:.75rem 1rem;border-radius:16px;line-height:1.5;font-size:1rem}
      .fr-blase p{margin:0 0 .6rem}.fr-blase p:last-child{margin:0}
      .fr-frage{align-self:flex-end;background:var(--accent);color:#0b120d;border-bottom-right-radius:4px;font-weight:600}
      .fr-antwort{align-self:flex-start;background:var(--card2,#18261c);border:1px solid var(--border);border-bottom-left-radius:4px}
      .fr-fehler{border-color:#e07a4f}
      .fr-chips{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.7rem}
      .fr-chip{display:inline-block;padding:.35rem .7rem;border-radius:999px;border:1px solid var(--accent);font-size:.88rem;font-weight:700;text-decoration:none}
      .fr-form{display:flex;gap:.5rem;align-items:flex-end}
      .fr-form textarea{flex:1;min-height:3rem;max-height:9rem;resize:vertical;font:inherit}
      .fr-form button{flex:none}
      .fr-beispiele{display:flex;flex-wrap:wrap;gap:.4rem;margin:.2rem 0 .9rem}
      .fr-beispiele button{font-size:.85rem;padding:.4rem .7rem;border-radius:999px;background:none;border:1px solid var(--border);color:var(--text);cursor:pointer}
      .fr-punkte{display:inline-flex;gap:3px;vertical-align:middle}
      .fr-punkte i{width:6px;height:6px;border-radius:50%;background:var(--accent);animation:frPunkt 1s infinite ease-in-out}
      .fr-punkte i:nth-child(2){animation-delay:.15s}.fr-punkte i:nth-child(3){animation-delay:.3s}
      @keyframes frPunkt{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
    </style>"""


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    bsp = [("Welche Luftfeuchte brauche ich in der Blüte?", "What humidity do I need in flower?"),
           ("Wie oft soll ich in Woche 3 gießen?", "How often should I water in week 3?"),
           ("Meine unteren Blätter werden gelb. Was tun?", "My lower leaves are turning yellow. What now?"),
           ("Welche Lampe für ein 80×80 Zelt?", "Which light for a 2.6×2.6 ft tent?")]
    return STIL + f'''
    <section class="card" id="frageBox">
      <div class="fr-beispiele" aria-label="{t("Beispielfragen", "Example questions")}">{"".join(f'<button type="button" data-beispiel>{e if en else d}</button>' for d, e in bsp)}</div>
      <div class="fr-verlauf" id="frageVerlauf" aria-live="polite"></div>
      <form class="fr-form" id="frageForm">
        <textarea id="frageFeld" maxlength="600" rows="2" placeholder="{t("Deine Grow-Frage …", "Your grow question …")}" aria-label="{t("Deine Frage", "Your question")}"></textarea>
        <button type="submit" id="frageSenden">{t("Fragen", "Ask")}</button>
      </form>
      <p class="ideal" id="frageInfo" aria-live="polite" style="text-align:left;margin:.5rem 0 0"></p>
      <p class="ideal" style="text-align:left;font-size:.82rem;margin:.6rem 0 0">{t("Antworten kommen von einer KI und sind Richtwerte, keine Garantie. Deine Frage wird zur Beantwortung an Anthropic übertragen und nicht gespeichert. Bitte keine persönlichen Daten eingeben.", "Answers come from an AI and are guidelines, not guarantees. Your question is sent to Anthropic to answer it and is not stored. Please don't enter personal data.")} <a href="{t("datenschutz.html#ki-frage", "privacy.html#ai-question")}">{t("Datenschutz", "Privacy")}</a></p>
    </section>
    <script src="{p}frage.js?v=1"></script>'''


SEITEN = [
    dict(datei="frage.html", lang="de", gegenstueck="en/ask.html", bild="index", og_typ="website",
         titel="Frag den Grow-Rechner: KI beantwortet deine Grow-Frage",
         beschreibung="Stell deine Frage zum Eigenanbau: Licht, Klima, Gießen, Dünger, Mängel, Ernte. Die KI antwortet kurz mit Richtwerten und zeigt dir den passenden Rechner. Kostenlos, ohne Anmeldung.",
         h1="Frag den Grow-Rechner", intro="Deine Frage zum Grow, kurz beantwortet, mit Richtwerten und dem passenden Rechner. Bis zu 10 Fragen am Tag, kostenlos und ohne Anmeldung.",
         inhalt=inhalt(False),
         links=[("diagnose.html", "Mangel-Diagnose", "Symptome anklicken oder Foto hochladen."), ("heute.html", "Grow-Guide heute", "Was heute in deinem Grow ansteht."), ("ratgeber.html", "Ratgeber", "Ausführliche Antworten zum Nachlesen.")],
         faq=[("Wer beantwortet die Fragen?", "Eine KI (Claude von Anthropic). Sie kennt die Inhalte und Rechner dieser Seite und gibt gängige Richtwerte für Einsteiger. Schau trotzdem immer zuerst auf deine Pflanze."),
              ("Werden meine Fragen gespeichert?", "Nein. Die Frage wird nur zur Beantwortung übertragen. Für das Tageslimit speichern wir höchstens zwei Tage einen Zähler mit einem nicht umkehrbaren Kürzel deiner IP-Adresse."),
              ("Worauf antwortet die KI nicht?", "Nur Anbau-Themen. Zu Konsum, Dosierung, Wirkung, Medizin oder Bezugsquellen für Samen gibt es keine Antwort.")]),
    dict(datei="en/ask.html", lang="en", gegenstueck="frage.html", bild="en-index", og_typ="website",
         titel="Ask the Grow Calculator: AI Answers Your Grow Question",
         beschreibung="Ask your home growing question: light, climate, watering, nutrients, deficiencies, harvest. The AI answers briefly with guideline values and shows you the right calculator. Free, no sign-up.",
         h1="Ask the Grow Calculator", intro="Your grow question, answered briefly, with guideline values and the right calculator. Up to 10 questions a day, free and without sign-up.",
         inhalt=inhalt(True),
         links=[("diagnosis.html", "Deficiency diagnosis", "Click symptoms or upload a photo."), ("today.html", "Grow Guide today", "What's due in your grow today."), ("guides.html", "Guides", "Detailed answers to read.")],
         faq=[("Who answers the questions?", "An AI (Claude by Anthropic). It knows the content and calculators of this site and gives common beginner guidelines. Always look at your plant first."),
              ("Are my questions stored?", "No. Your question is only sent to answer it. For the daily limit a counter with a non-reversible hash of your IP address is kept for at most two days."),
              ("What won't the AI answer?", "Only growing topics. No answers on consumption, dosing, effects, medical use or where to get seeds.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
