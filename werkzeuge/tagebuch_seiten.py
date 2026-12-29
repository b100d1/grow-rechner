#!/usr/bin/env python3
# Erzeugt tagebuch.html (DE) und en/diary.html (EN). Logik in tagebuch.js.
# Aufruf aus dem Projektordner: python3 werkzeuge/tagebuch_seiten.py
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg class="marke-zeichen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.6 19.2C9.6 19.4 5.8 15.6 5.4 9.6c6-.3 9.8 3.6 10.2 9.6z" fill="currentColor"/><path d="M16.4 16.6c1-6.4 5.6-9.9 11.6-9.6-.4 6.4-5 9.9-11.6 9.6z" fill="currentColor" opacity=".7"/><path d="M10.5 28.2c3.6-1.3 7.4-1.3 11 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".55"/></svg>'

S = {
 "de": dict(datei="tagebuch.html", p="", lang="de", gegen="en/diary.html", marke="Grow-Rechner",
   titel="Grow-Tagebuch: Werte, Fotos und Verlauf | Grow-Rechner",
   desc="Kostenloses Grow-Tagebuch: mehrere Grows anlegen, eigene Zielwerte pro Genetik, Temperatur, Luftfeuchte, VPD, EC, pH und PPFD als Verlauf, Runs vergleichen, Fotos. Alles bleibt auf deinem Handy.",
   h1="Grow-Tagebuch", sub="Halte fest, was deine Pflanzen wirklich brauchen: Werte und Fotos pro Grow, eigene Zielwerte pro Genetik und der Vergleich mit deinen letzten Runs.",
   leer_h="Noch kein Grow angelegt", leer_p="Leg deinen ersten Grow an. Alles, was du einträgst, bleibt nur in diesem Browser auf deinem Gerät.", leer_k="+ Ersten Grow anlegen",
   k_grow="Dein Grow", l_name="Name", l_genetik="Genetik / Pheno", ph_genetik="z. B. Gelato #2", l_medium="Medium", m=[("erde","Erde"),("coco","Coco"),("hydro","Hydro / DWC"),("living","Living Soil")],
   l_start="Start (Keimung / Steckling)", l_bluete="Blüte ab Tag", l_notiz="Notizen zum Grow", loeschen="Grow löschen",
   k_ziel="Zielwerte", ziel_info="Trag ein, welche Werte für diese Genetik gut funktionieren. Die Einträge werden dann farbig geprüft und die Kurve zeigt deinen Zielbereich.",
   phasen=[("veg","Wachstum"),("bluete","Blüte")], felder=[("ec","EC"),("ph","pH"),("vpd","VPD (kPa)"),("ppfd","PPFD"),("temp","Temp (°C)"),("rf","Luftfeuchte (%)")], von="von", bis="bis",
   k_eintrag="Neuer Eintrag", l_datum="Datum", l_temp="Temperatur (°C)", l_rf="Luftfeuchte (%)", l_versatz="Blatt kühler um (°C)", l_vpd="VPD", l_ec="EC (mS/cm)", l_ph="pH", l_ppfd="PPFD (µmol/m²/s)", l_wasser="Gegossen (Liter)",
   l_eintragnotiz="Notiz", ph_notiz="z. B. auf 12/12 umgestellt, Pflanze 2 hochgebunden, leichte Krallen an den Blättern …", l_foto="📷 Foto hinzufügen", speichern="+ Eintrag speichern",
   k_verlauf="Verlauf", l_vergleich="Vergleichen mit",
   k_liste="Einträge", k_sicher="Sichern & übertragen",
   sicher_p="Deine Daten liegen nur in diesem Browser. Mach ab und zu eine Sicherung, vor allem vor einem Handywechsel oder wenn du den Browserverlauf löschst. Hier sicherst du nur das Tagebuch. Alles auf einmal, auch Grow-Plan, Vorrat und Einstellungen: <a href=\"datensicherung.html\">Datensicherung</a>.",
   export="⬇ Sicherung herunterladen", export_fotos="mit Fotos (größere Datei)", import_="⬆ Sicherung laden", csv="⬇ Als Tabelle (CSV) exportieren",
   k_ctrl="📥 Messdaten vom Controller", ctrl_p="Du hast einen Controller mit App, z. B. VIVOSUN GrowHub? Exportier die Messdaten als CSV-Datei und lad sie hier hoch. Daraus werden Tageswerte für Temperatur, Luftfeuchte und VPD in deinem Grow, mit Minimum und Maximum. Die Datei bleibt auf deinem Gerät.",
   ctrl_knopf="📥 CSV-Datei wählen", ctrl_sensor="Welcher Sensor hängt im Zelt?", ctrl_ok="Übernehmen",
   erkl="""
      <h2>Warum ein eigenes Tagebuch?</h2>
      <p>Herstellerschemata und Richtwerte sind ein guter Start, aber jede Genetik und jeder Pheno reagiert anders. Wer festhält, bei welchen Werten die Pflanzen gut liefen, hat beim nächsten Run seine eigenen, erprobten Zielwerte. Genau dafür ist dieses Tagebuch gedacht.</p>
      <h2>Deine Daten bleiben bei dir</h2>
      <p>Es gibt kein Konto und keinen Server. Einträge und Zielwerte liegen im Speicher deines Browsers, Fotos werden verkleinert ebenfalls nur dort abgelegt. Mit der Sicherung nimmst du alles auf ein neues Gerät mit.</p>""",
   faq=[("Wo werden meine Daten gespeichert?", "Nur in deinem Browser auf diesem Gerät. Es gibt keinen Server und kein Konto. Mit „Sicherung herunterladen“ kannst du alles als Datei speichern und auf einem anderen Gerät wieder laden."),
        ("Was bringen Zielwerte pro Genetik?", "Du trägst für eine Genetik ein, welche EC-, pH-, VPD- und PPFD-Werte bei dir gut funktioniert haben. Jeder neue Grow mit dieser Genetik nutzt sie automatisch, Einträge außerhalb werden markiert und die Kurve zeigt den Bereich."),
        ("Kann ich zwei Grows vergleichen?", "Ja. Im Verlauf wählst du einen zweiten Grow aus. Beide Kurven liegen dann übereinander, gezählt ab dem Starttag, sodass du gleiche Phasen direkt vergleichen kannst.")],
   footer='<a href="./">← Alle Rechner</a> · <a href="mein-grow.html">Mein Grow</a><br><br>Grow-Rechner – Informationen für den legalen Eigenanbau gemäß Konsumcannabisgesetz (KCanG), ab 18 Jahren.<br>Alle Angaben ohne Gewähr.<br><br><a href="impressum.html">Impressum</a> · <a href="datenschutz.html">Datenschutz</a> · <a href="ueber-mich.html">Über mich</a>'),
 "en": dict(datei="en/diary.html", p="../", lang="en", gegen="tagebuch.html", marke="Grow Calculator",
   titel="Grow Diary: Values, Photos and Trends | Grow Calculator",
   desc="Free grow diary: track several grows, your own targets per strain, temperature, humidity, VPD, EC, pH and PPFD over time, compare runs, add photos. Everything stays on your phone.",
   h1="Grow diary", sub="Record what your plants really need: values and photos per grow, your own targets per strain, and a comparison with your previous runs.",
   leer_h="No grow yet", leer_p="Create your first grow. Everything you enter stays only in this browser on your device.", leer_k="+ Create first grow",
   k_grow="Your grow", l_name="Name", l_genetik="Strain / pheno", ph_genetik="e.g. Gelato #2", l_medium="Medium", m=[("erde","Soil"),("coco","Coco"),("hydro","Hydro / DWC"),("living","Living soil")],
   l_start="Start (germination / clone)", l_bluete="Flower from day", l_notiz="Notes on this grow", loeschen="Delete grow",
   k_ziel="Targets", ziel_info="Enter the values that work well for this strain. Entries are then checked and the chart shows your target range.",
   phasen=[("veg","Veg"),("bluete","Flower")], felder=[("ec","EC"),("ph","pH"),("vpd","VPD (kPa)"),("ppfd","PPFD"),("temp","Temp (°C)"),("rf","Humidity (%)")], von="from", bis="to",
   k_eintrag="New entry", l_datum="Date", l_temp="Temperature (°C)", l_rf="Humidity (%)", l_versatz="Leaf cooler by (°C)", l_vpd="VPD", l_ec="EC (mS/cm)", l_ph="pH", l_ppfd="PPFD (µmol/m²/s)", l_wasser="Watered (liters)",
   l_eintragnotiz="Note", ph_notiz="e.g. switched to 12/12, tied down plant 2, slight clawing …", l_foto="📷 Add photo", speichern="+ Save entry",
   k_verlauf="Trend", l_vergleich="Compare with",
   k_liste="Entries", k_sicher="Back up & transfer",
   sicher_p="Your data lives only in this browser. Make a backup now and then, especially before switching phones or clearing your browser data. This saves the diary only. Everything at once, including grow plan, stock and settings: <a href=\"backup.html\">Backup</a>.",
   export="⬇ Download backup", export_fotos="include photos (larger file)", import_="⬆ Load backup", csv="⬇ Export as table (CSV)",
   k_ctrl="📥 Sensor data from your controller", ctrl_p="Got a controller with an app, e.g. VIVOSUN GrowHub? Export the sensor data as a CSV file and upload it here. It becomes daily values for temperature, humidity and VPD in your grow, with minimum and maximum. The file stays on your device.",
   ctrl_knopf="📥 Choose CSV file", ctrl_sensor="Which sensor is inside the tent?", ctrl_ok="Import",
   erkl="""
      <h2>Why your own diary?</h2>
      <p>Feeding charts and guidelines are a good start, but every strain and pheno reacts differently. If you record which values worked, your next run starts from your own proven targets. That's what this diary is for.</p>
      <h2>Your data stays with you</h2>
      <p>No account, no server. Entries and targets are stored in your browser, photos are resized and kept there too. Use the backup to move everything to a new device.</p>""",
   faq=[("Where is my data stored?", "Only in your browser on this device. There is no server and no account. Use “Download backup” to save everything as a file and load it on another device."),
        ("What are targets per strain for?", "You enter the EC, pH, VPD and PPFD values that worked for a strain. Every new grow with that strain uses them automatically, entries outside are highlighted and the chart shows the range."),
        ("Can I compare two grows?", "Yes. Pick a second grow in the trend view. Both curves are shown on top of each other, counted from day one, so you can compare the same stages directly.")],
   footer='<a href="./">← All calculators</a> · <a href="my-grow.html">My Grow</a><br><br>For adults only. Only grow where home cultivation is legal where you live. All information without guarantee.<br><br><a href="../impressum.html">Imprint</a> (German) · <a href="privacy.html">Privacy policy</a> · <a href="about.html">About</a>'),
}

