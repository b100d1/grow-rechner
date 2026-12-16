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
    p = "../" if en else ""
    # Steckplan-Bild, erzeugt von werkzeuge/zeltwaechter-box/steckplan_bild.js
    datei = "zeltwaechter-box-steckplan-en.jpg" if en else "zeltwaechter-box-steckplan.jpg"
    return (f'<a href="{p}bilder/{datei}" target="_blank" rel="noopener"><img src="{p}bilder/{datei}" width="1400" height="1080" loading="lazy" '
            f'alt="{t("Steckplan: USB-Adapter 5V und GND an die Kamera, Klima-Sensor per Qwiic-Kabel an 3V3, GND, IO14 und IO15, Lichtsensor am zweiten Qwiic-Anschluss des Klima-Sensors", "Wiring: USB adapter 5V and GND to the camera, climate sensor via Qwiic cable to 3V3, GND, IO14 and IO15, light sensor on the climate sensor's second Qwiic port")}" '
            f'style="width:100%;height:auto;border-radius:12px;background:#fafaf7;margin:.4rem 0"></a>')


def inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    fern = "remote-view.html" if en else "fernblick.html"
    waechter = "tent-guard.html" if en else "zeltwaechter.html"
    ds = "privacy.html#tent-guard" if en else "datenschutz.html#zeltwaechter"
    teile = [
        (t("ESP32-CAM mit USB-Adapter „ESP32-CAM-MB“", "ESP32-CAM with “ESP32-CAM-MB” USB adapter"), t("etwa 8 bis 13 €", "about €8 to €13"),
         t("Das Herz der Box: WLAN und Kamera. Der Adapter spielt die Software auf und liefert danach den Strom. Kamera OV2640 oder OV3660, beides geht.", "The heart of the box: Wi-Fi and camera. The adapter installs the software and then supplies power. Camera OV2640 or OV3660, both work.")),
        (t("Klima-Sensor SHT41 mit Qwiic-Anschluss (auch „Stemma QT“)", "Climate sensor SHT41 with Qwiic port (also “Stemma QT”)"), t("etwa 4 bis 7 €", "about €4 to €7"),
         t("Misst Temperatur und Luftfeuchte, auch bei hoher Luftfeuchte genau. Wichtig sind die zwei kleinen weißen Buchsen: dann musst du nichts löten. SHT30, SHT40 und AHT20 gehen auch.", "Measures temperature and humidity, accurate even at high humidity. The two small white sockets matter: then you don't have to solder anything. SHT30, SHT40 and AHT20 work too.")),
        (t("Lichtsensor BH1750 mit Kuppel und Kabel", "Light sensor BH1750 with dome and cable"), t("etwa 3 bis 4 €", "about €3 to €4"),
         t("Misst die Lichtstärke in Lux. Daran erkennt die Box, ob die Lampe an ist, und auch kleines Restlicht in der Dunkelphase. Die Kuppel fängt das Licht von allen Seiten ein.", "Measures light in lux. The box uses it to know whether the lamp is on, and it also sees faint light in the dark period. The dome catches light from all sides.")),
        (t("Qwiic-Kabel mit Stiften am Ende (Kabel-Kit)", "Qwiic cables with pins on one end (cable kit)"), t("etwa 3 bis 5 €", "about €3 to €5"),
         t("Zwei Stück: eins von der Kamera zum Klima-Sensor, eins vom Klima-Sensor zum Lichtsensor.", "Two of them: one from the camera to the climate sensor, one from the climate sensor to the light sensor.")),
        (t("Jumper-Kabel, Set mit Buchse-Buchse und Stecker-Buchse", "Jumper wires, set with female-female and male-female"), t("etwa 3 €", "about €3"),
         t("Verbinden alles ohne Löten. Für mehr Abstand steckst du zwei Kabel hintereinander.", "Connect everything without soldering. For more distance, plug two wires end to end.")),
        (t("USB-Netzteil (5 V, 1 A) und Micro-USB-Datenkabel", "USB power supply (5 V, 1 A) and micro-USB data cable"), t("meist vorhanden", "usually at home"),
         t("Ein altes Handy-Ladegerät reicht. Das Kabel muss Daten können, sonst klappt das Aufspielen nicht. 2 bis 3 m Länge sind praktisch.", "An old phone charger is fine. The cable must carry data, or installing won't work. 2 to 3 m length is handy.")),
    ]
    zeilen = "".join(f'<tr><td style="text-align:left"><strong>{n}</strong><br><small style="color:var(--muted)">{b}</small></td><td style="white-space:nowrap;text-align:right">{pr}</td></tr>' for n, pr, b in teile)
    stl = [("box", t("Box für Adapter und Kamera", "Box for adapter and camera")), ("boxdeckel", t("Box-Deckel mit Kamerafenster", "Box lid with camera window")),
           ("sensorkopf", t("Sensorkopf für den Klima-Sensor", "Sensor head for the climate sensor")), ("sensordeckel", t("Sensorkopf-Deckel mit Loch für die Licht-Kuppel", "Sensor head lid with hole for the light dome")),
           ("haltering", t("Haltering, hält die Kuppel im Deckel", "Retaining ring, holds the dome in the lid")), ("haken", t("Haken statt Clip, zum Einhängen", "Hook instead of a clip, for hanging"))]
    stl_links = "".join(f'<li><a href="{p}box/zeltwaechter-box-{d}.stl" download>{n}</a></li>' for d, n in stl)
    klemmen = " · ".join(f'<a href="{p}box/zeltwaechter-box-klemme-{r}.stl" download>{r} mm</a>' for r in (16, 19, 22, 25))
    schraeg = " · ".join(f'<a href="{p}box/zeltwaechter-box-klemme-schraeg-{r}.stl" download>{r} mm</a>' for r in (16, 19, 22, 25))
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("Was die Box kann", "What the box does")}</h2>
      <img src="{p}bilder/zeltwaechter-box.jpg" width="1000" height="700" alt="{t("Zeltwächter-Box: Box mit Kamera und Sensorkopf mit Licht-Kuppel, beide mit Clip an der Zeltstange", "Tent guard box: camera box and sensor head with light dome, both clipped to the tent pole")}" style="width:100%;height:auto;border-radius:12px;background:#f7f7f7">
      <ul>
        <li>{t("Misst <strong>Temperatur, Luftfeuchte und Lichtstärke</strong> und schickt sie alle 5 Minuten an deinen <a href='" + fern + "'>Fernblick</a>. Dort und im Cockpit siehst du sie von überall.", "Measures <strong>temperature, humidity and light</strong> and sends them to your <a href='" + fern + "'>remote view</a> every 5 minutes. You see them there and in the cockpit, from anywhere.")}</li>
        <li>{t("Macht alle 10 Minuten ein <strong>Foto</strong>, solange das Licht an ist. In der Dunkelphase bleibt die Kamera aus, und die Box hat keine leuchtende LED.", "Takes a <strong>photo</strong> every 10 minutes while the light is on. In the dark period the camera stays off, and the box has no glowing LED.")}</li>
        <li>{t("Kostet etwa 20 bis 30 €, wird nur gesteckt und läuft am USB-Netzteil, ohne Handy, ohne App, ohne Konto.", "Costs about €20 to €30, just plugs together and runs on a USB charger, no phone, no app, no account.")}</li>
        <li>{t("Der <a href='" + waechter + "'>Zeltwächter auf dem alten Handy</a> funktioniert weiter wie bisher. Du kannst beides gleichzeitig nutzen.", "The <a href='" + waechter + "'>tent guard on an old phone</a> keeps working as before. You can use both at the same time.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Neu und noch in der Testphase. Die Alarme per ntfy und die Lichtleck-Erkennung mit Kamera hat bisher nur der Handy-Wächter.", "New and still being tested. Alerts via ntfy and camera-based light leak detection are only in the phone guard so far.")}</p>
    </section>

    <section class="card">
      <h2>{t("1. Einkaufsliste", "1. Shopping list")}</h2>
      <table style="width:100%;border-collapse:collapse"><tbody>{zeilen}</tbody>
        <tfoot><tr><td style="text-align:left;padding-top:.6rem"><strong>{t("Zusammen", "Total")}</strong></td><td style="text-align:right;padding-top:.6rem"><strong>{t("etwa 20 bis 30 €", "about €20 to €30")}</strong></td></tr></tfoot></table>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die Teile gibt es in jedem Elektronik-Shop und auf den großen Marktplätzen, einfach nach den Namen suchen. Bei Händlern aus China ist alles zusammen schon für etwa 15 € zu haben. Ohne Kamera geht auch ein normales ESP32-Board (etwa 5 €), dann kommen die Sensoren an GPIO 21 (SDA) und 22 (SCL).", "You can get the parts at any electronics shop and the big marketplaces, just search for the names. From Chinese sellers everything together is about €15. Without a camera a plain ESP32 board (about €5) works too, then the sensors go to GPIO 21 (SDA) and 22 (SCL).")}</p>
    </section>

    <section class="card">
      <h2>{t("2. Zusammenstecken, ganz ohne Löten", "2. Plug it together, no soldering")}</h2>
      <p style="margin-top:0">{t("Steckt die Kamera auf dem USB-Adapter, sind ihre Pins verdeckt. Darum spielst du zuerst die Software auf (Schritt 4) und ziehst die Kamera danach ab. Der Adapter liefert dann nur noch den Strom.", "When the camera sits on the USB adapter, its pins are covered. So you install the software first (step 4) and then pull the camera off. From then on the adapter only supplies power.")}</p>
      {schaltplan(en)}
      <ol>
        <li>{t("<strong>Strom:</strong> zwei Stecker-Buchse-Kabel vom Adapter zur Kamera, <strong>5V</strong> an 5V und <strong>GND</strong> an GND. Nimm am Adapter die Buchsen, in denen vorher genau diese Pins steckten.", "<strong>Power:</strong> two male-female wires from the adapter to the camera, <strong>5V</strong> to 5V and <strong>GND</strong> to GND. On the adapter, use the sockets those exact pins were plugged into before.")}</li>
        <li>{t("<strong>Klima-Sensor:</strong> Qwiic-Kabel in den SHT41 stecken, die Stifte am anderen Ende mit Buchse-Buchse-Kabeln an die Kamera: rot an <strong>3V3</strong>, schwarz an <strong>GND</strong>, blau an <strong>IO14</strong>, gelb an <strong>IO15</strong>. Niemals an 5V.", "<strong>Climate sensor:</strong> plug the Qwiic cable into the SHT41 and connect the pins on the other end to the camera with female-female wires: red to <strong>3V3</strong>, black to <strong>GND</strong>, blue to <strong>IO14</strong>, yellow to <strong>IO15</strong>. Never to 5V.")}</li>
        <li>{t("<strong>Lichtsensor:</strong> zweites Qwiic-Kabel in die freie Buchse am SHT41. Die Stifte passen direkt in das Kabel der Licht-Kuppel: rot an VCC, schwarz an GND, blau an SDA, gelb an SCL. ADDR bleibt frei.", "<strong>Light sensor:</strong> second Qwiic cable into the free socket on the SHT41. Its pins plug straight into the light dome's cable: red to VCC, black to GND, blue to SDA, yellow to SCL. Leave ADDR free.")}</li>
        <li>{t("Die Pin-Namen stehen klein auf der Rückseite der Kamera. Geh nach den Namen, nicht nur nach dem Bild. Erst alles stecken, dann USB einstecken.", "The pin names are printed small on the back of the camera. Go by the names, not just the picture. Plug everything in first, then connect USB.")}</li>
        <li>{t("Die Kamera wird warm. Deshalb sitzen die Sensoren im eigenen Sensorkopf, mindestens 20 cm von der Box entfernt. Die Box erkennt die Sensoren von selbst, fehlt einer, läuft sie ohne ihn weiter.", "The camera gets warm. That's why the sensors sit in their own sensor head, at least 20 cm away from the box. The box detects the sensors by itself, if one is missing it keeps working without it.")}</li>
      </ol>
    </section>

    <section class="card">
      <h2>{t("3. Gehäuse drucken", "3. Print the case")}</h2>
      <p style="margin-top:0">{t("Alle Teile drucken ohne Stützen. Am besten <strong>PETG</strong>, das hält Wärme und Feuchte im Zelt besser aus als PLA. 0,2 mm Schichthöhe, 3 Wände, 20 % Füllung.", "All parts print without supports. <strong>PETG</strong> is best, it handles the heat and humidity in the tent better than PLA. 0.2 mm layers, 3 walls, 20 % infill.")}</p>
      <ul>{stl_links}
        <li>{t("Clip für die Zeltstange, passend zum Durchmesser (am besten zwei drucken)", "Clip for the tent pole, by diameter (best print two)")}: {klemmen}</li>
        <li>{t("Schräger Clip für die Box, 30 Grad geneigt: an der senkrechten Stange schaut die Kamera schräg von oben auf die Pflanzen", "Angled clip for the box, tilted 30 degrees: on an upright pole the camera looks down at the plants")}: {schraeg}</li></ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Box und Sensorkopf haben unten dieselbe Schiene. Jeder Clip und der Haken passen an beide: einfach seitlich einschieben, bis er in der Mitte einrastet. So tauschst du den Clip, wenn du das Zelt wechselst. Die Kamera drückst du in der Box von oben auf die zwei Stege, bis sie einrastet. Die Licht-Kuppel steckst du von unten durch den Sensorkopf-Deckel und drückst den Haltering hinterher. Die Vorlage für OpenSCAD liegt im <a href='https://github.com/b100d1/grow-rechner/tree/main/werkzeuge/zeltwaechter-box' rel='noopener'>Quellcode</a>, dort kannst du die Maße anpassen.", "The box and the sensor head have the same rail underneath. Every clip and the hook fit both: just slide it in from the side until it clicks in the middle. That way you swap the clip when you change tents. In the box, press the camera onto the two supports from above until it clicks. Push the light dome through the sensor head lid from below and press the retaining ring in after it. The OpenSCAD source is in the <a href='https://github.com/b100d1/grow-rechner/tree/main/werkzeuge/zeltwaechter-box' rel='noopener'>source code</a>, where you can change the sizes.")}</p>
    </section>

    <section class="card" id="zbEinrichten">
      <h2>{t("4. Software aufspielen und koppeln", "4. Install the software and pair")}</h2>
      <p style="margin-top:0">{t("Kamera auf den USB-Adapter stecken und per USB-Kabel an den Computer (Chrome oder Edge) oder an ein Android-Handy mit Chrome anschließen. Dann WLAN eintragen und auf den Knopf drücken. Die Box bekommt die Software und deine Einstellungen in einem Rutsch. Danach USB abziehen und wie in Schritt 2 zusammenstecken.", "Put the camera on the USB adapter and connect it to a computer (Chrome or Edge) or an Android phone with Chrome via USB. Enter your Wi-Fi and press the button. The box gets the software and your settings in one go. Then unplug USB and put it together as in step 2.")}</p>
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
        <li>{t("Box mit dem schrägen Clip an eine Eckstange, etwa 40 bis 80 cm von den Pflanzen und etwas über ihnen, das Kamerafenster zu den Pflanzen. Schaut die Kamera nach oben statt nach unten, den Clip andersherum einschieben.", "Clip the box to a corner pole with the angled clip, about 40 to 80 cm from the plants and a bit above them, camera window facing the plants. If the camera looks up instead of down, slide the clip in the other way round.")}</li>
        <li>{t("Sensorkopf mit Clip oder Haken auf Höhe der Pflanzenspitzen anbringen, die Kuppel nach oben zur Lampe, nicht direkt in den Luftstrom des Ventilators.", "Attach the sensor head with a clip or the hook at canopy height, dome facing up to the lamp, not directly in the fan's airflow.")}</li>
        <li>{t("USB-Netzteil außerhalb des Zelts einstecken und das Kabel durch eine Kabeldurchführung führen.", "Plug the USB charger in outside the tent and run the cable through a cable port.")}</li>
        <li>{t("Nach ein paar Minuten erscheinen die Werte im <a href='" + fern + "'>Fernblick</a> und im Cockpit.", "After a few minutes the readings show up in your <a href='" + fern + "'>remote view</a> and the cockpit.")}</li>
      </ol>
    </section>
    <script src="{p}zeltwaechter-box.js?v=1"></script>'''


SEITEN = [
    dict(datei="zeltwaechter-box.html", lang="de", gegenstueck="en/tent-guard-box.html", bild="zelt-rechner", og_typ="website",
         titel="Zeltwächter-Box: Growzelt überwachen ab 20 € (ESP32, ohne Löten)",
         beschreibung="Zeltwächter-Box zum Selberbauen: ESP32-CAM mit Klima- und Lichtsensor misst Temperatur, Luftfeuchte und Licht, macht Fotos und schickt alles an deinen Fernblick. Software direkt im Browser aufspielen, Alles wird gesteckt, Gehäuse zum 3D-Drucken.",
         h1="Zeltwächter-Box", intro="Kein altes Handy übrig? Für etwa 20 bis 30 € steckst du ohne Löten eine kleine Box zusammen, die Temperatur, Luftfeuchte und Licht misst und Fotos macht. Die Software spielst du direkt hier im Browser auf.",
         inhalt=inhalt(False),
         links=[("zeltwaechter.html", "Zeltwächter", "Die Handy-Variante mit Alarmen und Zeitraffer."), ("fernblick.html", "Fernblick", "Dein Zelt von überall sehen."), ("vpd-rechner.html", "VPD-Rechner", "Zielwerte für jede Phase.")],
         faq=[("Muss ich programmieren können?", "Nein. Die Software spielst du auf dieser Seite mit einem Klick auf. Du brauchst nur Chrome oder Edge am Computer oder Chrome auf einem Android-Handy und ein USB-Kabel."),
              ("Muss ich löten?", "Nein. Mit Sensoren mit Qwiic-Anschluss, Qwiic-Kabeln und Jumper-Kabeln wird alles nur gesteckt. Die beiliegenden Stiftleisten brauchst du nicht."),
              ("Geht das auch ohne 3D-Drucker?", "Ja. Eine kleine Abzweigdose aus dem Baumarkt mit ein paar Löchern tut es auch. Wichtig ist nur, dass der Klima-Sensor nicht direkt an der warmen Box sitzt und Luft bekommt."),
              ("Stört die Box die Dunkelphase?", "Nein. Blitz-LED und rote LED der ESP32-CAM bleiben immer aus, und im Dunkeln macht die Box keine Fotos. Leuchtet am USB-Adapter eine kleine Betriebs-LED, kleb sie mit einem Stück Isolierband ab."),
              ("Kann ich Box und Handy zusammen nutzen?", "Ja. Beide schicken an denselben Fernblick. Stell die Box dann auf Kamera 2, damit sich die Fotos nicht gegenseitig überschreiben.")]),
    dict(datei="en/tent-guard-box.html", lang="en", gegenstueck="zeltwaechter-box.html", bild="en-grow-tent-calculator", og_typ="website",
         titel="Tent Guard Box: DIY Grow Tent Monitor from €20 (ESP32, no soldering)",
         beschreibung="Build your own tent guard box: an ESP32-CAM with climate and light sensors measures temperature, humidity and light, takes photos and sends everything to your remote view. Install the software right in your browser, Everything plugs together, 3D-printable case.",
         h1="Tent guard box", intro="No spare old phone? For about €20 to €30 you can plug together a small box, no soldering, that measures temperature, humidity and light and takes photos. You install the software right here in your browser.",
         inhalt=inhalt(True),
         links=[("tent-guard.html", "Tent guard", "The phone version with alerts and time-lapse."), ("remote-view.html", "Remote view", "See your tent from anywhere."), ("vpd-calculator.html", "VPD calculator", "Targets for every stage.")],
         faq=[("Do I need to know how to code?", "No. You install the software on this page with one click. All you need is Chrome or Edge on a computer, or Chrome on an Android phone, and a USB cable."),
              ("Do I need to solder?", "No. With Qwiic sensors, Qwiic cables and jumper wires everything just plugs together. You don't need the included pin headers."),
              ("Does it work without a 3D printer?", "Yes. A small junction box from the hardware store with a few holes does the job. Just make sure the climate sensor doesn't sit right next to the warm box and gets air."),
              ("Does the box disturb the dark period?", "No. The flash LED and red LED of the ESP32-CAM always stay off, and the box takes no photos in the dark. If the USB adapter has a small power LED, cover it with a piece of electrical tape."),
              ("Can I use the box and a phone together?", "Yes. Both send to the same remote view. Set the box to camera 2 so the photos don't overwrite each other.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
