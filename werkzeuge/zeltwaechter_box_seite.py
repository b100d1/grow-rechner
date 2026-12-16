#!/usr/bin/env python3
# Erzeugt die Seite zur Zeltwächter-Box (DE + EN):
#   zeltwaechter-box.html / en/tent-guard-box.html   (Logik: zeltwaechter-box.js)
# Firmware und Gehäuse liegen in werkzeuge/zeltwaechter-box/ (bauen.sh, gehaeuse_exportieren.sh),
# die fertigen Dateien in box/.
# Aufruf aus dem Projektordner: python3 werkzeuge/zeltwaechter_box_seite.py  (danach nachbearbeiten.py)
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT

FW = json.loads((ROOT / "box/firmware.json").read_text())["version"]


def schaltplan(en):
    t = lambda de, e: e if en else de
    # Anschlussplan als SVG: ESP32-CAM links, beide Sensoren rechts an denselben 4 Leitungen
    leitungen = [("3V3", "VCC", "#e05252"), ("GND", "GND", "#8a8a8a"), ("IO14", "SDA", "#3b82f6"), ("IO15", "SCL", "#e0a84f")]
    teile = []
    for i, (pin, ziel, farbe) in enumerate(leitungen):
        ye, ya, yb, x = 80 + i * 32, 46 + i * 20, 176 + i * 20, 290 - i * 22
        teile.append(f'<path d="M134 {ye} H{x} M{x} {ya} V{yb} M{x} {ya} H366 M{x} {yb} H366" stroke="{farbe}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
                     f'<circle cx="{x}" cy="{ye}" r="4" fill="{farbe}"/>'
                     f'<circle cx="134" cy="{ye}" r="5" fill="{farbe}"/><text x="24" y="{ye + 5}" font-size="14" fill="currentColor">{pin}</text>'
                     f'<circle cx="366" cy="{ya}" r="4.5" fill="{farbe}"/><text x="376" y="{ya + 5}" font-size="13" fill="currentColor">{ziel}</text>'
                     f'<circle cx="366" cy="{yb}" r="4.5" fill="{farbe}"/><text x="376" y="{yb + 5}" font-size="13" fill="currentColor">{ziel}</text>')
    return f'''<svg viewBox="0 0 560 270" role="img" aria-label="{t("Anschlussplan: 3V3 an VCC, GND an GND, IO14 an SDA, IO15 an SCL, bei beiden Sensoren", "Wiring: 3V3 to VCC, GND to GND, IO14 to SDA, IO15 to SCL, on both sensors")}" style="width:100%;max-width:560px;height:auto;color:var(--text);margin:.4rem 0">
      <rect x="12" y="50" width="122" height="150" rx="10" fill="none" stroke="currentColor" stroke-width="2"/>
      <text x="16" y="40" font-size="14" font-weight="700" fill="currentColor">ESP32-CAM</text>
      <rect x="366" y="28" width="180" height="94" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>
      <text x="430" y="72" font-size="12" font-weight="700" fill="currentColor"><tspan x="430">{t("Klima-Sensor", "Climate sensor")}</tspan><tspan x="430" dy="16" font-weight="400">SHT30 / AHT20</tspan></text>
      <rect x="366" y="158" width="180" height="94" rx="8" fill="none" stroke="currentColor" stroke-width="2"/>
      <text x="430" y="202" font-size="12" font-weight="700" fill="currentColor"><tspan x="430">{t("Lichtsensor", "Light sensor")}</tspan><tspan x="430" dy="16" font-weight="400">BH1750 / GY-302</tspan></text>
      {"".join(teile)}
    </svg>'''


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    fern = "remote-view.html" if en else "fernblick.html"
    waechter = "tent-guard.html" if en else "zeltwaechter.html"
    ds = "privacy.html#tent-guard" if en else "datenschutz.html#zeltwaechter"
    teile = [
        (t("ESP32-CAM mit USB-Adapter „ESP32-CAM-MB“", "ESP32-CAM with “ESP32-CAM-MB” USB adapter"), t("etwa 8 bis 12 €", "about €8 to €12"),
         t("Das Herz der Box: WLAN und Kamera. Der Adapter liefert Strom über USB und spielt die Software auf. Bei Händlern aus China oft schon für 5 €.", "The heart of the box: Wi-Fi and camera. The adapter powers it over USB and installs the software. Often €5 from Chinese sellers.")),
        (t("Klima-Sensor SHT30 oder SHT31 (alternativ AHT20)", "Climate sensor SHT30 or SHT31 (or AHT20)"), t("etwa 2 bis 5 €", "about €2 to €5"),
         t("Misst Temperatur und Luftfeuchte. Der SHT30 ist bei hoher Luftfeuchte genauer, der AHT20 ist billiger. SHT40 geht auch.", "Measures temperature and humidity. The SHT30 is more accurate at high humidity, the AHT20 is cheaper. SHT40 works too.")),
        (t("Lichtsensor BH1750 (Modul „GY-302“)", "Light sensor BH1750 (“GY-302” module)"), t("etwa 2 bis 3 €", "about €2 to €3"),
         t("Misst die Lichtstärke in Lux. Daran erkennt die Box, ob die Lampe an ist, und auch kleines Restlicht in der Dunkelphase.", "Measures light in lux. The box uses it to know whether the lamp is on, and it also sees faint light in the dark period.")),
        (t("Jumper-Kabel Buchse-Buchse, 30 cm oder länger", "Female-to-female jumper wires, 30 cm or longer"), t("etwa 2 €", "about €2"),
         t("Vier Leitungen von der Box zu den Sensoren. Für mehr Abstand gehen auch normale Litzen.", "Four wires from the box to the sensors. Normal stranded wire works for longer runs.")),
        (t("USB-Netzteil (5 V, 1 A) und Micro-USB-Kabel", "USB power supply (5 V, 1 A) and micro-USB cable"), t("meist vorhanden", "usually at home"),
         t("Ein altes Handy-Ladegerät reicht. Das Kabel muss Daten können, sonst klappt das Aufspielen nicht.", "An old phone charger is fine. The cable must carry data, or installing won't work.")),
    ]
    zeilen = "".join(f'<tr><td style="text-align:left"><strong>{n}</strong><br><small style="color:var(--muted)">{b}</small></td><td style="white-space:nowrap;text-align:right">{pr}</td></tr>' for n, pr, b in teile)
    stl = [("unterteil", t("Kasten", "Case")), ("deckel", t("Deckel mit Kamerafenster", "Lid with camera window")),
           ("kapsel", t("Sensor-Kapsel", "Sensor capsule")), ("kapseldeckel", t("Kapsel-Deckel mit Lichtfenster", "Capsule lid with light window"))]
    stl_links = "".join(f'<li><a href="{p}box/zeltwaechter-box-{d}.stl" download>{n}</a></li>' for d, n in stl)
    klemmen = " · ".join(f'<a href="{p}box/zeltwaechter-box-klemme-{r}.stl" download>{r} mm</a>' for r in (16, 19, 22, 25))
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("Was die Box kann", "What the box does")}</h2>
      <img src="{p}bilder/zeltwaechter-box.jpg" width="1000" height="700" alt="{t("Zeltwächter-Box: Kasten mit Kamera an der Zeltstange und Sensor-Kapsel am Kabel", "Tent guard box: case with camera on the tent pole and sensor capsule on a cable")}" style="width:100%;height:auto;border-radius:12px;background:#f7f7f7">
      <ul>
        <li>{t("Misst <strong>Temperatur, Luftfeuchte und Lichtstärke</strong> und schickt sie alle 5 Minuten an deinen <a href='" + fern + "'>Fernblick</a>. Dort und im Cockpit siehst du sie von überall.", "Measures <strong>temperature, humidity and light</strong> and sends them to your <a href='" + fern + "'>remote view</a> every 5 minutes. You see them there and in the cockpit, from anywhere.")}</li>
        <li>{t("Macht alle 10 Minuten ein <strong>Foto</strong>, solange das Licht an ist. In der Dunkelphase bleibt die Kamera aus, und die Box hat keine leuchtende LED.", "Takes a <strong>photo</strong> every 10 minutes while the light is on. In the dark period the camera stays off, and the box has no glowing LED.")}</li>
        <li>{t("Kostet etwa 15 € und läuft am USB-Netzteil, ohne Handy, ohne App, ohne Konto.", "Costs about €15 and runs on a USB charger, no phone, no app, no account.")}</li>
        <li>{t("Der <a href='" + waechter + "'>Zeltwächter auf dem alten Handy</a> funktioniert weiter wie bisher. Du kannst beides gleichzeitig nutzen.", "The <a href='" + waechter + "'>tent guard on an old phone</a> keeps working as before. You can use both at the same time.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Neu und noch in der Testphase. Die Alarme per ntfy und die Lichtleck-Erkennung mit Kamera hat bisher nur der Handy-Wächter.", "New and still being tested. Alerts via ntfy and camera-based light leak detection are only in the phone guard so far.")}</p>
    </section>

    <section class="card">
      <h2>{t("1. Einkaufsliste", "1. Shopping list")}</h2>
      <table style="width:100%;border-collapse:collapse"><tbody>{zeilen}</tbody>
        <tfoot><tr><td style="text-align:left;padding-top:.6rem"><strong>{t("Zusammen", "Total")}</strong></td><td style="text-align:right;padding-top:.6rem"><strong>{t("etwa 15 €", "about €15")}</strong></td></tr></tfoot></table>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die Teile gibt es in jedem Elektronik-Shop und auf den großen Marktplätzen, einfach nach den Namen suchen. Viele Sensoren kommen mit losen Stiftleisten, die musst du einmal anlöten. Wer nicht löten will, sucht nach „vorgelötet“. Ohne Kamera geht auch ein normales ESP32-Board (etwa 5 €), dann kommen die Sensoren an GPIO 21 (SDA) und 22 (SCL).", "You can get the parts at any electronics shop and the big marketplaces, just search for the names. Many sensors come with loose pin headers you need to solder once. If you don't want to solder, search for “pre-soldered”. Without a camera a plain ESP32 board (about €5) works too, then the sensors go to GPIO 21 (SDA) and 22 (SCL).")}</p>
    </section>

    <section class="card">
      <h2>{t("2. Verkabeln", "2. Wiring")}</h2>
      <p style="margin-top:0">{t("Beide Sensoren hängen an denselben vier Leitungen. Am einfachsten verbindest du an der Kapsel die Sensoren untereinander und führst nur ein Kabel zur Box.", "Both sensors share the same four wires. The easiest way is to link the sensors to each other in the capsule and run a single cable to the box.")}</p>
      {schaltplan(en)}
      <ul>
        <li>{t("<strong>3V3</strong> der ESP32-CAM an <strong>VCC</strong> (oder VIN) beider Sensoren. Nicht an 5V.", "<strong>3V3</strong> of the ESP32-CAM to <strong>VCC</strong> (or VIN) of both sensors. Not to 5V.")}</li>
        <li>{t("<strong>GND</strong> an GND, <strong>IO14</strong> an SDA, <strong>IO15</strong> an SCL.", "<strong>GND</strong> to GND, <strong>IO14</strong> to SDA, <strong>IO15</strong> to SCL.")}</li>
        <li>{t("Die ESP32-CAM wird warm. Deshalb sitzt der Klima-Sensor in der eigenen Kapsel, mindestens 20 cm von der Box entfernt, auf Höhe der Pflanzenspitzen. Der Lichtsensor zeigt nach oben zur Lampe.", "The ESP32-CAM gets warm. That's why the climate sensor sits in its own capsule, at least 20 cm away from the box, at canopy height. The light sensor faces up to the lamp.")}</li>
        <li>{t("Die Box erkennt die Sensoren von selbst. Fehlt einer, läuft sie ohne ihn weiter.", "The box detects the sensors by itself. If one is missing, it keeps working without it.")}</li>
      </ul>
    </section>

    <section class="card">
      <h2>{t("3. Gehäuse drucken", "3. Print the case")}</h2>
      <p style="margin-top:0">{t("Alle Teile drucken ohne Stützen. Am besten <strong>PETG</strong>, das hält Wärme und Feuchte im Zelt besser aus als PLA. 0,2 mm Schichthöhe, 3 Wände, 20 % Füllung.", "All parts print without supports. <strong>PETG</strong> is best, it handles the heat and humidity in the tent better than PLA. 0.2 mm layers, 3 walls, 20 % infill.")}</p>
      <ul>{stl_links}
        <li>{t("Klemme für die Zeltstange, passend zum Durchmesser", "Clip for the tent pole, by diameter")}: {klemmen}</li></ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die Klemme wird unten in den Kasten geschoben und auf die Stange geklipst. Statt Klemme gehen auch zwei Kabelbinder durch die Schlitze im Boden. Die Deckel klemmen von selbst. Die Vorlage für OpenSCAD liegt im <a href='https://github.com/b100d1/grow-rechner/tree/main/werkzeuge/zeltwaechter-box' rel='noopener'>Quellcode</a>, dort kannst du die Maße anpassen.", "The clip slides into the bottom of the case and snaps onto the pole. Instead of the clip, two cable ties through the slots in the bottom work too. The lids hold by friction. The OpenSCAD source is in the <a href='https://github.com/b100d1/grow-rechner/tree/main/werkzeuge/zeltwaechter-box' rel='noopener'>source code</a>, where you can change the sizes.")}</p>
    </section>

    <section class="card" id="zbEinrichten">
      <h2>{t("4. Software aufspielen und koppeln", "4. Install the software and pair")}</h2>
      <p style="margin-top:0">{t("Box per USB-Kabel an den Computer (Chrome oder Edge) oder an ein Android-Handy mit Chrome stecken. Dann WLAN eintragen und auf den Knopf drücken. Die Box bekommt die Software und deine Einstellungen in einem Rutsch.", "Plug the box into a computer (Chrome or Edge) or an Android phone with Chrome via USB. Enter your Wi-Fi and press the button. The box gets the software and your settings in one go.")}</p>
      <p class="ideal" id="zbBrowser" hidden style="text-align:left;color:#e0a84f;margin-top:0"></p>
      <div style="padding:.8rem;border:1px solid var(--border);border-radius:12px;margin-bottom:1rem">
        <b>🌍 {t("Dein Fernblick", "Your remote view")}</b>
        <p class="ideal" id="zbFernInfo" style="text-align:left;font-size:.88rem;margin:.3rem 0 .5rem"></p>
        <p style="margin:0;display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="zuruecksetzen" id="zbFernAn" hidden>{t("Fernblick einschalten", "Turn on remote view")}</button><a class="zuruecksetzen" id="zbFernLink" hidden target="_blank" rel="noopener">{t("Fernblick öffnen", "Open remote view")}</a></p>
      </div>
      <div class="eingaben">
        <div><label for="zbSsid">{t("WLAN-Name", "Wi-Fi name")}</label><input id="zbSsid" type="text" autocomplete="off" autocapitalize="none" maxlength="32"></div>
        <div><label for="zbPass">{t("WLAN-Passwort", "Wi-Fi password")}</label><input id="zbPass" type="password" autocomplete="off" maxlength="64"></div>
        <div><label for="zbKam">{t("Kamera", "Camera")}</label><select id="zbKam"><option value="1">{t("1 (nur die Box)", "1 (box only)")}</option><option value="2">{t("2 (ein Handy-Wächter läuft auch)", "2 (a phone guard runs too)")}</option></select></div>
      </div>
      <p class="ideal" style="text-align:left;font-size:.82rem;margin:.4rem 0 0">{t("Die Box kann nur 2,4-GHz-WLAN. Das Passwort geht nur per Kabel an die Box und wird nirgends sonst gespeichert.", "The box only supports 2.4 GHz Wi-Fi. The password goes to the box over the cable only and is not stored anywhere else.")}</p>
      <p style="margin:1rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap">
        <button type="button" class="teilen-knopf" id="zbFlash">⚡ {t("Box anschließen und Software aufspielen", "Connect box and install software")}</button>
        <button type="button" class="zuruecksetzen" id="zbNurEinst">{t("Nur Einstellungen senden", "Send settings only")}</button>
        <button type="button" class="zuruecksetzen" id="zbTrennen" hidden>{t("Trennen", "Disconnect")}</button>
      </p>
      <div id="zbFortschritt" hidden style="margin-top:.8rem;height:10px;border-radius:5px;background:var(--border);overflow:hidden"><div style="height:100%;width:0;background:#2f8f4e;transition:width .2s"></div></div>
      <p class="ideal" id="zbStatus" aria-live="polite" style="text-align:left;margin:.8rem 0 0"></p>
      <div id="zbLive" hidden style="margin-top:.8rem;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:.5rem"></div>
      <details style="margin-top:1rem"><summary>{t("Ohne Kabel: WLAN später ändern", "Without a cable: change Wi-Fi later")}</summary>
        <p>{t("Findet die Box dein WLAN nicht, öffnet sie nach 30 Sekunden ein eigenes WLAN namens <strong>Zeltwaechter-Box</strong>. Verbinde dich mit dem Handy, es öffnet sich eine Seite (sonst <strong>192.168.4.1</strong> aufrufen). Dort WLAN und diesen Kopplungscode eintragen:", "If the box can't find your Wi-Fi, after 30 seconds it opens its own Wi-Fi called <strong>Zeltwaechter-Box</strong>. Connect with your phone and a page opens (otherwise go to <strong>192.168.4.1</strong>). Enter your Wi-Fi and this pairing code:")}</p>
        <div style="display:flex;gap:.5rem"><input id="zbCode" type="text" readonly style="flex:1;font-size:.85rem" aria-label="{t("Kopplungscode", "Pairing code")}"><button type="button" class="zuruecksetzen" id="zbCodeKopieren">{t("Kopieren", "Copy")}</button></div>
        <p class="ideal" style="text-align:left;font-size:.8rem;margin:.4rem 0 0">{t("Der Code enthält den Schreib-Schlüssel deines Fernblicks. Nicht weitergeben.", "The code contains your remote view's write key. Don't share it.")}</p>
        <p>{t("Im WLAN zeigt die Box unter <strong>http://zeltwaechter-box.local</strong> (oder ihrer IP-Adresse) die Werte und ein Live-Bild, praktisch zum Ausrichten der Kamera.", "On your Wi-Fi the box shows its readings and a live picture at <strong>http://zeltwaechter-box.local</strong> (or its IP address), handy for aiming the camera.")}</p>
      </details>
      <p class="ideal" style="text-align:left;font-size:.8rem;margin:.8rem 0 0">{t(f"Box-Software Version {FW}. Die Box schickt nur Temperatur, Luftfeuchte, Lichtstärke und das Foto an deinen privaten Fernblick, gelöscht nach 3 Tagen. <a href='{ds}'>Datenschutz</a>", f"Box software version {FW}. The box only sends temperature, humidity, light and the photo to your private remote view, deleted after 3 days. <a href='{ds}'>Privacy</a>")}</p>
    </section>

    <section class="card">
      <h2>{t("5. Ins Zelt hängen", "5. Hang it in the tent")}</h2>
      <ol style="margin-bottom:0">
        <li>{t("Kasten mit der Klemme an eine Eckstange, etwas über den Pflanzen, das Kamerafenster zu den Pflanzen.", "Clip the case to a corner pole, a bit above the plants, camera window facing the plants.")}</li>
        <li>{t("Sensor-Kapsel an einer Schnur oder einem Kabelbinder auf Höhe der Pflanzenspitzen aufhängen, nicht direkt in den Luftstrom des Ventilators.", "Hang the sensor capsule on a string or cable tie at canopy height, not directly in the fan's airflow.")}</li>
        <li>{t("USB-Netzteil außerhalb des Zelts einstecken und das Kabel durch eine Kabeldurchführung führen.", "Plug the USB charger in outside the tent and run the cable through a cable port.")}</li>
        <li>{t("Nach ein paar Minuten erscheinen die Werte im <a href='" + fern + "'>Fernblick</a> und im Cockpit.", "After a few minutes the readings show up in your <a href='" + fern + "'>remote view</a> and the cockpit.")}</li>
      </ol>
    </section>
    <script src="{p}zeltwaechter-box.js?v=1"></script>'''


SEITEN = [
    dict(datei="zeltwaechter-box.html", lang="de", gegenstueck="en/tent-guard-box.html", bild="zelt-rechner", og_typ="website",
         titel="Zeltwächter-Box: Growzelt überwachen für 15 € (ESP32 zum Selberbauen)",
         beschreibung="Zeltwächter-Box zum Selberbauen: ESP32-CAM mit Klima- und Lichtsensor misst Temperatur, Luftfeuchte und Licht, macht Fotos und schickt alles an deinen Fernblick. Software direkt im Browser aufspielen, Gehäuse zum 3D-Drucken.",
         h1="Zeltwächter-Box", intro="Kein altes Handy übrig? Für etwa 15 € baust du eine kleine Box, die Temperatur, Luftfeuchte und Licht misst und Fotos macht. Die Software spielst du direkt hier im Browser auf.",
         inhalt=inhalt(False),
         links=[("zeltwaechter.html", "Zeltwächter", "Die Handy-Variante mit Alarmen und Zeitraffer."), ("fernblick.html", "Fernblick", "Dein Zelt von überall sehen."), ("vpd-rechner.html", "VPD-Rechner", "Zielwerte für jede Phase.")],
         faq=[("Muss ich programmieren können?", "Nein. Die Software spielst du auf dieser Seite mit einem Klick auf. Du brauchst nur Chrome oder Edge am Computer oder Chrome auf einem Android-Handy und ein USB-Kabel."),
              ("Muss ich löten?", "Nur wenn die Stiftleisten an den Sensoren lose beiliegen. Es gibt die Module auch vorgelötet, dann steckst du alles mit Jumper-Kabeln zusammen."),
              ("Geht das auch ohne 3D-Drucker?", "Ja. Eine kleine Abzweigdose aus dem Baumarkt mit ein paar Löchern tut es auch. Wichtig ist nur, dass der Klima-Sensor nicht direkt an der warmen Box sitzt und Luft bekommt."),
              ("Stört die Box die Dunkelphase?", "Nein. Blitz-LED und rote LED der ESP32-CAM bleiben immer aus, und im Dunkeln macht die Box keine Fotos. Leuchtet am USB-Adapter eine kleine Betriebs-LED, kleb sie mit einem Stück Isolierband ab."),
              ("Kann ich Box und Handy zusammen nutzen?", "Ja. Beide schicken an denselben Fernblick. Stell die Box dann auf Kamera 2, damit sich die Fotos nicht gegenseitig überschreiben.")]),
    dict(datei="en/tent-guard-box.html", lang="en", gegenstueck="zeltwaechter-box.html", bild="en-grow-tent-calculator", og_typ="website",
         titel="Tent Guard Box: DIY Grow Tent Monitor for €15 (ESP32)",
         beschreibung="Build your own tent guard box: an ESP32-CAM with climate and light sensors measures temperature, humidity and light, takes photos and sends everything to your remote view. Install the software right in your browser, 3D-printable case.",
         h1="Tent guard box", intro="No spare old phone? For about €15 you can build a small box that measures temperature, humidity and light and takes photos. You install the software right here in your browser.",
         inhalt=inhalt(True),
         links=[("tent-guard.html", "Tent guard", "The phone version with alerts and time-lapse."), ("remote-view.html", "Remote view", "See your tent from anywhere."), ("vpd-calculator.html", "VPD calculator", "Targets for every stage.")],
         faq=[("Do I need to know how to code?", "No. You install the software on this page with one click. All you need is Chrome or Edge on a computer, or Chrome on an Android phone, and a USB cable."),
              ("Do I need to solder?", "Only if the pin headers come loose with the sensors. You can also buy pre-soldered modules and plug everything together with jumper wires."),
              ("Does it work without a 3D printer?", "Yes. A small junction box from the hardware store with a few holes does the job. Just make sure the climate sensor doesn't sit right next to the warm box and gets air."),
              ("Does the box disturb the dark period?", "No. The flash LED and red LED of the ESP32-CAM always stay off, and the box takes no photos in the dark. If the USB adapter has a small power LED, cover it with a piece of electrical tape."),
              ("Can I use the box and a phone together?", "Yes. Both send to the same remote view. Set the box to camera 2 so the photos don't overwrite each other.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