TX = {'de': {'k_gen': 'Genetik-Bibliothek & Stammbaum', 'gen_p': 'Leg deine Sorten, ausgewählten Phenos, Mutterpflanzen und eigenen Kreuzungen an. So siehst du später über mehrere Generationen, woher ein Strain kommt und welche Grows daraus entstanden sind.', 'g_name': 'Name', 'g_ph': 'z. B. Gelato #2 Mutter', 'g_art': 'Art', 'g_vater': 'Vater (♂)', 'g_gen': 'Generation', 'g_herkunft': 'Herkunft', 'g_herkunft_ph': 'z. B. Samenbank, Freund, eigener Pollen', 'g_datum': 'Datum (Keimung / Bestäubung)', 'g_notiz': 'Notiz', 'g_notiz_ph': 'z. B. kompakt, terpenreich, früh fertig, Keeper', 'g_speichern': 'Genetik speichern', 'g_abbrechen': 'Abbrechen', 'g_baum': 'Stammbaum', 'g_kinder': 'Nachkommen', 'g_grows': 'Grows mit dieser Genetik', 'g_bearb': 'Bearbeiten', 'g_nach': '+ Nachkomme / Kreuzung', 'g_loesch': 'Löschen', 'g_mutterbox': 'Stecklinge dieser Mutterpflanze', 'st_anzahl': 'Anzahl', 'st_notiz': 'Notiz', 'st_speichern': '+ Stecklinge eintragen', 'st_grow': '🌱 Grow aus Steckling starten', 'g_hinweis': 'Hinweis: Mutterpflanzen zählen zu den erlaubten Pflanzen. Im privaten Eigenanbau sind das nach KCanG höchstens drei pro volljähriger Person.'}, 'en': {'k_gen': 'Strain library & family tree', 'gen_p': 'Add your strains, selected phenos, mother plants and your own crosses. Later you can see across several generations where a strain comes from and which grows came out of it.', 'g_name': 'Name', 'g_ph': 'e.g. Gelato #2 mother', 'g_art': 'Type', 'g_vater': 'Father (♂)', 'g_gen': 'Generation', 'g_herkunft': 'Source', 'g_herkunft_ph': 'e.g. seed bank, friend, own pollen', 'g_datum': 'Date (germination / pollination)', 'g_notiz': 'Note', 'g_notiz_ph': 'e.g. compact, terpy, finishes early, keeper', 'g_speichern': 'Save strain', 'g_abbrechen': 'Cancel', 'g_baum': 'Family tree', 'g_kinder': 'Offspring', 'g_grows': 'Grows with this strain', 'g_bearb': 'Edit', 'g_nach': '+ Offspring / cross', 'g_loesch': 'Delete', 'g_mutterbox': 'Cuttings from this mother', 'st_anzahl': 'Number', 'st_notiz': 'Note', 'st_speichern': '+ Log cuttings', 'st_grow': '🌱 Start grow from clone', 'g_hinweis': 'Note: mother plants count towards your plant limit. Check the rules where you live.'}}
TX["de"].update(lex_l="Bekannte Sorte aus dem Lexikon übernehmen", lex_ph="z. B. Gelato, Wedding Cake, OG Kush …", lex_k="Stammbaum übernehmen", lex_link="Im Sorten-Lexikon ansehen →",
  lex_hinweis='Über 100 Sorten und Landrassen mit Abstammung, siehe <a href="sorten.html">Sorten-Lexikon</a>. Vorfahren, die du schon angelegt hast, werden wiederverwendet.', lex_meine="Deine Genetiken")
TX["en"].update(lex_l="Add a known strain from the library", lex_ph="e.g. Gelato, Wedding Cake, OG Kush …", lex_k="Add family tree", lex_link="View in strain library →",
  lex_hinweis='Over 100 strains and landraces with lineage, see the <a href="strains.html">strain library</a>. Ancestors you already have are reused.', lex_meine="Your strains")
TX["de"].update(tl_h="Grow teilen", tl_p="Zeig deinen Grow in deiner Story, in der WhatsApp-Gruppe oder deinem Verein: als Bild oder als Link, unter dem jeder Verlauf, Werte und Stammbaum ansehen kann. Ohne Anmeldung.",
  tl_notizen="Notizen mitteilen", tl_stamm="Stammbaum mitteilen", tl_link="🔗 Link erstellen", tl_bild="📷 Als Bild teilen", tl_kopieren="Link kopieren", tl_ansehen="Ansehen →",
  tl_hinweis="Die Daten stecken nur im Link selbst, nichts wird auf einem Server gespeichert. Fotos sind im Link nicht enthalten, nur im Bild. Wer den Link hat, kann den Grow sehen.")
TX["en"].update(tl_h="Share your grow", tl_p="Show your grow in your story, a group chat or your club: as an image or as a link where anyone can view trends, values and family tree. No sign-up.",
  tl_notizen="Include notes", tl_stamm="Include family tree", tl_link="🔗 Create link", tl_bild="📷 Share as image", tl_kopieren="Copy link", tl_ansehen="View →",
  tl_hinweis="The data lives only inside the link, nothing is stored on a server. Photos are not part of the link, only of the image. Anyone with the link can see the grow.")
for _l in S: S[_l].update(TX[_l])
S["de"]["faq"].append(("Wie funktioniert der Stammbaum?", "In der Genetik-Bibliothek legst du Sorten, ausgewählte Phenos, Mutterpflanzen und eigene Kreuzungen an und gibst jeweils an, wovon sie abstammen. Bei einer Kreuzung wählst du Mutter und Vater sowie die Generation (F1, F2, S1, BX …). Der Stammbaum zeigt dann alle Vorfahren über mehrere Generationen, dazu die Nachkommen und alle Grows mit dieser Genetik."))
S["en"]["faq"].append(("How does the family tree work?", "In the strain library you add strains, selected phenos, mother plants and your own crosses, each with what it comes from. For a cross you pick mother, father and generation (F1, F2, S1, BX …). The family tree then shows all ancestors across several generations, plus offspring and every grow with that strain."))

# Battle-Modus (nur Deutsch, der Battle ist nur für Deutschland): battle-kern.js, battle.js, battle.css
BATTLE_KARTE = '<section class="card nur-grow" id="battleKarte" data-reiter="heute" hidden></section>\n\n    '
BATTLE_JS = '<script src="battle-kern.js?v=6"></script>\n  <script src="battle.js?v=5"></script>\n  '
BATTLE_CSS = '\n  <link rel="stylesheet" href="battle.css?v=5">'

def seite(s):
    p = s["p"]; en = s["lang"] == "en"
    url = f"https://grow-rechner.com/{s['datei']}"
    ziele = "".join(f'<tr><th>{n}</th>' + "".join(f'<td><input type="number" step="any" inputmode="decimal" data-ziel="{ph}.{k}.0" placeholder="{s["von"]}" aria-label="{n} {pn} {s["von"]}"><input type="number" step="any" inputmode="decimal" data-ziel="{ph}.{k}.1" placeholder="{s["bis"]}" aria-label="{n} {pn} {s["bis"]}"></td>' for ph, pn in s["phasen"]) + '</tr>' for k, n in s["felder"])
    zielkopf = "<tr><th></th>" + "".join(f"<th>{pn}</th>" for _, pn in s["phasen"]) + "</tr>"
    medien = "".join(f'<option value="{k}">{n}</option>' for k, n in s["m"])
    arten = [("sorte", "Sorte / Samen", "Strain / seeds"), ("pheno", "Ausgewählter Pheno", "Selected pheno"), ("mutter", "Mutterpflanze", "Mother plant"), ("kreuzung", "Eigene Kreuzung", "Own cross")]
    gen_arten = "".join(f'<option value="{k}">{e if en else d}</option>' for k, d, e in arten)
    gen_gens = "".join(f'<option>{g}</option>' for g in ["F1", "F2", "F3", "S1", "S2", "BX1", "BX2", "IBL"])
    faq_html = "".join(f"\n      <details><summary>{q}</summary><p>{a}</p></details>" for q, a in s["faq"])
    ld = json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in s["faq"]]}, ensure_ascii=False, indent=2)
    return f'''<!DOCTYPE html>
<!-- GROW-RECHNER – Grow-Tagebuch (erzeugt mit werkzeuge/tagebuch_seiten.py – dort ändern; Logik in tagebuch.js) -->
<html lang="{s["lang"]}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{s["titel"]}</title>
  <meta name="description" content="{s["desc"]}">
  <link rel="canonical" href="{url}">
  <link rel="alternate" hreflang="de" href="https://grow-rechner.com/tagebuch.html">
  <link rel="alternate" hreflang="en" href="https://grow-rechner.com/en/diary.html">
  <meta property="og:type" content="website">
  <meta property="og:title" content="{s["titel"]}">
  <meta property="og:description" content="{s["desc"]}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="https://grow-rechner.com/vorschau/{"en-index" if en else "index"}.jpg?v=4">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="{p}style.css?v=35">
  <link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
  <link rel="manifest" href="{p}manifest.webmanifest">
  <meta name="theme-color" content="#2f5e3b">{'' if en else BATTLE_CSS}
</head>
<body>
  <nav class="kopfleiste" aria-label="{"Main" if en else "Hauptmenü"}">
    <a class="marke" href="./">{LOGO}<span>{s["marke"]}</span></a>
    <div class="nav-links sprache"><a href="{"my-grow.html" if en else "mein-grow.html"}">{"My Grow" if en else "Mein Grow"}</a><a class="sprache-link" href="{p + s["gegen"] if en else s["gegen"]}" hreflang="{"de" if en else "en"}" lang="{"de" if en else "en"}">{"Deutsch" if en else "English"}</a></div>
  </nav>
  <header>
    <h1>{s["h1"]}</h1>
    <p>{s["sub"]}</p>
  </header>

  <main>
    <div class="tb-grows" id="growListe"></div>
    <p class="nur-grow" style="margin:-.3rem 0 1rem;font-size:.9rem;display:flex;gap:1rem;flex-wrap:wrap"><a href="{"today.html" if en else "heute.html"}#ggVerwalten">🏁 {"End grow" if en else "Grow beenden"}</a><a href="{"start-grow.html" if en else "grow-starten.html"}?aendern">✏️ {"Change details" if en else "Angaben ändern"}</a></p>

    <section class="card" id="leer" hidden>
      <h2>{s["leer_h"]}</h2>
      <p>{s["leer_p"]}</p>
      <p style="margin-bottom:0"><button type="button" class="teilen-knopf" id="ersterGrow">{s["leer_k"]}</button></p>
    </section>

    <section class="card nur-grow" data-reiter="technik">
      <h2>{s["k_grow"]} <small class="ideal" id="growStand" style="font-size:.9rem;font-weight:600"></small></h2>
      <div class="eingaben">
        <div><label for="gName">{s["l_name"]}</label><input id="gName" type="text" maxlength="60"></div>
        <div><label for="gGenetik">{s["l_genetik"]}</label><input id="gGenetik" type="text" maxlength="60" list="genetikListe" placeholder="{s["ph_genetik"]}"><datalist id="genetikListe"></datalist></div>
        <div><label for="gMedium">{s["l_medium"]}</label><select id="gMedium" class="kein-segment">{medien}</select></div>
        <div><label for="gStart">{s["l_start"]}</label><input id="gStart" type="date"></div>
        <div><label for="gBluete">{s["l_bluete"]}</label><input id="gBluete" type="number" min="1" max="200" step="1" placeholder="{"z. B. 29" if not en else "e.g. 29"}"></div>
        <div><label for="gErtrag">{"Yield (dry, g)" if en else "Ertrag (trocken, g)"}</label><input id="gErtrag" type="number" inputmode="decimal" min="0" max="5000" step="1" placeholder="{"after harvest" if en else "nach der Ernte"}"></div>
        <div style="grid-column:1 / -1"><label for="gNotiz">{s["l_notiz"]}</label><textarea id="gNotiz" rows="2" maxlength="2000"></textarea></div>
      </div>
      <details class="tb-ziele" style="margin-top:1rem">
        <summary><b id="zielTitel">{s["k_ziel"]}</b></summary>
        <p class="ideal">{s["ziel_info"]}</p>
        <div id="zielFelder"><div class="tabelle-wrapper"><table class="info-tabelle tb-zieltabelle">{zielkopf}{ziele}</table></div>
        <p class="ideal" id="zielInfo" style="font-size:.85rem"></p></div>
      </details>
      <p style="margin:1rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><a class="teilen-knopf" href="{"today.html" if en else "heute.html"}#ggVerwalten">🏁 {"End grow (harvested or cancelled)" if en else "Grow beenden (geerntet oder abgebrochen)"}</a> <button type="button" class="zuruecksetzen" id="gLoeschen">🗑 {s["loeschen"]}</button></p>
    </section>

    {'' if en else BATTLE_KARTE}<section class="card nur-grow" data-reiter="heute">
      <h2>{s["k_eintrag"]} <small class="ideal" id="ePhase" style="font-size:.9rem;font-weight:600"></small></h2>
      <div class="eingaben tb-form">
        <div><label for="eDatum">{s["l_datum"]}</label><input id="eDatum" type="date"></div>
        <div><label for="eWasser">{s["l_wasser"]}</label><input id="eWasser" type="number" step="0.1" inputmode="decimal"></div>
        <div><label for="eTemp">{s["l_temp"]}</label><input id="eTemp" type="number" step="0.1" inputmode="decimal"></div>
        <div><label for="eRf">{s["l_rf"]}</label><input id="eRf" type="number" step="1" inputmode="decimal"></div>
        <div><label for="eEc">{s["l_ec"]}</label><input id="eEc" type="number" step="0.1" inputmode="decimal"></div>
        <div><label for="ePh">{s["l_ph"]}</label><input id="ePh" type="number" step="0.1" inputmode="decimal"></div>
        <div class="tb-voll"><span class="tb-vpd-zeile">{s["l_vpd"]}: <b class="tb-vpd" id="eVpd">–</b></span></div>
        <div id="ePflanzeBox" class="tb-voll" hidden><label for="ePflanze">{"Plant" if en else "Pflanze"}</label><select id="ePflanze" class="kein-segment"></select></div>
        <div class="tb-voll"><label for="eNotiz">{s["l_eintragnotiz"]}</label><textarea id="eNotiz" rows="3" maxlength="2000" placeholder="{s["ph_notiz"]}"></textarea></div>
        <details class="tb-voll tb-mehr"><summary>{"More values: leaf temperature, PPFD" if en else "Mehr Werte: Blatt-Temperatur, PPFD"}</summary>
          <div class="tb-form" style="margin-top:.7rem">
            <div><label for="eVersatz">{s["l_versatz"]}</label><input id="eVersatz" type="number" step="0.5" value="2" inputmode="decimal"></div>
            <div><label for="ePpfd">{s["l_ppfd"]}</label><input id="ePpfd" type="number" step="10" inputmode="decimal"></div>
          </div></details>
      </div>
      <div id="eCheck" class="tb-check"></div>
      <p style="margin:1rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center">
        <label class="zuruecksetzen tb-fotoknopf">{s["l_foto"]}<input id="eFoto" type="file" accept="image/*" hidden></label><span class="ideal" id="eFotoName" style="margin:0"></span>
        <button type="button" class="teilen-knopf" id="eSpeichern">{s["speichern"]}</button> <span class="teilen-info" id="eInfo" aria-live="polite"></span>
      </p>
    </section>

    <section class="card nur-grow" id="ctrlKarte" data-reiter="technik" data-profi>
      <h2>{s["k_ctrl"]}</h2>
      <p class="ideal" style="margin-top:0">{s["ctrl_p"]}</p>
      <p style="margin:0"><label class="zuruecksetzen tb-fotoknopf">{s["ctrl_knopf"]}<input id="ctrlDatei" type="file" accept=".csv,text/csv,text/plain" hidden></label></p>
      <div id="ctrlVorschau" hidden style="margin-top:.9rem">
        <div id="ctrlSensorFeld"><label for="ctrlSensor">{s["ctrl_sensor"]}</label><select id="ctrlSensor" class="kein-segment"></select></div>
        <p class="ideal" id="ctrlInfo" style="margin:.7rem 0"></p>
        <p style="margin:0"><button type="button" class="teilen-knopf" id="ctrlOk">{s["ctrl_ok"]}</button> <span class="teilen-info" id="ctrlStatus" aria-live="polite"></span></p>
      </div>
    </section>

    <section class="card nur-grow" data-reiter="verlauf">
      <h2>{s["k_verlauf"]}</h2>
      <div class="segment" id="messTabs" role="group"></div>
      <div style="margin:.8rem 0"><label for="vergleich">{s["l_vergleich"]}</label><select id="vergleich" class="kein-segment"></select></div>
      <div id="kurve" class="tb-kurve"></div>
      <div id="vergleichTabelle"></div>
      <style>.tb-vergleich{{width:100%;border-collapse:collapse;margin-top:.9rem;font-size:.92rem}}.tb-vergleich th,.tb-vergleich td{{padding:.4rem .5rem;border-bottom:1px solid var(--border);text-align:right}}.tb-vergleich th:first-child,.tb-vergleich td:first-child{{text-align:left;color:var(--muted)}}.tb-vergleich th{{font-size:.85rem}}.tb-besser{{color:var(--accent);font-weight:700}}</style>
    </section>

    <section class="card nur-grow" data-reiter="verlauf">
      <h2>{s["k_liste"]} <small class="ideal" style="font-size:.9rem">(<span id="anzahl">0</span>)</small></h2>
      <div id="pflanzenFilter" class="tb-pfilter" hidden></div>
      <div id="liste"></div>
    </section>

    <section class="card" id="genetikKarte" data-reiter="auswertung">
      <h2>{s["k_gen"]}</h2>
      <p class="ideal" style="margin-top:0">{s["gen_p"]}</p>
      <div class="gen-lex">
        <label for="lexSuche">{s["lex_l"]}</label>
        <input id="lexSuche" type="search" autocomplete="off" placeholder="{s["lex_ph"]}" style="width:100%">
        <div id="lexTreffer" class="gen-suche-treffer"></div>
        <div id="lexVorschau" class="gen-vorschau" hidden>
          <div id="lexBaum" class="stammbaum"></div>
          <p id="lexInfo" class="ideal"></p>
          <p style="display:flex;gap:.8rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="teilen-knopf" id="lexUebernehmen">{s["lex_k"]}</button> <a id="lexLink" href="#">{s["lex_link"]}</a></p>
        </div>
        <p class="ideal" style="font-size:.85rem;margin-top:.3rem">{s["lex_hinweis"]}</p>
        <p style="font-size:.95rem;margin:.2rem 0 0">🧬 <a href="{"kreuzung.html" if not en else "cross-planner.html"}">{"Eigene Kreuzung planen: Kreuzungs-Planer →" if not en else "Plan your own cross: cross planner →"}</a></p>
      </div>
      <h3 style="margin-bottom:.4rem">{s["lex_meine"]}</h3>
      <div id="genListe" class="gen-liste"></div>

      <div id="genDetail" class="gen-detail" hidden>
        <h3 id="genDetailName"></h3>
        <p class="ideal" id="genDetailInfo" style="margin-top:0"></p>
        <p id="genDetailNotiz" class="gen-notiz"></p>
        <p id="genLexZeile" hidden style="margin:.3rem 0 0"><a id="genLexLink" href="#">{s["lex_link"]}</a></p>
        <h4>{s["g_baum"]}</h4>
        <div id="stammbaum" class="stammbaum"></div>
        <h4>{s["g_kinder"]}</h4><div id="genKinder" class="gen-chips"></div>
        <h4>{s["g_grows"]}</h4><div id="genGrows" class="gen-chips"></div>
        <div id="genMutterBox" class="gen-mutter" hidden>
          <h4>{s["g_mutterbox"]}</h4>
          <p class="ideal" id="stSumme" style="margin-top:0"></p>
          <div class="eingaben">
            <div><label for="stDatum">{s["l_datum"]}</label><input id="stDatum" type="date"></div>
            <div><label for="stAnzahl">{s["st_anzahl"]}</label><input id="stAnzahl" type="number" min="1" step="1" inputmode="numeric"></div>
            <div style="grid-column:1 / -1"><label for="stNotiz">{s["st_notiz"]}</label><input id="stNotiz" type="text" maxlength="200"></div>
          </div>
          <p style="display:flex;gap:.6rem;flex-wrap:wrap"><button type="button" class="zuruecksetzen" id="stSpeichern">{s["st_speichern"]}</button><button type="button" class="teilen-knopf" id="stGrow">{s["st_grow"]}</button></p>
          <ul id="stListe" class="gen-stliste"></ul>
          <p class="ideal" style="font-size:.85rem">{s["g_hinweis"]}</p>
        </div>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:0">
          <button type="button" class="teilen-knopf" id="genNachkomme">{s["g_nach"]}</button>
          <button type="button" class="zuruecksetzen" id="genBearbeiten">{s["g_bearb"]}</button>
          <button type="button" class="zuruecksetzen" id="genLoeschen">{s["g_loesch"]}</button>
        </p>
      </div>

      <div id="genForm" class="gen-form">
        <h3 id="genFormTitel"></h3>
        <div class="eingaben">
          <div><label for="genName">{s["g_name"]}</label><input id="genName" type="text" maxlength="60" placeholder="{s["g_ph"]}"></div>
          <div><label for="genArt">{s["g_art"]}</label><select id="genArt" class="kein-segment">{gen_arten}</select></div>
          <div><label for="genMutter" id="genMutterLabel"></label><select id="genMutter" class="kein-segment"></select></div>
          <div id="genVaterFeld"><label for="genVater">{s["g_vater"]}</label><select id="genVater" class="kein-segment"></select></div>
          <div id="genGenerationFeld"><label for="genGeneration">{s["g_gen"]}</label><select id="genGeneration" class="kein-segment"><option value="">–</option>{gen_gens}</select></div>
          <div><label for="genHerkunft">{s["g_herkunft"]}</label><input id="genHerkunft" type="text" maxlength="80" placeholder="{s["g_herkunft_ph"]}"></div>
          <div><label for="genDatum">{s["g_datum"]}</label><input id="genDatum" type="date"></div>
          <div style="grid-column:1 / -1"><label for="genNotiz">{s["g_notiz"]}</label><textarea id="genNotiz" rows="2" maxlength="2000" placeholder="{s["g_notiz_ph"]}"></textarea></div>
        </div>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="teilen-knopf" id="genSpeichern">{s["g_speichern"]}</button><button type="button" class="zuruecksetzen" id="genAbbrechen" hidden>{s["g_abbrechen"]}</button> <span class="teilen-info" id="genInfo" aria-live="polite"></span></p>
      </div>
    </section>

    <section class="card nur-grow ergebnis" id="teilenKarte" data-reiter="auswertung">
      <h2>{s["tl_h"]}</h2>
      <p class="ideal" style="margin-top:0">{s["tl_p"]}</p>
      <p style="display:flex;gap:1.2rem;flex-wrap:wrap;margin:.4rem 0 .8rem">
        <label style="font-size:.95rem"><input type="checkbox" id="tlNotizen"> {s["tl_notizen"]}</label>
        <label style="font-size:.95rem"><input type="checkbox" id="tlStamm" checked> {s["tl_stamm"]}</label>
      </p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:.4rem">
        <button type="button" class="teilen-knopf" id="tlLink">{s["tl_link"]}</button>
        <button type="button" class="teilen-knopf" id="tlBild">{s["tl_bild"]}</button>
        <span class="teilen-info" id="tlInfo" aria-live="polite"></span>
      </p>
      <div id="tlErgebnis" hidden>
        <input id="tlUrl" type="text" readonly style="width:100%" aria-label="{s["tl_link"]}">
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:0"><button type="button" class="zuruecksetzen" id="tlKopieren">{s["tl_kopieren"]}</button><a class="zuruecksetzen" id="tlOeffnen" target="_blank" rel="noopener">{s["tl_ansehen"]}</a></p>
      </div>
      <p class="ideal" style="font-size:.85rem;margin-bottom:0">{s["tl_hinweis"]}</p>
    </section>

    <section class="card" id="abzeichenKarte" data-reiter="auswertung">
      <h2>🏅 {"Your badges" if en else "Deine Abzeichen"} <small id="azZahl" style="font-size:.9rem;color:var(--muted)"></small></h2>
      <p class="ideal" style="margin-top:0">{"Badges for good grow habits. Tap an unlocked badge to get it as a story image." if en else "Abzeichen für gute Grow-Gewohnheiten. Tipp auf ein erreichtes Abzeichen, dann bekommst du es als Story-Bild."}</p>
      <p id="azNeu" hidden role="status" style="margin:.2rem 0 .8rem;padding:.6rem .8rem;border-radius:12px;background:rgba(155,225,93,.15);border:1px solid var(--accent)"></p>
      <div id="azListe" class="az-liste"></div>
      <div id="azBildBox" hidden style="margin-top:.9rem"><img id="azBild" alt="" style="width:100%;max-width:260px;border-radius:14px;display:block"><p style="margin:.6rem 0 0"><a class="teilen-knopf" id="azLaden">{"Save image" if en else "Bild speichern"}</a></p></div>
      <style>
        .az-liste{{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:.6rem}}
        .az-k{{display:flex;flex-direction:column;align-items:center;gap:.2rem;padding:.8rem .5rem;border-radius:14px;border:1px solid var(--border);background:var(--card2,#18261c);color:var(--text);font:inherit;text-align:center;opacity:.6;cursor:default}}
        .az-k.az-ok{{opacity:1;border-color:var(--accent);cursor:pointer;box-shadow:0 0 0 1px rgba(155,225,93,.25) inset}}
        .az-s{{font-size:2rem;line-height:1.1}} .az-k b{{font-size:.95rem}} .az-k small{{font-size:.75rem;color:var(--muted);line-height:1.3}}
        .az-b{{display:block;width:80%;height:5px;border-radius:3px;background:var(--border);overflow:hidden;margin-top:.3rem}} .az-b i{{display:block;height:100%;background:var(--accent)}}
      </style>
    </section>

    <section class="card" id="lockoutKarte" data-reiter="heute" hidden></section>

    <section class="card" id="nfcKarte" data-reiter="technik" hidden></section>

    <section class="card" id="waechterKarte" data-reiter="technik" hidden>
      <h2>📡 {"Readings from the tent guard" if en else "Werte vom Zeltwächter"}</h2>
      <p class="ideal" style="margin-top:0">{"Your tent guard sends readings and a photo to your remote view. Here they become a diary entry: average temperature, humidity, VPD and the latest photo of the day." if en else "Dein Zeltwächter schickt Werte und Foto an deinen Fernblick. Hier wird daraus ein Tagebuch-Eintrag: Durchschnitt von Temperatur, Luftfeuchte, VPD und das letzte Foto des Tages."}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin:0"><button type="button" class="teilen-knopf" id="wtJetzt">{"Add today" if en else "Heute übernehmen"}</button><span class="teilen-info" id="wtInfo" aria-live="polite"></span></p>
      <label class="merken" style="margin:.7rem 0 0"><input type="checkbox" id="wtAuto" checked> {"Automatically once a day when I open the diary" if en else "Automatisch einmal am Tag, wenn ich das Tagebuch öffne"}</label>
    </section>

    <section class="card nur-grow" id="ernteKarte" data-reiter="auswertung"></section>

    <section class="card nur-grow" id="pflanzenKarte" data-reiter="heute"></section>

    <section class="card nur-grow" id="growBerichtKarte" data-reiter="auswertung">
      <h2>📄 {"Grow report as PDF" if en else "Grow-Bericht als PDF"}</h2>
      <p class="ideal" style="margin-top:0">{"Your whole grow on a few pages: key numbers, curves, the best photos, badges and notes. To keep, share or show at your club." if en else "Dein ganzer Grow auf wenigen Seiten: Eckdaten, Kurven, die besten Fotos, Abzeichen und Notizen. Zum Aufheben, Teilen oder für den Verein."}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:0"><button type="button" class="teilen-knopf" id="gbStart">{"Create report" if en else "Bericht erstellen"}</button><span class="teilen-info" id="gbInfo" aria-live="polite"></span></p>
    </section>

    <section class="card nur-grow" id="growJahrKarte" data-reiter="auswertung" style="background:linear-gradient(160deg,rgba(155,225,93,.12),rgba(177,151,252,.10)),var(--card)">
      <h2>🎁 {"Your grow year" if en else "Dein Grow-Jahr"} <span id="gjJahr"></span></h2>
      <p class="ideal" style="margin-top:0">{"Your year in the grow diary as story images and a short video: grows, days tracked, favourite strain, climate and your busiest month. Ready to share." if en else "Dein Jahr im Grow-Tagebuch als Story-Bilder und kurzes Video: Grows, dokumentierte Tage, Lieblingssorte, Klima und dein aktivster Monat. Fertig zum Teilen."}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:.4rem">
        <button type="button" class="zuruecksetzen" id="gjVorher" aria-label="{"Previous year" if en else "Jahr zurück"}">‹</button>
        <button type="button" class="teilen-knopf" id="gjStart">{"Create my grow year" if en else "Mein Grow-Jahr erstellen"}</button>
        <button type="button" class="zuruecksetzen" id="gjNachher" aria-label="{"Next year" if en else "Jahr vor"}">›</button>
      </p>
      <p class="ideal" id="gjInfo" aria-live="polite" style="text-align:left;margin:.2rem 0 0"></p>
      <div id="gjErgebnis" hidden style="margin-top:.8rem">
        <video id="gjVideo" controls playsinline loop muted hidden style="width:100%;max-width:300px;border-radius:14px;display:block;background:#000"></video>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.8rem 0">
          <button type="button" class="teilen-knopf" id="gjTeilen" hidden>{"Share" if en else "Teilen"}</button>
          <a class="zuruecksetzen" id="gjSpeichern" hidden>{"Save video" if en else "Video speichern"}</a>
        </p>
        <div id="gjBilder" style="display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem"></div>
      </div>
      <style>#gjBilder img{{width:100%;border-radius:10px;display:block}}</style>
    </section>

    <section class="card nur-grow" id="zeitrafferKarte" data-reiter="verlauf">
      <h2>🎬 {"Time-lapse of your grow" if en else "Zeitraffer von deinem Grow"}</h2>
      <p class="ideal" style="margin-top:0">{"All photos of this grow become a short video in story format, with day and week in the picture. Created right on your phone, nothing is uploaded." if en else "Aus allen Fotos dieses Grows wird ein kurzes Video im Story-Format, mit Tag und Woche im Bild. Entsteht direkt auf deinem Handy, nichts wird hochgeladen."}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin-bottom:.4rem">
        <button type="button" class="teilen-knopf" id="zrStart">{"Create time-lapse" if en else "Zeitraffer erstellen"}</button>
        <span class="teilen-info" id="zrAnzahl"></span>
      </p>
      <p class="ideal" id="zrInfo" aria-live="polite" style="text-align:left;margin:.2rem 0 0"></p>
      <div id="zrErgebnis" hidden style="margin-top:.8rem">
        <video id="zrVideo" controls playsinline loop muted style="width:100%;max-width:320px;border-radius:14px;display:block;background:#000"></video>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.8rem 0 0">
          <button type="button" class="teilen-knopf" id="zrTeilen" hidden>{"Share" if en else "Teilen"}</button>
          <a class="zuruecksetzen" id="zrSpeichern">{"Save video" if en else "Video speichern"}</a>
        </p>
        <p class="ideal" id="zrWebm" hidden style="text-align:left;font-size:.85rem">{"Your browser saves the video as WebM. Instagram may not accept that file. On iPhone or a current Chrome you get MP4." if en else "Dein Browser speichert das Video als WebM. Instagram nimmt diese Datei eventuell nicht an. Auf dem iPhone oder in einem aktuellen Chrome kommt MP4 heraus."}</p>
      </div>
    </section>

    <section class="card" data-reiter="technik">
      <h2>{s["k_sicher"]}</h2>
      <p class="ideal" style="margin-top:0">{s["sicher_p"]}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center">
        <button type="button" class="teilen-knopf" id="export">{s["export"]}</button>
        <label style="font-size:.9rem"><input type="checkbox" id="exportFotos"> {s["export_fotos"]}</label>
      </p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin-bottom:0">
        <label class="zuruecksetzen tb-fotoknopf">{s["import_"]}<input id="import" type="file" accept="application/json,.json" hidden></label>
        <button type="button" class="zuruecksetzen" id="csv">{s["csv"]}</button>
      </p>
    </section>

    <section class="card">{s["erkl"]}
    </section>
    <section class="card faq">
      <h2>{"FAQ" if en else "Häufige Fragen"}</h2>{faq_html}
    </section>
    <script type="application/ld+json">
{ld}
    </script>
  </main>

  <footer>
    {s["footer"]}
  </footer>
  <script src="{p}sorten-daten.js?v=1"></script>
  <script src="{p}stammbaum.js?v=1"></script>
  <script src="{p}grow-teilen.js?v=1"></script>
  <script src="{p}qrcode.js"></script>
  <script src="{p}nfc-topf.js?v=1"></script>
  {'' if en else '<script src="battle-demo.js?v=1"></script>\n  '}<script src="{p}tagebuch.js?v=18"></script>
  <script src="{p}tagebuch-extras.js?v=1"></script>
  <script src="{p}zeitraffer.js?v=1"></script>
  <script src="{p}grow-jahr.js?v=1"></script>
  <script src="{p}abzeichen.js?v=2"></script>
  <script src="{p}grow-bericht.js?v=2"></script>
  <script src="{p}waechter-tagebuch.js?v=2"></script>
  <script src="{p}sprach-eintrag.js?v=1"></script>
  <script src="{p}lockout.js?v=1"></script>
  <script src="{p}tagebuch-ordnung.js?v=2"></script>
  {'' if en else BATTLE_JS}<script src="{p}tagebuch-reiter.js?v=1"></script>
  <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{{"token": "c86697981c6a41699e2cf7c3dd7dd91d"}}'></script>
  <script src="{p}menue.js?v=52"></script>
</body>
</html>
'''

for s in S.values():
    (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
    print("geschrieben:", s["datei"])
