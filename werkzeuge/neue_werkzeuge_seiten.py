#!/usr/bin/env python3
# Erzeugt die neuen Werkzeug-Seiten (DE + EN), jeweils mit eigener Logik-Datei:
#   Strompreis-Lichtplan   strompreis-lichtplan.html / en/electricity-price-light-schedule.html  (strompreis.js)
# Aufruf aus dem Projektordner: python3 werkzeuge/neue_werkzeuge_seiten.py  (danach nachbearbeiten.py)
import pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from infoseiten import seite, ROOT
from frage_seite import STIL as FRAGE_STIL


# ---------------------------------------------------------------- Strompreis-Lichtplan
ZONEN = [("DE-LU", "Deutschland / Luxemburg", "Germany / Luxembourg"), ("AT", "Österreich", "Austria"), ("CH", "Schweiz", "Switzerland"),
         ("NL", "Niederlande", "Netherlands"), ("BE", "Belgien", "Belgium"), ("FR", "Frankreich", "France"), ("DK1", "Dänemark West", "Denmark West"),
         ("DK2", "Dänemark Ost", "Denmark East"), ("PL", "Polen", "Poland"), ("CZ", "Tschechien", "Czechia"), ("SE3", "Schweden (Stockholm)", "Sweden (Stockholm)"),
         ("SE4", "Schweden Süd", "Sweden South"), ("NO1", "Norwegen (Oslo)", "Norway (Oslo)"), ("IT-North", "Italien Nord", "Italy North"), ("ES", "Spanien", "Spain")]


def strom_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    zonen = "".join(f'<option value="{z}">{e if en else d}</option>' for z, d, e in ZONEN)
    return f'''
    <section class="card" id="stromPlan">
      <h2 style="margin-top:0">{t("Dein Zelt", "Your tent")}</h2>
      <div class="eingaben">
        <div><label for="spZone">{t("Strommarkt", "Power market")}</label><select id="spZone">{zonen}</select></div>
        <div><label for="spWatt">{t("Leistung bei Licht an", "Power while lights on")} <small>(W, {t("Lampe + Lüfter", "light + fan")})</small></label><input id="spWatt" type="number" inputmode="numeric" min="10" max="5000" step="10" value="250"></div>
        <div><label for="spStunden">{t("Lichtstunden pro Tag", "Light hours per day")}</label><input id="spStunden" type="number" inputmode="numeric" min="1" max="24" value="18"></div>
        <div><label for="spStart">{t("Licht an um (jetzt)", "Lights on at (now)")}</label><select id="spStart"></select></div>
      </div>
      <p class="ideal" id="spInfo" aria-live="polite" style="text-align:left;margin:.8rem 0 0"></p>
      <div id="spErgebnis" hidden class="ergebnis" style="margin-top:1rem">
        <p style="margin:0;color:var(--muted)" id="spTag"></p>
        <p style="margin:.3rem 0 .1rem;color:var(--muted)">{t("Stell deine Zeitschaltuhr einmal auf", "Set your timer once to")}</p>
        <p style="margin:0 0 .5rem;font-size:2.2rem;font-weight:700;line-height:1.1" id="spBest">–</p>
        <p id="spVergleich" style="margin:.2rem 0"></p>
        <p id="spSpar" style="margin:.2rem 0 .8rem"></p>
        <div id="spGrafik" style="color:var(--text)"></div>
        <p class="ideal" style="text-align:left;font-size:.82rem;margin:.4rem 0 0">{t("Balken: durchschnittlicher Börsenpreis pro Stunde der letzten Wochen in ct/kWh (netto). Grün: empfohlene Licht-an-Zeit. Orange Linie: deine jetzige Zeit.", "Bars: average market price per hour over the last weeks in ct/kWh (net). Green: recommended light-on window. Orange line: your current window.")}</p>
        <p id="spAndere" style="margin:.4rem 0 0;font-size:.95rem"></p>
        <p class="ideal" id="spMorgen" style="text-align:left;font-size:.88rem;margin:.6rem 0 0"></p>
        <p style="margin:.8rem 0 0"><button type="button" class="zuruecksetzen" id="spLaden">↻ {t("Preise neu laden", "Reload prices")}</button></p>
      </div>
    </section>

    <section class="card">
      <h2>{t("Für wen lohnt sich das?", "Who is this for?")}</h2>
      <p style="margin-top:0">{t("Nur mit einem <strong>dynamischen Stromtarif</strong>, zum Beispiel von Tibber, Octopus, Rabot oder aWATTar. Dort zahlst du jede Stunde den Börsenpreis plus feste Aufschläge. Die Aufschläge sind immer gleich, die Ersparnis kommt allein aus den Preisunterschieden über den Tag. Mit einem normalen Festpreis-Tarif sparst du durch die Uhrzeit nichts.", "Only with a <strong>dynamic electricity tariff</strong> (hourly pricing, e.g. Tibber or Octopus Agile). You pay the market price each hour plus fixed charges. The charges don't change, so the savings come only from price differences across the day. On a normal fixed-price tariff the time of day doesn't matter.")}</p>
      <ul>
        <li>{t("Meist ist Strom <strong>nachts und mittags</strong> billig (viel Wind und Sonne) und <strong>morgens und abends</strong> teuer.", "Power is usually cheap <strong>at night and around midday</strong> (lots of wind and sun) and expensive <strong>in the morning and evening</strong>.")}</li>
        <li>{t("Im Winter hat Licht in der Nacht noch einen Vorteil: Die Lampe heizt, wenn es am kältesten ist.", "In winter, lights on at night has another upside: the lamp heats when it's coldest.")}</li>
        <li>{t("<strong>Du stellst nur einmal um.</strong> Die Empfehlung ist der Durchschnitt der letzten 4 Wochen. Die Muster wiederholen sich jeden Tag ähnlich, deshalb spart eine feste Zeit fast genauso viel wie tägliches Umstellen.", "<strong>You only change it once.</strong> The recommendation is the average of the last 4 weeks. The pattern repeats almost every day, so a fixed time saves nearly as much as changing daily.")}</li>
        <li>{t("Am besten beim Wechsel in die Blüte umstellen, da stellst du die Uhr sowieso auf 12/12. Etwa alle 1 bis 2 Monate kurz reinschauen, weil sich das Muster mit der Jahreszeit ändert (im Sommer ist es mittags durch Solarstrom oft billig).", "Best time to switch: when you go to 12/12 for flower, since you change the timer anyway. Check back every 1 to 2 months, because the pattern shifts with the seasons (in summer midday is often cheap thanks to solar).")}</li>
        <li>{t("Musst du die Zeit doch verschieben, dann in kleinen Schritten, etwa 1 bis 2 Stunden pro Tag. In der Blüte die 12 Stunden Dunkelheit nie unterbrechen.", "If you do shift it, do it in small steps, about 1 to 2 hours per day. In flower never interrupt the 12 hours of darkness.")}</li>
        <li>{t("Auf Lärm achten: Läuft der Lüfter nachts auf Hochtouren, hören es vielleicht die Nachbarn.", "Mind the noise: if the fan runs at full speed at night, the neighbours might hear it.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Preise: Day-Ahead-Börse, Daten von <a href='https://www.energy-charts.info/' target='_blank' rel='noopener'>Energy-Charts</a> (Fraunhofer ISE, CC BY 4.0). Die Ersparnis ist eine Schätzung mit Mehrwertsteuer, ohne Gewähr.", "Prices: day-ahead market, data from <a href='https://www.energy-charts.info/' target='_blank' rel='noopener'>Energy-Charts</a> (Fraunhofer ISE, CC BY 4.0). Savings are an estimate incl. VAT, no guarantee.")}</p>
    </section>
    <script src="{p}strompreis.js?v=4"></script>'''


# ---------------------------------------------------------------- Trichom-Check
def trichom_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    ds = "privacy.html#ki" if en else "datenschutz.html#ki"
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("So machst du das Foto", "How to take the photo")}</h2>
      <ol>
        <li>{t("<strong>Clip-Lupe</strong> mit 30- bis 60-facher Vergrößerung auf die Handykamera stecken (gibt es für wenige Euro).", "Put a <strong>clip-on loupe</strong> with 30x to 60x magnification on your phone camera (costs a few euros).")}</li>
        <li>{t("Auf eine <strong>Blüte</strong> halten, nicht auf die kleinen Blätter. Die reifen früher und täuschen.", "Aim at a <strong>bud</strong>, not the small sugar leaves. They ripen earlier and mislead.")}</li>
        <li>{t("Gutes Licht, ruhige Hand. Erst scharf stellen, dann auslösen. Serienbild hilft.", "Good light, steady hand. Focus first, then shoot. Burst mode helps.")}</li>
      </ol>
    </section>

    <section class="card" id="trichomCheck">
      <div class="eingaben">
        <div><label for="tcZiel">{t("Dein Ernteziel", "Your harvest goal")}</label><select id="tcZiel">
          <option value="frueh">{t("Früh: fast nur milchig, eher anregend", "Early: almost all milky, more uplifting")}</option>
          <option value="mitte" selected>{t("Klassisch: milchig, 10 bis 20 % bernstein", "Classic: milky, 10 to 20 % amber")}</option>
          <option value="spaet">{t("Spät: 25 bis 40 % bernstein, eher ruhig", "Late: 25 to 40 % amber, more relaxing")}</option>
        </select></div>
      </div>
      <label class="merken" style="align-items:flex-start;margin:.9rem 0"><input type="checkbox" id="tcOk" style="margin-top:.25rem"> <span>{t(f"Ich bin einverstanden, dass mein Foto zur Auswertung an Cloudflare und Anthropic (USA) übertragen wird. Es wird nicht gespeichert. <a href=\'{ds}\'>Mehr dazu</a>", f"I agree that my photo is sent to Cloudflare and Anthropic (USA) for analysis. It is not stored. <a href=\'{ds}\'>More info</a>")}</span></label>
      <input type="file" id="tcDatei" accept="image/*" capture="environment" hidden>
      <button type="button" class="teilen-knopf" id="tcKnopf" disabled>🔬 {t("Foto aufnehmen oder auswählen", "Take or choose a photo")}</button>
      <p class="ideal" id="tcStatus" aria-live="polite" style="text-align:left;margin:.8rem 0 0"></p>
      <img id="tcVorschau" alt="" hidden style="display:block;max-width:180px;border-radius:10px;margin:.8rem 0 0">
      <div id="tcErgebnis" class="ergebnis" hidden style="margin-top:1rem;text-align:left"></div>
    </section>

    <section class="card">
      <h2>{t("Was die Farben bedeuten", "What the colours mean")}</h2>
      <table class="info-tabelle"><tbody>
        <tr><td><b>{t("Klar", "Clear")}</b></td><td>{t("wie Glas, noch zu früh", "glassy, too early")}</td></tr>
        <tr><td><b>{t("Milchig", "Milky")}</b></td><td>{t("trüb weiß, Höhepunkt der Reife", "cloudy white, peak ripeness")}</td></tr>
        <tr><td><b>{t("Bernstein", "Amber")}</b></td><td>{t("bräunlich, spät", "brownish, late")}</td></tr>
      </tbody></table>
      <p style="margin-bottom:0">{t("Die Härchen auf der Blüte werden oft schon Wochen vor der Reife orange. Verlässlich sind nur die Trichome. Den groben Zeitplan liefert der <a href=\'erntezeit-rechner.html\'>Erntezeit-Rechner</a>.", "The hairs on the bud often turn orange weeks before ripeness. Only trichomes are reliable. For the rough timeline use the <a href=\'harvest-calculator.html\'>harvest calculator</a>.")}</p>
    </section>
    <script src="{p}trichom-check.js?v=2"></script>'''


# ---------------------------------------------------------------- Zeltwächter
# Partnerlink Imou (Awin), nur DE, als Anzeige gekennzeichnet (Daniel, 21.12.)
IMOU_ANZEIGE = '''
      <div class="anzeige-box" style="margin-top:1rem;padding:.8rem 1rem;border:1px solid rgba(127,127,127,.3);border-radius:12px">
        <div class="anzeige-kopf"><strong>📷 Lieber eine fertige Kamera?</strong><span class="anzeige-label">Anzeige</span></div>
        <p style="margin:.4rem 0">Eine günstige WLAN-Innenkamera zeigt dir das Zelt live aufs Handy, ohne altes Handy. Lichtleck-Alarm, Zeitraffer und Fernblick vom Zeltwächter gibt es damit aber nicht.</p>
        <p style="margin:0"><a href="https://www.awin1.com/cread.php?awinmid=125816&amp;awinaffid=3172333" target="_blank" rel="sponsored nofollow noopener">WLAN-Kameras bei Imou ansehen *</a></p>
        <p class="werbehinweis">* Affiliate-Link: Wenn du über diesen Link kaufst, erhalten wir eine kleine Provision. Für dich ändert sich am Preis nichts.</p>
      </div>'''

def waechter_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    ds = "privacy.html#tent-guard" if en else "datenschutz.html#zeltwaechter"
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("So richtest du es ein", "How to set it up")}</h2>
      <ol>
        <li>{t("Altes Handy mit Ladekabel ins Zelt, Kamera auf die Pflanzen. Eine kleine Handyhalterung oder ein Kabelbinder am Gestänge reicht.", "Put an old phone with its charger in the tent, camera facing the plants. A small phone mount or a cable tie on the frame is enough.")}</li>
        <li>{t("Diese Seite auf dem alten Handy öffnen, WLAN an, Lichtplan eintragen und auf „Wächter starten“ tippen.", "Open this page on the old phone, Wi-Fi on, enter your light schedule and tap “Start guard”.")}</li>
        <li>{t("Bildschirmhelligkeit ganz runter. Der Wächter macht den Bildschirm schwarz, damit das Display selbst kein Licht abgibt.", "Turn screen brightness all the way down. The guard turns the screen black so the display itself doesn't leak light.")}</li>
        <li>{t("Für Meldungen auf dein eigenes Handy: kostenlose App <strong>ntfy</strong> installieren und das Thema unten abonnieren.", "For alerts on your own phone: install the free <strong>ntfy</strong> app and subscribe to the topic below.")}</li>
      </ol>
      <p class="ideal" style="text-align:left;margin-bottom:0">📦 {t("Kein altes Handy übrig? Die <a href='zeltwaechter-box.html'>Zeltwächter-Box</a> zum Selberstecken (ohne Löten) misst Temperatur, Luftfeuchte und Licht und macht Fotos für deinen Fernblick.", "No spare old phone? The DIY <a href='tent-guard-box.html'>tent guard box</a> (no soldering) measures temperature, humidity and light and takes photos for your remote view.")}</p>{"" if en else IMOU_ANZEIGE}
    </section>

    <section class="card" id="zeltWaechter">
      <h2 style="margin-top:0">{t("Einstellungen", "Settings")}</h2>
      <div class="eingaben">
        <div><label for="zwAn">{t("Licht an um", "Lights on at")}</label><select id="zwAn"></select></div>
        <div><label for="zwDauer">{t("Lichtstunden", "Light hours")}</label><input id="zwDauer" type="number" inputmode="numeric" min="1" max="24" value="18"></div>
        <div><label for="zwIntervall">{t("Foto alle", "Photo every")}</label><select id="zwIntervall"><option value="15">15 {t("Minuten", "minutes")}</option><option value="30">30 {t("Minuten", "minutes")}</option><option value="60" selected>{t("Stunde", "hour")}</option><option value="180">3 {t("Stunden", "hours")}</option></select></div>
      </div>
      <div class="optionen" style="margin-top:1rem">
        <label><input type="checkbox" id="zwLeck" checked> {t("Lichtleck in der Dunkelphase melden", "Alert on light during the dark period")}</label>
        <label><input type="checkbox" id="zwLuefter"> {t("Lüfter über das Mikrofon überwachen (nichts wird aufgenommen)", "Monitor the fan via microphone (nothing is recorded)")}</label>
        <label><input type="checkbox" id="zwTon"> {t("Piepton bei Alarm", "Beep on alert")}</label>
        <label><input type="checkbox" id="zwBlaetter" checked> {t("Hängende Blätter melden (Beta, vergleicht die Kamerabilder)", "Alert on drooping leaves (beta, compares camera images)")}</label>
        <label><input type="checkbox" id="zwAktiv" checked> 👋 {t("Erkennen, wenn jemand am Zelt war (z. B. Gießen)", "Detect when someone was at the tent (e.g. watering)")}</label>
        <label><input type="checkbox" id="zwKlang"> 🔊 {t("Lüfter-Klang überwachen: merkt Schleifen oder Klappern (braucht das Mikrofon)", "Monitor fan sound: notices grinding or rattling (needs the microphone)")}</label>
        <label><input type="checkbox" id="zwKiCheck"> 🤖 {t("Täglicher KI-Gesundheitscheck: einmal am Tag geht ein Foto an die KI, sie meldet sich nur bei Problemen", "Daily AI health check: one photo a day goes to the AI, it only alerts you on problems")}</label>
        <label><input type="checkbox" id="zwRadio"> 🎵 {t("Zelt-Radio: ruhige Klänge, solange das Licht an ist", "Tent radio: calm sounds while the light is on")}</label>
        <div style="display:flex;align-items:center;gap:.6rem;margin-left:1.8rem"><small>{t("Lautstärke", "Volume")}</small><input id="zwRadioLaut" type="range" min="5" max="100" value="30" style="flex:1" aria-label="{t("Lautstärke Zelt-Radio", "Tent radio volume")}"></div>
      </div>
      <div style="margin-top:1.1rem;padding-top:1rem;border-top:1px solid var(--border)">
        <b>📡 {t("Klima-Sensor (optional)", "Climate sensor (optional)")}</b>
        <p class="ideal" style="text-align:left;font-size:.85rem;margin:.3rem 0 .6rem">{t(f"Ein Bluetooth-Thermometer wie das Xiaomi LYWSD03MMC (siehe <a href=\'klima-live.html\'>Live-Klima</a>). Der Wächter meldet, wenn Luftfeuchte oder Temperatur 20 Minuten lang außerhalb deiner Grenzen liegen.", f"A Bluetooth thermometer like the Xiaomi LYWSD03MMC (see <a href=\'live-climate.html\'>live climate</a>). The guard alerts you when humidity or temperature stay outside your limits for 20 minutes.")}</p>
        <div class="eingaben">
          <div><label for="zwRhMax">{t("Luftfeuchte höchstens", "Humidity max")} <small>(%)</small></label><input id="zwRhMax" type="number" inputmode="numeric" min="30" max="95" value="65"></div>
          <div><label for="zwTMin">{t("Temperatur mindestens", "Temperature min")} <small>(°C)</small></label><input id="zwTMin" type="number" inputmode="numeric" min="0" max="30" value="16"></div>
          <div><label for="zwTMax">{t("Temperatur höchstens", "Temperature max")} <small>(°C)</small></label><input id="zwTMax" type="number" inputmode="numeric" min="15" max="45" value="30"></div>
        </div>
        <p style="margin:.7rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap;align-items:center"><button type="button" class="zuruecksetzen" id="zwSensor">📡 {t("Sensor verbinden", "Connect sensor")}</button><span class="teilen-info" id="zwSensorInfo"></span></p>
      </div>
      <div style="margin-top:1rem"><label for="zwNtfy">{t("Push aufs eigene Handy (ntfy-Thema, optional)", "Push to your own phone (ntfy topic, optional)")}</label>
        <div style="display:flex;gap:.5rem"><input id="zwNtfy" type="text" maxlength="40" autocomplete="off" placeholder="grow-…" style="flex:1"><button type="button" class="zuruecksetzen" id="zwNtfyNeu">{t("Neues Thema", "New topic")}</button></div>
        <p class="ideal" id="zwNtfyLink" style="text-align:left;font-size:.85rem;margin:.4rem 0 0"></p>
        <p class="ideal" style="text-align:left;font-size:.8rem;margin:.2rem 0 0">{t(f"Meldungen gehen dann über den Dienst ntfy.sh. Wer das Thema kennt, kann mitlesen, also ein zufälliges nehmen. <a href=\'{ds}\'>Datenschutz</a>", f"Alerts then go through the ntfy.sh service. Anyone who knows the topic can read them, so use a random one. <a href=\'{ds}\'>Privacy</a>")}</p>
        <label class="merken" style="margin:.6rem 0 0;align-items:flex-start"><input type="checkbox" id="zwNotfall" checked style="margin-top:.25rem"> <span>🚨 {t("Notfälle als Dauer-Alarm, der auch nachts weckt (Licht in der Dunkelphase, Strom weg, über 35 oder unter 12 °C). In der ntfy-App dringende Meldungen erlauben.", "Emergencies as a persistent alarm that wakes you at night too (light in the dark period, power cut, above 35 or below 12 °C). Allow urgent notifications in the ntfy app.")}</span></label>
        <p style="margin:.5rem 0 0"><button type="button" class="zuruecksetzen" id="zwTest">{t("Testalarm senden", "Send test alert")}</button> <span class="teilen-info" id="zwTestInfo"></span></p>
      </div>
      <div style="margin-top:1.1rem;padding-top:1rem;border-top:1px solid var(--border)">
        <label class="merken" style="margin:0"><input type="checkbox" id="zwFern"> <b>🌍 {t("Fernblick: Werte von überall ansehen", "Remote view: see readings from anywhere")}</b></label>
        <p class="ideal" style="text-align:left;font-size:.85rem;margin:.3rem 0 0">{t(f"Das Handy schickt alle 5 Minuten Licht, Temperatur und Luftfeuchte an einen privaten Link. Den öffnest du auf deinem eigenen Handy, egal wo du bist. Die Werte werden nach 3 Tagen gelöscht. <a href=\'{ds}\'>Datenschutz</a>", f"The phone sends light, temperature and humidity to a private link every 5 minutes. Open it on your own phone, wherever you are. Readings are deleted after 3 days. <a href=\'{ds}\'>Privacy</a>")}</p>
        <div id="zwFernBox" hidden style="margin-top:.7rem">
          <div style="display:flex;gap:.5rem"><input id="zwFernLink" type="text" readonly style="flex:1;font-size:.85rem" aria-label="{t("Privater Link", "Private link")}"><button type="button" class="zuruecksetzen" id="zwFernKopieren">{t("Kopieren", "Copy")}</button></div>
          <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-top:.6rem"><div id="zwFernQr" style="background:#fff;border-radius:10px;padding:4px;line-height:0;width:132px"></div>
            <div style="flex:1;min-width:160px"><p class="ideal" style="text-align:left;font-size:.82rem;margin:0">{t("QR-Code mit deinem eigenen Handy scannen und die Seite zum Startbildschirm hinzufügen. Den Link nicht öffentlich teilen.", "Scan the QR code with your own phone and add the page to your home screen. Don't share the link publicly.")}</p>
            <p style="margin:.5rem 0 0;display:flex;gap:.5rem;flex-wrap:wrap"><a class="zuruecksetzen" id="zwFernOeffnen" target="_blank" rel="noopener">{t("Öffnen", "Open")}</a><button type="button" class="zuruecksetzen" id="zwFernNeu">{t("Neuer Link", "New link")}</button></p></div></div>
          <label class="merken" style="margin:.6rem 0 0;align-items:flex-start"><input type="checkbox" id="zwFernFoto" style="margin-top:.25rem"> <span>📷 {t("Alle 10 Minuten ein kleines Foto mitschicken (für das Cockpit, „Frag dein Zelt“ und den Blick ins Zelt). Wird überschrieben, nach 3 Tagen gelöscht.", "Send a small photo every 10 minutes (for the cockpit, “Ask your tent” and a look inside). Overwritten each time, deleted after 3 days.")}</span></label>
          <p class="teilen-info" id="zwKamera" style="display:block;margin:.5rem 0 0;font-weight:700"></p>
          <div id="zwKoppelnBox" style="margin-top:.5rem"><button type="button" class="zuruecksetzen" id="zwKoppeln">📱 {t("Zweites Handy als Kamera 2 koppeln", "Pair a second phone as camera 2")}</button>
            <div id="zwKoppelnQr" hidden style="margin-top:.5rem;max-width:200px"></div></div>
          <p class="teilen-info" id="zwFernStatus" style="display:block;margin:.5rem 0 0"></p><span class="teilen-info" id="zwFernInfo"></span>
        </div>
      </div>
      <p style="margin:1.2rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap">
        <button type="button" class="teilen-knopf" id="zwStart">▶️ {t("Wächter starten", "Start guard")}</button>
        <button type="button" class="teilen-knopf" id="zwStopp" hidden>⏹️ {t("Stoppen", "Stop")}</button>
        <button type="button" class="zuruecksetzen" id="zwDunkel" hidden>🌑 {t("Bildschirm schwarz", "Black screen")}</button>
      </p>
      <p class="ideal" id="zwStatus" aria-live="polite" style="text-align:left;margin:.8rem 0 0"></p>
      <video id="zwVideo" playsinline muted style="width:100%;max-width:320px;border-radius:12px;margin-top:.6rem;background:#000"></video>
    </section>

    <section class="card">
      <h2>{t("Protokoll", "Log")}</h2>
      <ul id="zwLog" style="list-style:none;padding:0;margin:0;display:grid;gap:.35rem"></ul>
    </section>

    <section class="card">
      <h2>🌱 {t("Wachstum", "Growth")}</h2>
      <div id="zwWachstum"></div>
    </section>

    <section class="card">
      <h2>{t("Zeitraffer", "Time-lapse")}</h2>
      <p class="ideal" id="zwFotoZahl" style="text-align:left;margin-top:0"></p>
      <div class="optionen" style="margin:0 0 .8rem"><label><input type="checkbox" id="zwStory" checked> {t("Story-Format 9:16 mit Tag, Klima, Wachstum und Ernte-Countdown", "Story format 9:16 with day, climate, growth and harvest countdown")}</label></div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:0"><button type="button" class="teilen-knopf" id="zwVideoKnopf" disabled>🎬 {t("Zeitraffer erstellen", "Create time-lapse")}</button><button type="button" class="zuruecksetzen" id="zwLoeschen">{t("Fotos und Protokoll löschen", "Delete photos and log")}</button></p>
      <p class="ideal" id="zwVideoInfo" style="text-align:left;margin:.6rem 0 0"></p>
      <video id="zwVideo2" controls playsinline hidden style="width:100%;border-radius:12px;margin-top:.6rem"></video>
      <p style="margin:.6rem 0 0"><a class="teilen-knopf" id="zwVideoLaden" hidden>⬇️ {t("Video speichern", "Save video")}</a></p>
    </section>

    <section class="card">
      <h2>🎵 {t("Zelt-Radio: hilft Musik den Pflanzen?", "Tent radio: does music help plants?")}</h2>
      <p style="margin-top:0">{t("Ehrlich gesagt: Es gibt ein paar Versuche, in denen Pflanzen auf Töne und Vibrationen reagiert haben, aber keinen sicheren Beweis, dass Musik den Ertrag steigert. Schaden tut leise Musik nicht. Das Zelt-Radio spielt ruhige Klänge, die direkt im Browser entstehen, nur in der Licht-an-Phase. Nachts ist Ruhe.", "Honestly: a few experiments found plants reacting to sounds and vibration, but there's no solid proof that music increases yield. Quiet music doesn't hurt either. The tent radio plays calm sounds generated right in the browser, only while the light is on. At night it's quiet.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Solange das Radio läuft, pausiert die Lüfter-Überwachung über das Mikrofon, weil sie sonst die Musik hören würde.", "While the radio plays, fan monitoring via microphone is paused, because it would hear the music.")}</p>
    </section>

    <section class="card">
      <h2>{t("Warum Lichtlecks so gefährlich sind", "Why light leaks matter")}</h2>
      <p style="margin-top:0">{t("In der Blüte brauchen photoperiodische Pflanzen 12 Stunden echte Dunkelheit. Schon ein Lichtspalt am Reißverschluss, eine Status-LED oder eine Zeitschaltuhr, die sich verstellt hat, kann sie stressen. Die Folge sind im schlimmsten Fall Zwitter mit Samen. Meistens merkt man das erst, wenn es zu spät ist. Der Wächter sieht es sofort.", "In flower, photoperiod plants need 12 hours of real darkness. A gap in the zipper, a status LED or a timer that shifted can stress them, and in the worst case they turn hermaphrodite and make seeds. Most growers only notice when it's too late. The guard sees it right away.")}</p>
      <p style="margin-bottom:0" class="ideal">{t("Beta: Die Erkennung hängt von der Kamera ab. Eine winzige Status-LED erkennt sie nicht immer. Fotos und Protokoll bleiben nur auf dem Wächter-Handy.", "Beta: detection depends on the camera. A tiny status LED isn't always detected. Photos and log stay only on the guard phone.")}</p>
    </section>
    <div id="zwSchwarz" hidden tabindex="-1" style="position:fixed;inset:0;background:#000;z-index:9999;display:none;align-items:flex-end;justify-content:center;padding-bottom:2rem;cursor:pointer"><span id="zwDunkelText" style="color:#1d2a20;font-size:.9rem">{t("Zeltwächter läuft · Tippen zum Anzeigen", "Tent guard running · tap to show")}</span></div>
    <script src="{p}ble-sensor.js?v=1"></script>
    <script src="{p}qrcode.js"></script>
    <script src="{p}grow-guide-kern.js?v=4"></script>
    <script src="{p}zeltwaechter.js?v=10"></script>'''


# ---------------------------------------------------------------- Sprachsteuerung
SPRACH_STIL = FRAGE_STIL.replace("</style>", """
      .sp-mic{display:flex;align-items:center;justify-content:center;width:7.5rem;height:7.5rem;margin:.4rem auto .6rem;border-radius:50%;border:0;background:var(--accent);color:#0b120d;font-size:3rem;cursor:pointer;box-shadow:0 0 0 0 rgba(155,225,93,.5)}
      .sp-mic:disabled{opacity:.4;cursor:not-allowed}
      .sp-mic.sp-hoert{animation:spPuls 1.2s infinite}
      @keyframes spPuls{0%{box-shadow:0 0 0 0 rgba(155,225,93,.55)}70%{box-shadow:0 0 0 22px rgba(155,225,93,0)}100%{box-shadow:0 0 0 0 rgba(155,225,93,0)}}
    </style>""")


def sprach_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    bsp = [("Wie viel Dünger für 10 Liter in Woche 5?", "How much nutrient for 2 gallons in week 5?"),
           ("VPD bei 25 Grad und 60 Prozent", "VPD at 77 degrees and 60 percent"),
           ("Notiz: heute 2 Liter gegossen", "Note: watered 2 liters today"), ("Wann soll ich in der Blüte entlauben?", "When should I defoliate in flower?")]
    return SPRACH_STIL + f'''
    <section class="card" id="sprachBox">
      <div class="eingaben"><div><label for="spVorlage">{t("Dein Dünger", "Your nutrients")}</label><select id="spVorlage"></select></div></div>
      <button type="button" class="sp-mic" id="spMic" aria-label="{t("Frage sprechen", "Speak your question")}">🎙️</button>
      <p class="ideal" id="spInfo" aria-live="polite" style="text-align:center;margin:0 0 .6rem;min-height:1.4em">{t("Tippen und Frage sprechen", "Tap and ask your question")}</p>
      <div class="fr-beispiele" aria-label="{t("Beispiele", "Examples")}">{"".join(f'<button type="button" data-sp-beispiel>{e if en else d}</button>' for d, e in bsp)}</div>
      <div class="fr-verlauf" id="spVerlauf" aria-live="polite"></div>
      <form class="fr-form" id="spForm"><textarea id="spText" rows="1" maxlength="600" placeholder="{t("Oder hier eintippen …", "Or type here …")}"></textarea><button type="submit" class="teilen-knopf">{t("Fragen", "Ask")}</button></form>
      <label class="merken" style="margin:.8rem 0 0"><input type="checkbox" id="spVorlesen" checked> {t("Antworten vorlesen", "Read answers aloud")}</label>
    </section>

    <section class="card">
      <h2>{t("Was du fragen kannst", "What you can ask")}</h2>
      <ul>
        <li><strong>{t("Dünger", "Nutrients")}</strong>: {t("„Wie viel Dünger für 10 Liter in Woche 5?“ Rechnet mit dem Düngeschema, das du oben auswählst.", "“How much nutrient for 2 gallons in week 5?” Uses the feeding chart you pick above.")}</li>
        <li><strong>VPD</strong>: {t("„VPD bei 25 Grad und 60 Prozent“", "“VPD at 77 degrees and 60 percent”")}</li>
        <li><strong>{t("Notiz ins Tagebuch", "Diary note")}</strong>: {t("„Notiz: untere Blätter leicht gelb“. Wird beim aktiven Grow im Grow-Tagebuch gespeichert.", "“Note: lower leaves slightly yellow”. Saved to the active grow in your grow diary.")}</li>
        <li><strong>{t("Alles andere", "Anything else")}</strong>: {t(f"geht an <a href=\'frage.html\'>Frag den Grow-Rechner</a>, unsere KI (10 Fragen pro Tag).", f"goes to <a href=\'ask.html\'>Ask the Grow Calculator</a>, our AI (10 questions per day).")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die Spracherkennung macht dein Browser. Bei Chrome läuft sie über Google, bei Safari über Apple. Dünger- und VPD-Fragen rechnet die Seite selbst, nur andere Fragen gehen als Text an unsere KI. <a href=\'datenschutz.html#sprache\'>Datenschutz</a>", "Speech recognition is done by your browser. In Chrome it runs via Google, in Safari via Apple. Nutrient and VPD questions are calculated by the page itself, only other questions go to our AI as text. <a href=\'privacy.html#voice\'>Privacy</a>")}</p>
    </section>
    <script src="{p}duenger-vorlagen.js?v=7"></script>
    <script src="{p}sprache.js?v=2"></script>'''


# ---------------------------------------------------------------- Live-Klima per Bluetooth
def klima_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    kachel = lambda id_, name, extra="": f'<div class="ergebnis" {extra} style="margin:0;padding:.9rem;text-align:center;border:2px solid var(--border);border-radius:14px"><div style="color:var(--muted);font-size:.85rem">{name}</div><div id="{id_}" style="font-size:1.5rem;font-weight:700;line-height:1.2;white-space:nowrap">–</div></div>'
    return f'''
    <section class="card" id="klimaLive">
      <div class="eingaben">
        <div><label for="klPhase">{t("Phase", "Stage")}</label><select id="klPhase"><option value="steckling">{t("Steckling / Keimling", "Clone / seedling")}</option><option value="wachstum" selected>{t("Wachstum", "Veg")}</option><option value="bluete">{t("Blüte", "Flower")}</option></select></div>
        <div><label for="klOffset">{t("Blatt kühler als Luft", "Leaf cooler than air")} <small>(°C)</small></label><input id="klOffset" type="number" inputmode="decimal" min="0" max="5" step="0.5" value="2"></div>
      </div>
      <p style="margin:1rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap"><button type="button" class="teilen-knopf" id="klVerbinden">📡 {t("Sensor verbinden", "Connect sensor")}</button><button type="button" class="zuruecksetzen" id="klTrennen" hidden>{t("Trennen", "Disconnect")}</button></p>
      <p class="ideal" id="klInfo" aria-live="polite" style="text-align:left;margin:.7rem 0 0"></p>
      <div id="klWerte" hidden style="margin-top:1rem">
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:.6rem">
          {kachel("klTemp", t("Temperatur", "Temperature"))}{kachel("klRh", t("Luftfeuchte", "Humidity"))}{kachel("klVpd", "VPD (kPa)", 'id="klVpdBox"')}
        </div>
        <p id="klUrteil" style="margin:.9rem 0 .3rem;font-weight:600"></p>
        <p class="ideal" id="klMinMax" style="text-align:left;font-size:.85rem;margin:0 0 .6rem"></p>
        <div id="klKurve" style="color:var(--text)"></div>
        <p style="margin:.6rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap"><button type="button" class="teilen-knopf" id="klTagebuch">📒 {t("Ins Grow-Tagebuch", "Save to grow diary")}</button><button type="button" class="zuruecksetzen" id="klCsv">⬇️ {t("Messwerte als CSV", "Readings as CSV")}</button></p>
        <p class="ideal" id="klTbInfo" aria-live="polite" style="text-align:left;font-size:.88rem;margin:.5rem 0 0"></p>
      </div>
    </section>

    <section class="card">
      <h2>{t("Welche Sensoren gehen?", "Which sensors work?")}</h2>
      <ul>
        <li>{t("<strong>Xiaomi Mijia LYWSD03MMC</strong> (das kleine eckige Thermometer für etwa 5 €), MHO-C401 und LYWSD02 mit Original-Software.", "<strong>Xiaomi Mijia LYWSD03MMC</strong> (the small square thermometer for about 5 €), MHO-C401 and LYWSD02 with stock firmware.")}</li>
        <li>{t("Sensoren mit Bluetooth-Standard „Environmental Sensing“, zum Beispiel Xiaomi-Sensoren mit pvvx-Firmware oder selbstgebaute ESP32-Sensoren.", "Sensors with the Bluetooth “Environmental Sensing” standard, e.g. Xiaomi sensors with pvvx firmware or DIY ESP32 sensors.")}</li>
      </ul>
      <p>{t("Browser: <strong>Chrome</strong> auf Android, Windows, Mac und ChromeOS. Auf dem iPhone kann Safari kein Bluetooth, dort geht es mit der kostenlosen App <strong>Bluefy</strong>.", "Browser: <strong>Chrome</strong> on Android, Windows, Mac and ChromeOS. Safari on iPhone has no Bluetooth; the free <strong>Bluefy</strong> app works there.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Der Sensor muss in Reichweite sein (etwa 5 bis 10 Meter) und darf nicht gleichzeitig mit der Hersteller-App verbunden sein. Messwerte bleiben auf deinem Gerät. Den VPD in Ruhe durchrechnen kannst du im <a href=\'vpd-rechner.html\'>VPD-Rechner</a>.", "The sensor must be in range (about 5 to 10 metres) and not connected to the manufacturer app at the same time. Readings stay on your device. To work through VPD in detail use the <a href=\'vpd-calculator.html\'>VPD calculator</a>.")}</p>
    </section>
    <script src="{p}einheiten.js?v=1"></script>
    <script src="{p}klima-live.js?v=2"></script>'''


# ---------------------------------------------------------------- Fernblick
def fern_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    zw = "tent-guard.html" if en else "zeltwaechter.html"
    return f'''
    <section class="card" id="fernblick">
      <div id="fbLeer" hidden>
        <h2 style="margin-top:0">{t("So bekommst du deinen Fernblick", "How to get your remote view")}</h2>
        <ol>
          <li>{t(f"Auf dem alten Handy im Zelt den <a href=\'{zw}\'>Zeltwächter</a> öffnen.", f"Open the <a href=\'{zw}\'>tent guard</a> on the old phone in your tent.")}</li>
          <li>{t("Häkchen bei „Fernblick“ setzen und den Wächter starten.", "Tick “Remote view” and start the guard.")}</li>
          <li>{t("Den QR-Code mit deinem eigenen Handy scannen. Fertig.", "Scan the QR code with your own phone. Done.")}</li>
        </ol>
        <div id="fbGemerkt"></div>
      </div>
      <div id="fbDaten" hidden>
        <p id="fbStand" style="margin:0 0 .8rem;font-weight:600"></p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:.6rem">
          <div class="ergebnis fb-k"><span>{t("Licht", "Light")}</span><b id="fbLicht">–</b></div>
          <div class="ergebnis fb-k"><span>VPD</span><b id="fbVpd">–</b></div>
          <div class="ergebnis fb-k"><span>{t("Temperatur", "Temperature")}</span><b id="fbTemp">–</b></div>
          <div class="ergebnis fb-k"><span>{t("Luftfeuchte", "Humidity")}</span><b id="fbRh">–</b></div>
        </div>
        <figure id="fbFotoBox" hidden style="margin:1rem 0 0"><img id="fbFoto" alt="{t("Letztes Foto aus dem Zelt", "Latest photo from the tent")}" style="width:100%;border-radius:14px;display:block"><figcaption class="ideal" id="fbFotoZeit" style="text-align:left;font-size:.8rem;margin:.3rem 0 0"></figcaption></figure>
        <figure id="fbFoto2Box" hidden style="margin:.6rem 0 0"><img id="fbFoto2" alt="{t("Zweiter Blickwinkel", "Second angle")}" style="width:100%;border-radius:14px;display:block"><figcaption class="ideal" style="text-align:left;font-size:.8rem;margin:.3rem 0 0">{t("Kamera 2", "Camera 2")}</figcaption></figure>
        <p id="fbGiessen" hidden style="margin:.9rem 0 0;padding:.7rem .9rem;border-radius:14px;border:1px solid #5aa0f0;background:rgba(59,125,216,.12)">👋 {t("Heute war jemand am Zelt. Gegossen?", "Someone was at the tent today. Watered?")} <button type="button" class="zuruecksetzen" id="fbGiessenKnopf">{t("Ja, gegossen ✓", "Yes, watered ✓")}</button> <span class="teilen-info" id="fbGiessenInfo"></span></p>
        <div class="fb-ki" style="margin-top:1.1rem;padding:1rem;border-radius:16px;border:1px solid rgba(177,151,252,.45);background:rgba(177,151,252,.08)">
          <b>🤖 {t("Frag dein Zelt", "Ask your tent")}</b>
          <p class="ideal" style="text-align:left;font-size:.85rem;margin:.3rem 0 .6rem">{t("Die KI schaut sich die Werte der letzten 24 Stunden und das letzte Foto an und sagt dir, was gut läuft und was du tun solltest.", "The AI looks at the last 24 hours of readings and the latest photo and tells you what's going well and what to do.")}</p>
          <div style="display:flex;gap:.5rem"><input id="fbFrage" type="text" maxlength="300" placeholder="{t("Wie geht es meinem Zelt?", "How is my tent doing?")}" style="flex:1"><button type="button" class="teilen-knopf" id="fbFragen">{t("Fragen", "Ask")}</button></div>
          <div id="fbAntwort" aria-live="polite" style="margin-top:.7rem"></div>
          <p class="ideal" style="text-align:left;font-size:.75rem;margin:.5rem 0 0">{t("Werte und Foto gehen zur Auswertung an Cloudflare und Anthropic (USA) und werden nicht gespeichert. 5 Fragen pro Tag.", "Readings and photo are sent to Cloudflare and Anthropic (USA) for analysis and are not stored. 5 questions per day.")}</p>
        </div>
        <h3 style="margin:1.2rem 0 .3rem">{t("Letzte 24 Stunden", "Last 24 hours")}</h3>
        <div id="fbKurve" style="color:var(--text)"></div>
        <p class="ideal" style="text-align:left;font-size:.8rem;margin:.2rem 0 0">{t("Orange: Temperatur · Blau: Luftfeuchte · Gelbe Fläche: Licht an", "Orange: temperature · Blue: humidity · Yellow area: light on")}</p>
        <h3 style="margin:1.2rem 0 .3rem">{t("Meldungen", "Alerts")}</h3>
        <ul id="fbMeldungen" style="list-style:none;padding:0;margin:0;display:grid;gap:.35rem"></ul>
        <p class="ideal" style="text-align:left;font-size:.82rem;margin:1rem 0 0">{t("Tipp: Diese Seite zum Startbildschirm hinzufügen, dann ist dein Zelt immer einen Tipp entfernt. Aktualisiert sich jede Minute.", "Tip: add this page to your home screen so your tent is always one tap away. Refreshes every minute.")}</p>
      </div>
      <style>.fb-k{{margin:0;padding:.9rem;text-align:center;border-radius:14px}}.fb-k span{{display:block;color:var(--muted);font-size:.85rem}}.fb-k b{{display:block;font-size:1.7rem;line-height:1.2;white-space:nowrap}}</style>
    </section>
    <script src="{p}einheiten.js?v=1"></script>
    <script src="{p}fernblick.js?v=5"></script>'''


# ---------------------------------------------------------------- Geruchs-Ampel
def geruch_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f'''
    <section class="card" id="geruchAmpel">
      <div><label for="grOrt">{t("Ort oder Postleitzahl", "Town or ZIP code")}</label>
        <div style="display:flex;gap:.5rem"><input id="grOrt" type="text" autocomplete="off" style="flex:1"><button type="button" class="teilen-knopf" id="grSuchen">{t("Los", "Go")}</button></div>
        <p style="margin:.4rem 0 0"><button type="button" class="zuruecksetzen" id="grStandort">📍 {t("Mein Standort", "My location")}</button></p></div>
      <div class="eingaben" style="margin-top:.9rem">
        <div><label for="grRichtung">{t("Wo wohnt der Nachbar? (Himmelsrichtung von der Pflanze aus)", "Where's the neighbour? (direction from the plant)")}</label><select id="grRichtung" class="kein-segment"></select></div>
        <div><label for="grPhase">{t("Phase", "Stage")}</label><select id="grPhase"><option value="wachstum">{t("Wachstum", "Veg")}</option><option value="bluete" selected>{t("Blüte", "Flower")}</option><option value="spaet">{t("Späte Blüte", "Late flower")}</option></select></div>
      </div>
      <p class="ideal" id="grStatus" aria-live="polite" style="text-align:left;margin:.7rem 0 0"></p>
      <div id="grErgebnis" hidden style="margin-top:1rem">
        <div id="grJetzt"></div>
        <h3 style="margin:1.1rem 0 .4rem">{t("Die nächsten 48 Stunden", "Next 48 hours")}</h3>
        <div id="grVerlauf" class="gr-verlauf"></div>
        <p class="ideal" style="text-align:left;font-size:.8rem;margin:.3rem 0 0">{t("Pfeil: wohin der Wind zieht. Farbe: Geruch Richtung Nachbar (grün wenig, gelb etwas, rot viel).", "Arrow: where the wind blows to. Colour: smell toward the neighbour (green little, yellow some, red a lot).")}</p>
        <p id="grTipp" style="margin:.9rem 0 0"></p>
      </div>
      <style>.gr-verlauf{{display:grid;grid-template-columns:repeat(8,1fr);gap:.3rem}}.gr-b{{display:flex;flex-direction:column;align-items:center;gap:.15rem;font-size:.72rem;color:var(--muted)}}.gr-b span{{width:100%;height:26px;border-radius:7px}}.gr-b small{{font-size:.68rem;white-space:nowrap}}.gr-b i{{font-style:normal;font-size:1rem;color:var(--text)}}</style>
    </section>

    <section class="card">
      <h2>{t("So hältst du den Geruch klein", "How to keep the smell down")}</h2>
      <ul>
        <li>{t("Arbeiten an der Pflanze (Entlauben, Ernten) auf Zeiten legen, in denen der Wind vom Nachbarn weg weht. Berührte Blüten riechen am stärksten.", "Do plant work (defoliating, harvesting) when the wind blows away from the neighbour. Touched buds smell the most.")}</li>
        <li>{t("Windstille Abende sind tückisch: Der Geruch steht dann rund um die Pflanze.", "Calm evenings are tricky: the smell lingers all around the plant.")}</li>
        <li>{t("Duftende Nachbarpflanzen wie Lavendel, Rosmarin oder Tomaten überdecken einen Teil.", "Fragrant companions like lavender, rosemary or tomatoes mask some of it.")}</li>
        <li>{t("Sortenwahl: Manche Sorten riechen deutlich weniger. Beim Kauf auf „geruchsarm“ achten.", "Strain choice: some strains smell much less. Look for “low odour”.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Eine Schätzung aus Windrichtung, Windstärke und Temperatur, ohne Gewähr. Wetterdaten: <a href=\'https://open-meteo.com/\' target=\'_blank\' rel=\'noopener\'>Open-Meteo</a>. Dein Ort geht nur an Open-Meteo, nicht an uns. Pflanzen müssen vor dem Zugriff durch Kinder, Jugendliche und Dritte geschützt sein.", "An estimate from wind direction, speed and temperature, no guarantee. Weather data: <a href=\'https://open-meteo.com/\' target=\'_blank\' rel=\'noopener\'>Open-Meteo</a>. Your location is only sent to Open-Meteo, not to us. Plants must be protected from access by children, teenagers and third parties.")}</p>
    </section>
    <script src="{p}einheiten.js?v=1"></script>
    <script src="{p}geruch.js?v=1"></script>'''


# ---------------------------------------------------------------- Lichtleck-Scanner
def leck_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f'''
    <section class="card">
      <h2 style="margin-top:0">{t("So suchst du Lichtlecks", "How to find light leaks")}</h2>
      <ol>
        <li>{t("Zimmerlicht an, Zelt zu, Growlampe aus.", "Room light on, tent closed, grow light off.")}</li>
        <li>{t("Mit dem Handy ins Zelt (oder durch einen kleinen Spalt) und die Kamera langsam über Reißverschlüsse, Nähte, Ecken und Lüftungsöffnungen führen.", "Go into the tent with your phone (or through a small gap) and slowly move the camera over zippers, seams, corners and vents.")}</li>
        <li>{t("Wo Licht reinkommt, leuchtet es gelb bis weiß. Mit „Spitzen halten“ bleiben gefundene Stellen sichtbar.", "Where light gets in, it glows yellow to white. With “Hold peaks” found spots stay visible.")}</li>
      </ol>
    </section>

    <section class="card" id="lichtleckScanner">
      <div class="eingaben">
        <div><label for="llEmpf">{t("Empfindlichkeit", "Sensitivity")}</label><input id="llEmpf" type="range" min="40" max="230" value="150"></div>
      </div>
      <div class="optionen" style="margin-top:.8rem"><label><input type="checkbox" id="llHalten" checked> {t("Spitzen halten (gefundene Stellen bleiben sichtbar)", "Hold peaks (found spots stay visible)")}</label></div>
      <p style="margin:1rem 0 0;display:flex;gap:.6rem;flex-wrap:wrap">
        <button type="button" class="teilen-knopf" id="llStart">🔦 {t("Scanner starten", "Start scanner")}</button>
        <button type="button" class="zuruecksetzen" id="llStopp" hidden>⏹️ {t("Stoppen", "Stop")}</button>
        <button type="button" class="zuruecksetzen" id="llFoto" hidden>📷 {t("Bild speichern", "Save image")}</button>
      </p>
      <p class="ideal" id="llInfo" aria-live="polite" style="text-align:left;margin:.7rem 0 0"></p>
      <canvas id="llBild" hidden style="width:100%;border-radius:14px;margin-top:.6rem;background:#000;display:block"></canvas>
      <video id="llVideo" playsinline muted hidden></video>
    </section>

    <section class="card">
      <h2>{t("Warum das wichtig ist", "Why it matters")}</h2>
      <p style="margin-top:0">{t("Photoperiodische Pflanzen brauchen in der Blüte 12 Stunden echte Dunkelheit. Schon kleine Lichtspalten können sie stressen, im schlimmsten Fall bilden sie Zwitterblüten mit Samen. Zum Dauer-Überwachen gibt es den <a href=\'zeltwaechter.html\'>Zeltwächter</a>.", "Photoperiod plants need 12 hours of real darkness in flower. Even small light gaps can stress them, and in the worst case they form hermaphrodite flowers with seeds. For constant monitoring use the <a href=\'tent-guard.html\'>tent guard</a>.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Das Kamerabild wird nur auf deinem Gerät ausgewertet und nicht gespeichert oder hochgeladen.", "The camera image is only processed on your device and is not stored or uploaded.")}</p>
    </section>
    <script src="{p}lichtleck.js?v=1"></script>'''


# ---------------------------------------------------------------- Topf-Waage
def waage_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f"""
    <section class="card">
      <h2 style="margin-top:0">{t("So geht's", "How it works")}</h2>
      <ol>
        <li>{t("Topf wiegen, wenn er trocken ist und gegossen werden muss (Personenwaage oder Kofferwaage reicht).", "Weigh the pot when it's dry and needs water (a bathroom or luggage scale is enough).")}</li>
        <li>{t("Gießen, kurz abtropfen lassen und nochmal wiegen.", "Water it, let it drip for a moment and weigh again.")}</li>
        <li>{t("Ab jetzt nur noch das aktuelle Gewicht eintragen. Die Seite sagt dir, wie viel Wasser noch drin ist und wann du gießen musst.", "From now on just enter the current weight. The page tells you how much water is left and when to water.")}</li>
      </ol>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Tipp: Auf der Personenwaage erst dich allein wiegen, dann mit Topf im Arm. Der Unterschied ist das Topfgewicht.", "Tip: on a bathroom scale weigh yourself first, then holding the pot. The difference is the pot's weight.")}</p>
    </section>

    <section class="card" id="topfWaage">
      <h2 style="margin-top:0">{t("Neuer Topf", "New pot")}</h2>
      <div class="eingaben">
        <div><label for="twName">{t("Name", "Name")}</label><input id="twName" maxlength="40" placeholder="{t("z. B. Topf links", "e.g. left pot")}"></div>
        <div><label for="twTrocken">{t("Trocken", "Dry")} <small>(kg)</small></label><input id="twTrocken" inputmode="decimal" placeholder="4,2"></div>
        <div><label for="twNass">{t("Frisch gegossen", "Just watered")} <small>(kg)</small></label><input id="twNass" inputmode="decimal" placeholder="7,0"></div>
      </div>
      <p style="margin:.9rem 0 0"><button type="button" class="teilen-knopf" id="twNeu">➕ {t("Topf anlegen", "Add pot")}</button> <span class="teilen-info" id="twInfo" aria-live="polite"></span></p>
      <div id="twListe" style="margin-top:.6rem"></div>
    </section>

    <section class="card">
      <h2>{t("Warum wiegen besser ist als der Fingertest", "Why weighing beats the finger test")}</h2>
      <p style="margin-top:0">{t("Der Finger fühlt nur die obersten Zentimeter. Das Gewicht zeigt das Wasser im ganzen Topf. So gießt du weder zu früh (Wurzeln faulen) noch zu spät (Pflanze hängt). Wie viel ein Topf braucht, zeigt der <a href=\'giess-rechner.html\'>Gieß-Rechner</a>.", "Your finger only feels the top few centimeters. The weight shows the water in the whole pot. So you water neither too early (roots rot) nor too late (plant droops). How much a pot needs is shown by the <a href=\'watering-calculator.html\'>watering calculator</a>.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die Werte bleiben nur in deinem Browser gespeichert.", "Your values are only stored in your browser.")}</p>
    </section>
    <script src="{p}topf-waage.js?v=2"></script>"""


# ---------------------------------------------------------------- Urlaubs-Check
def urlaub_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    opt = lambda werte, wahl: "".join(f'<option value="{v}"{" selected" if v == wahl else ""}>{n}</option>' for v, n in werte)
    return f"""
    <section class="card">
      <h2 style="margin-top:0">{t("Deine Reise", "Your trip")}</h2>
      <p class="ideal" id="ucVorbelegt" hidden style="text-align:left;margin-top:0">✓ {t("Phase und Medium aus deinem Grow übernommen.", "Phase and medium taken from your grow.")}</p>
      <div class="eingaben">
        <div><label for="ucTage">{t("Wie viele Tage bist du weg?", "How many days are you away?")}</label><input id="ucTage" type="number" min="1" max="30" value="7" inputmode="numeric"></div>
        <div><label for="ucPhase">{t("Phase", "Phase")}</label><select id="ucPhase" class="kein-segment">{opt([("keimling", t("Keimling", "Seedling")), ("wachstum", t("Wachstum", "Veg")), ("bluete", t("Blüte", "Flower")), ("reife", t("Kurz vor der Ernte", "Close to harvest"))], "wachstum")}</select></div>
        <div><label for="ucMedium">{t("Medium", "Medium")}</label><select id="ucMedium" class="kein-segment">{opt([("erde", t("Erde", "Soil")), ("coco", "Coco"), ("hydro", t("Hydro / DWC", "Hydro / DWC"))], "erde")}</select></div>
        <div><label for="ucTopf">{t("Topfgröße", "Pot size")} <small>({t("Liter", "liters")})</small></label><input id="ucTopf" type="number" min="1" max="100" value="11" inputmode="decimal"></div>
        <div><label for="ucHilfe">{t("Schaut jemand vorbei?", "Is someone checking in?")}</label><select id="ucHilfe" class="kein-segment">{opt([("nein", t("Nein, niemand", "No, nobody")), ("einmal", t("Ja, einmal in der Mitte", "Yes, once halfway")), ("oft", t("Ja, alle 2 Tage", "Yes, every 2 days"))], "nein")}</select></div>
      </div>
    </section>

    <section class="card ergebnis">
      <h2 style="margin-top:0">{t("Können deine Pflanzen allein bleiben?", "Can your plants stay alone?")}</h2>
      <div id="ucErgebnis"></div>
    </section>

    <section class="card">
      <h2 style="margin-top:0">✅ {t("Deine Checkliste", "Your checklist")}</h2>
      <ul class="uc-liste" id="ucListe"></ul>
    </section>

    <section class="card" id="ucZettelKarte" hidden>
      <h2 style="margin-top:0">📝 {t("Zettel für deine Vertretung", "Note for your helper")}</h2>
      <p class="ideal" style="text-align:left;margin-top:0">{t("Einfach kopieren und per Nachricht schicken oder ausdrucken. Du kannst den Text vorher ändern.", "Just copy and send it as a message or print it. You can edit the text first.")}</p>
      <textarea id="ucZettel" rows="8" style="width:100%;box-sizing:border-box"></textarea>
      <p style="margin:.6rem 0 0"><button type="button" class="teilen-knopf" id="ucKopieren">📋 {t("Zettel kopieren", "Copy note")}</button> <span class="teilen-info" id="ucKopiert" aria-live="polite"></span></p>
    </section>
    <style>.uc-ampel{{border-radius:14px;padding:.9rem 1rem;border:1px solid var(--border)}}.uc-ampel b{{display:block;font-size:1.25rem;margin-bottom:.25rem}}
      .uc-gruen{{border-color:var(--accent);background:rgba(155,225,93,.10)}}.uc-gelb{{border-color:#d9a21b;background:rgba(217,162,27,.10)}}.uc-rot{{border-color:#e5533d;background:rgba(229,83,61,.10)}}
      .uc-ernte{{margin:.7rem 0 0;padding:.7rem .9rem;border-radius:12px;border:1px solid #d9a21b}}
      .uc-liste{{list-style:none;padding:0;margin:0}}.uc-liste li{{margin:.45rem 0}}.uc-liste .uc-wann{{margin-top:1rem;font-weight:700;color:var(--accent);font-size:.9rem;text-transform:uppercase;letter-spacing:.05em}}
      .uc-liste label{{display:flex;gap:.6rem;align-items:flex-start;cursor:pointer}}.uc-liste input{{margin-top:.25rem;flex:none;width:1.2rem;height:1.2rem}}.uc-liste label span{{flex:1}}</style>
    <script src="{p}grow-guide-kern.js?v=4"></script>
    <script src="{p}urlaubs-check.js?v=1"></script>"""



# ---------------------------------------------------------------- Datensicherung
def sicherung_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f"""
    <section class="card">
      <h2 style="margin-top:0">💾 {t("Sicherung herunterladen", "Download a backup")}</h2>
      <p style="margin-top:0">{t("Das ist gerade in diesem Browser gespeichert:", "This is stored in this browser right now:")}</p>
      <div id="dsGeraet"><p class="ideal" style="text-align:left">{t("Wird geladen …", "Loading …")}</p></div>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;align-items:center;margin:.9rem 0 0">
        <button type="button" class="teilen-knopf" id="dsSichern">⬇ {t("Sicherung herunterladen", "Download backup")}</button>
        <label style="font-size:.95rem;display:inline-flex;gap:.4rem;align-items:center;margin:0;font-weight:400"><input type="checkbox" id="dsMitFotos" checked style="width:auto;margin:0"> {t("mit Fotos", "with photos")}</label>
      </p>
      <p id="dsSichernInfo" aria-live="polite" style="margin:.5rem 0 0"></p>
      <p class="ideal" style="text-align:left;margin:.6rem 0 0">{t("Enthalten: laufender Grow mit Plan und Aufgaben, Tagebuch mit Fotos, Profil, Dünger-Vorrat, Abgabebuch, Vereinsdaten und deine Einstellungen. Nicht enthalten: Zeltwächter-Bilder und Zeitraffer.", "Included: current grow with plan and tasks, diary with photos, profile, nutrient stock, club data and your settings. Not included: tent guard pictures and time-lapse.")}</p>
    </section>

    <section class="card">
      <h2 style="margin-top:0">⬆ {t("Sicherung wiederherstellen", "Restore a backup")}</h2>
      <p style="margin-top:0">{t("Wähle eine Sicherungsdatei. Du siehst erst eine Vorschau, bevor etwas geändert wird. Auch alte Sicherungen aus dem Tagebuch funktionieren.", "Choose a backup file. You'll see a preview before anything changes. Old diary backups work too.")}</p>
      <label class="teilen-knopf ds-datei-knopf">📂 {t("Datei auswählen", "Choose file")}<input id="dsDatei" type="file" accept="application/json,.json" hidden></label>
      <div id="dsVorschau" hidden style="margin-top:1rem">
        <div id="dsVergleich"></div>
        <fieldset id="dsModusWahl" class="ds-modus">
          <legend>{t("Was soll passieren?", "What should happen?")}</legend>
          <label><input type="radio" name="dsModus" id="dsModusErgaenzen" value="ergaenzen" checked> <span><b>{t("Ergänzen (empfohlen)", "Add (recommended)")}</b><br><small>{t("Nichts auf diesem Gerät wird überschrieben. Was fehlt, kommt aus der Datei dazu, z. B. Grows und Einträge.", "Nothing on this device is overwritten. Whatever is missing is added from the file, e.g. grows and entries.")}</small></span></label>
          <label><input type="radio" name="dsModus" id="dsModusErsetzen" value="ersetzen"> <span><b>{t("Ersetzen", "Replace")}</b><br><small>{t("Deine Grow-Daten sind danach genau wie in der Datei.", "Afterwards your grow data is exactly as in the file.")}</small></span></label>
        </fieldset>
        <p id="dsWarnung" class="ds-warnung" hidden>⚠ {t("Beim Ersetzen gehen Änderungen verloren, die nach dem Datum der Sicherung gemacht wurden. Der jetzige Stand wird vorher gemerkt, du kannst es rückgängig machen.", "Replacing loses changes made after the backup date. The current state is saved first, so you can undo it.")}</p>
        <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:.8rem 0 0">
          <button type="button" class="teilen-knopf" id="dsWiederherstellen">{t("Sicherung übernehmen", "Restore backup")}</button>
          <button type="button" id="dsAbbrechen">{t("Abbrechen", "Cancel")}</button>
        </p>
      </div>
      <div id="dsErgebnis" aria-live="polite" style="margin-top:.8rem"></div>
    </section>

    <section class="card">
      <h2 style="margin-top:0">🕒 {t("Automatische Sicherung auf diesem Gerät", "Automatic backup on this device")}</h2>
      <p style="margin-top:0">{t("Einmal am Tag merkt sich der Grow-Rechner deinen Stand, die letzten 7 Tage bleiben. Das hilft, wenn du aus Versehen etwas gelöscht hast. Es hilft nicht, wenn der Browser alles löscht. Dafür brauchst du die Datei oben.", "Once a day the Grow Calculator remembers your data, the last 7 days are kept. This helps if you deleted something by mistake. It doesn't help if the browser deletes everything. For that you need the file above.")}</p>
      <div id="dsStaende"></div>
      <p id="dsStandInfo" aria-live="polite" style="margin:.5rem 0 0"></p>
    </section>

    <section class="card">
      <h2 style="margin-top:0">🔒 {t("Speicher in diesem Browser", "Storage in this browser")}</h2>
      <div id="dsSpeicher"></div>
    </section>
    <style>.ds-liste{{margin:.2rem 0 0;padding-left:1.2rem}}.ds-liste li{{margin:.25rem 0}}
      .ds-tabelle-rahmen{{overflow-x:auto}}.ds-tabelle{{width:100%;border-collapse:collapse;font-size:.95rem}}.ds-tabelle th,.ds-tabelle td{{padding:.4rem .5rem;border:0;border-bottom:1px solid var(--border);text-align:left;color:var(--text);font-weight:400}}.ds-tabelle tbody th{{font-weight:600}}.ds-tabelle thead th{{font-size:.85rem;color:var(--muted)}}
      .ds-modus{{border:1px solid var(--border);border-radius:12px;padding:.6rem .9rem;margin:.9rem 0 0}}.ds-modus legend{{font-weight:700;padding:0 .3rem}}.ds-modus label{{display:flex;gap:.6rem;align-items:flex-start;margin:.45rem 0;cursor:pointer}}.ds-modus input{{margin-top:.3rem;flex:none;width:auto}}.ds-modus label{{font-weight:400}}
      .ds-warnung{{margin:.7rem 0 0;padding:.6rem .8rem;border-radius:10px;border:1px solid #d9a21b;background:rgba(217,162,27,.10)}}
      .ds-fehler{{margin:0;padding:.6rem .8rem;border-radius:10px;border:1px solid #e5533d;background:rgba(229,83,61,.10)}}
      .ds-ok{{margin:0;padding:.7rem .9rem;border-radius:10px;border:1px solid var(--accent);background:rgba(155,225,93,.10)}}.ds-link-knopf{{display:inline-block;padding:.45rem .9rem;text-decoration:none}}
      .ds-staende{{list-style:none;padding:0;margin:0}}.ds-staende li{{display:flex;justify-content:space-between;gap:.6rem;align-items:center;padding:.55rem 0;border-bottom:1px solid var(--border)}}.ds-staende li:last-child{{border-bottom:0}}
      .ds-datei-knopf{{display:inline-block;padding:.55rem 1rem;border:1px solid var(--accent);cursor:pointer;margin:0;font-weight:600}}
      .ds-art{{font-size:.8rem;color:var(--muted)}}.ds-aktionen{{display:flex;gap:.4rem;flex:none}}</style>
    <script src="{p}datensicherung-seite.js?v=2"></script>"""


# ---------------------------------------------------------------- Wie laut ist mein Zelt?
def laut_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f"""
    <section class="card" id="zeltLaut">
      <h2 style="margin-top:0">{t("Messen", "Measure")}</h2>
      <p style="margin-top:0">{t("Stell dich dorthin, wo es stören könnte, zum Beispiel ans Bett oder an die Wand zum Nachbarn. Zuerst mit laufendem Zelt messen, dann (wenn möglich) einmal mit ausgeschalteten Lüftern.", "Stand where it might bother someone, e.g. by the bed or at the wall to your neighbour. First measure with the tent running, then (if possible) once with the fans off.")}</p>
      <p style="display:flex;gap:.6rem;flex-wrap:wrap;margin:0">
        <button type="button" class="teilen-knopf" id="zlZelt">🔊 {t("Mit Zelt messen", "Measure with tent")}</button>
        <button type="button" class="zuruecksetzen" id="zlRuhe">🤫 {t("Ohne Zelt messen", "Measure without tent")}</button></p>
      <div style="margin-top:1rem;height:16px;border-radius:8px;background:rgba(255,255,255,.08);overflow:hidden"><div id="zlBalken" style="height:100%;width:0;background:linear-gradient(90deg,#9be15d,#f1c36b,#e0704f)"></div></div>
      <p style="margin:.4rem 0 0;font-size:2rem;font-weight:700" id="zlLive">– dB</p>
      <p class="ideal" id="zlInfo" aria-live="polite" style="text-align:left;margin:.3rem 0 0"></p>
      <div id="zlErgebnis" hidden style="margin-top:.8rem;padding:.8rem 1rem;border-radius:14px;background:rgba(155,225,93,.07);border:1px solid rgba(155,225,93,.35)"></div>
      <details style="margin-top:.8rem"><summary>{t("Genauer machen (Kalibrieren)", "Make it more accurate (calibrate)")}</summary>
        <p class="ideal" style="text-align:left;font-size:.85rem">{t("Handy-Mikrofone sind nicht geeicht, die Werte sind Schätzungen. Hast du ein echtes Schallpegel-Messgerät oder eine Mess-App mit bekanntem Wert, kannst du hier die Abweichung eintragen.", "Phone microphones aren't calibrated, readings are estimates. If you have a real sound level meter or an app with a known value, enter the difference here.")}</p>
        <label for="zlKalib">{t("Korrektur in dB", "Correction in dB")}</label> <input id="zlKalib" type="number" step="1" min="-30" max="30" value="0" style="width:6rem"></details>
    </section>

    <section class="card">
      <h2>{t("So wird dein Zelt leiser", "How to make your tent quieter")}</h2>
      <ul>
        <li>{t("<b>EC-Lüfter drosseln:</b> Auf 50 bis 70 % ist er oft nur halb so laut und reicht meistens noch. Wie viel Luft du brauchst, zeigt der <a href=\'zelt-rechner.html\'>Abluft-Rechner</a>.", "<b>Throttle the EC fan:</b> at 50–70 % it's often half as loud and usually still enough. How much airflow you need: <a href=\'grow-tent-calculator.html\'>exhaust calculator</a>.")}</li>
        <li>{t("<b>Schalldämpfer</b> hinter den Lüfter setzen.", "<b>Add a silencer</b> after the fan.")}</li>
        <li>{t("<b>Lüfter aufhängen</b> statt aufstellen, mit Gummi oder Gurten. Dann überträgt sich kein Brummen auf Boden und Wand.", "<b>Hang the fan</b> instead of standing it, with rubber or straps, so no hum travels into floor and walls.")}</li>
        <li>{t("<b>Schlauch gerade und straff</b> verlegen. Knicke und Falten pfeifen.", "<b>Keep the duct straight and taut.</b> Kinks and folds whistle.")}</li>
        <li>{t("<b>Zelt nicht direkt an die Wand</b> zum Nachbarn stellen.", "<b>Don't put the tent right against</b> the wall to your neighbour.")}</li>
      </ul>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Das Mikrofon wird nur im Browser ausgewertet. Es wird nichts aufgenommen, gespeichert oder gesendet. Gegen Geruch hilft die <a href=\'geruchs-ampel.html\'>Geruchs-Ampel</a>.", "The microphone is only analysed in your browser. Nothing is recorded, stored or sent. For smell, see the <a href=\'smell-forecast.html\'>smell forecast</a>.")}</p>
    </section>
    <script src="{p}zelt-laut.js?v=2"></script>"""


# ---------------------------------------------------------------- Stretch-Rechner
def stretch_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f"""
    <section class="card" id="stretchRechner">
      <div class="eingaben">
        <div><label for="stHoehe">{t("Pflanze jetzt", "Plant now")} <small>(cm, {t("ab Erde", "from soil")})</small></label><input id="stHoehe" type="number" inputmode="decimal" min="0" value="35"></div>
        <div><label for="stTyp">{t("Sorte", "Strain")}</label><select id="stTyp">
          <option value="indica">{t("Indica-lastig (streckt wenig)", "Indica-dominant (stretches little)")}</option>
          <option value="hybrid" selected>{t("Hybrid", "Hybrid")}</option>
          <option value="sativa">{t("Sativa-lastig (streckt stark)", "Sativa-dominant (stretches a lot)")}</option></select></div>
        <div><label for="stZelt">{t("Zelthöhe", "Tent height")} <small>(cm)</small></label><input id="stZelt" type="number" inputmode="decimal" value="180"></div>
        <div><label for="stTopf">{t("Topf + Untersetzer", "Pot + saucer")} <small>(cm)</small></label><input id="stTopf" type="number" inputmode="decimal" value="30"></div>
        <div><label for="stLampe">{t("Lampe + Aufhängung", "Light + hangers")} <small>(cm)</small></label><input id="stLampe" type="number" inputmode="decimal" value="25"></div>
        <div><label for="stAbstand">{t("Mindestabstand Lampe", "Min. light distance")} <small>(cm)</small></label><input id="stAbstand" type="number" inputmode="decimal" value="30"></div>
      </div>
      <div id="stErgebnis" hidden style="margin-top:1rem"></div>
    </section>

    <section class="card">
      <h2>{t("Was ist der Stretch?", "What is the stretch?")}</h2>
      <p style="margin-top:0">{t("In den ersten 2 bis 3 Wochen nach der Umstellung auf 12/12 schießen photoperiodische Pflanzen in die Höhe. Indica-lastige Sorten wachsen dabei oft um die Hälfte bis das Doppelte, Sativa-lastige können sich verdreifachen. Die Werte hier sind Faustregeln, jede Genetik ist etwas anders.", "In the first 2–3 weeks after flipping to 12/12, photoperiod plants shoot up. Indica-dominant strains often grow by half to double, sativa-dominant ones can triple. The values here are rules of thumb, every genetic is a little different.")}</p>
      <ul>
        <li>{t("<b>Zu hoch?</b> Flach binden (LST), Spitzen umknicken (Supercropping) oder früher umstellen.", "<b>Too tall?</b> Train it low (LST), bend the tops (supercropping) or flip earlier.")}</li>
        <li>{t("<b>Mindestabstand:</b> Steht in der Anleitung deiner Lampe. Bei LED meist 30 bis 45 cm. Wie viel Licht ankommt, zeigt der <a href=\'licht-rechner.html\'>Licht-Rechner</a>.", "<b>Minimum distance:</b> it's in your light's manual, for LEDs usually 30–45 cm. How much light reaches the plant: <a href=\'light-calculator.html\'>light calculator</a>.")}</li>
        <li>{t("Autoflower stellen nicht um, für sie gilt das nur grob.", "Autoflowers don't flip, so this only roughly applies to them.")}</li>
      </ul>
    </section>
    <script src="{p}stretch.js?v=1"></script>"""


# ---------------------------------------------------------------- Zelt-Wetterbericht
def wetter_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return f"""
    <section class="card" id="zeltWetter">
      <div class="eingaben">
        <div style="grid-column:1 / -1"><label for="zwOrt">{t("Dein Ort oder deine Postleitzahl", "Your town or ZIP code")}</label>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap"><input id="zwOrt" style="flex:1;min-width:160px" placeholder="{t("z. B. Hannover", "e.g. Hanover")}">
          <button type="button" id="zwSuchen">{t("Suchen", "Search")}</button><button type="button" class="zuruecksetzen" id="zwStandort">📍 {t("Standort", "Location")}</button></div></div>
        <div><label for="zwRaum">{t("Wo steht das Zelt?", "Where is the tent?")}</label><select id="zwRaum">
          <option value="wohnung">{t("Beheizte Wohnung", "Heated home")}</option><option value="keller">{t("Keller", "Basement")}</option>
          <option value="unbeheizt">{t("Unbeheizter Raum, Garage, Gartenhaus", "Unheated room, garage, shed")}</option><option value="dach">{t("Dachboden", "Attic")}</option></select></div>
        <div><label for="zwAn">{t("Licht an um", "Lights on at")}</label><select id="zwAn">{"".join(f'<option value="{h}"{" selected" if h == 6 else ""}>{h:02d}:00</option>' for h in range(24))}</select></div>
        <div><label for="zwDauer">{t("Lichtstunden", "Light hours")}</label><select id="zwDauer"><option value="18">18/6</option><option value="20">20/4</option><option value="12">12/12</option></select></div>
        <div><label for="zwLampe">{t("Lampe macht wärmer um", "Light adds")} <small>(°C)</small></label><input id="zwLampe" type="number" step="1" min="0" max="15" value="6"></div>
      </div>
      <p class="ideal" id="zwStatus" aria-live="polite" style="text-align:left;margin:.7rem 0 0"></p>
      <div id="zwErgebnis" hidden style="margin-top:.8rem"></div>
    </section>

    <section class="card">
      <h2>{t("So funktioniert's", "How it works")}</h2>
      <p style="margin-top:0">{t("Die Seite holt die Wettervorhersage für deinen Ort und schätzt, wie sich die Temperatur draußen auf deinen Raum und dein Zelt auswirkt. Im Keller kaum, im Gartenhaus stark. Dazu kommt die Abwärme der Lampe. Läuft bei dir der <a href=\'zeltwaechter.html\'>Zeltwächter</a> mit Fernblick, vergleicht die Seite die Schätzung mit deinen echten Messwerten und wird dadurch genauer.", "The page gets the weather forecast for your place and estimates how the outside temperature affects your room and tent. Hardly in a basement, strongly in a shed. Then it adds the heat from your light. If you run the <a href=\'tent-guard.html\'>tent guard</a> with remote view, the page compares its estimate with your real readings and gets more accurate.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Dein Ort geht direkt von deinem Browser an den Wetterdienst Open-Meteo, nicht an uns. Gegen Kälte hilft der <a href=\'klima-rechner.html\'>Heizungs-Rechner</a>.", "Your location goes straight from your browser to the weather service Open-Meteo, not to us. For cold tents see the <a href=\'heating-cooling-calculator.html\'>heating calculator</a>.")}</p>
    </section>
    <script src="{p}zelt-wetter.js?v=1"></script>"""


# ---------------------------------------------------------------- Gelbtafel-Zähler
def gelbtafel_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    ds = "privacy.html#ki" if en else "datenschutz.html#ki"
    return f"""
    <section class="card">
      <h2 style="margin-top:0">{t("So geht's", "How it works")}</h2>
      <ol>
        <li>{t("Gelbtafel (Leimfalle) knapp über den Töpfen aufhängen und eine Woche hängen lassen.", "Hang a yellow sticky trap just above the pots and leave it for a week.")}</li>
        <li>{t("Tafel abnehmen und bei hellem Licht von vorne fotografieren, ganz im Bild und scharf.", "Take it down and photograph it head-on in bright light, fully in frame and sharp.")}</li>
        <li>{t("Foto hochladen. Die KI zählt, und du siehst den Vergleich zur letzten Woche. Dann neue Tafel aufhängen.", "Upload the photo. The AI counts and you see the comparison with last week. Then hang a fresh trap.")}</li>
      </ol>
    </section>

    <section class="card" id="gelbtafel">
      <label class="merken" style="align-items:flex-start;margin:0 0 .9rem"><input type="checkbox" id="gtOk" style="margin-top:.25rem"> <span>{t("Ich bin einverstanden, dass mein Foto zur Auswertung an Cloudflare und Anthropic (USA) übertragen wird. Es wird nicht gespeichert.", "I agree that my photo is sent to Cloudflare and Anthropic (USA) for analysis. It is not stored.")} <a href=\'{ds}\'>{t("Mehr dazu", "More")}</a></span></label>
      <input type="file" id="gtDatei" accept="image/*" capture="environment" hidden>
      <button type="button" class="teilen-knopf" id="gtKnopf" disabled>📷 {t("Gelbtafel fotografieren oder auswählen", "Take or choose a photo of the trap")}</button>
      <p class="ideal" id="gtStatus" aria-live="polite" style="text-align:left;margin:.8rem 0 0"></p>
      <img id="gtVorschau" alt="" hidden style="display:block;max-width:200px;border-radius:10px;margin:.8rem 0 0">
      <div id="gtErgebnis" class="ergebnis" hidden style="margin-top:1rem;text-align:left"></div>
      <div id="gtVerlauf" hidden style="margin-top:1.2rem"></div>
    </section>

    <section class="card">
      <h2>{t("Warum zählen?", "Why count?")}</h2>
      <p style="margin-top:0">{t("Ein paar Insekten auf der Tafel sind normal. Wichtig ist, ob es von Woche zu Woche mehr werden. Wer früh merkt, dass die Zahl steigt, kommt meist mit Nützlingen aus und braucht kein Spritzmittel. Mehr zu den Schädlingen in der <a href=\'diagnose-trauermuecken.html\'>Diagnose Trauermücken</a> und der <a href=\'diagnose.html\'>Mangel- und Schädlings-Diagnose</a>.", "A few insects on the trap are normal. What matters is whether there are more each week. If you notice early that numbers rise, beneficial insects are usually enough and you don't need sprays. More in <a href=\'diagnosis-fungus-gnats.html\'>fungus gnats</a> and the <a href=\'diagnosis.html\'>diagnosis</a>.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Die KI kann sich verzählen, vor allem bei sehr vielen oder winzigen Tieren. Der Verlauf bleibt nur in deinem Browser.", "The AI can miscount, especially with very many or tiny insects. The history stays only in your browser.")}</p>
    </section>
    <script src="{p}gelbtafel.js?v=1"></script>"""


# ---------------------------------------------------------------- Grow-Assistent
ASSISTENT_STIL = """
    <style>
      #assistent{min-height:420px}
      .ga-fortschritt{height:8px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}
      .ga-fortschritt span{display:block;height:100%;background:linear-gradient(90deg,#9be15d,#d7f5a8,#b197fc);transition:width .3s}
      .ga-zahl{margin:.7rem 0 0;font-size:.85rem;color:var(--muted)}
      .ga-titel{margin:.2rem 0 1rem;font-size:1.6rem}
      .ga-raster{display:grid;grid-template-columns:repeat(2,1fr);gap:.7rem}
      .ga-raster.ga-3{grid-template-columns:repeat(3,1fr)} .ga-raster.ga-4{grid-template-columns:repeat(2,1fr)}
      .ga-wahl{display:flex;flex-direction:column;align-items:center;gap:.25rem;padding:1.1rem .6rem;border-radius:18px;border:2px solid var(--border);background:var(--card2,#18261c);color:var(--text);font:inherit;cursor:pointer;text-align:center}
      .ga-wahl:hover{border-color:rgba(155,225,93,.6)} .ga-wahl.ga-an{border-color:var(--accent);box-shadow:0 0 0 3px rgba(155,225,93,.18) inset}
      .ga-sym{font-size:2rem;line-height:1.1} .ga-wahl small{color:var(--muted);font-size:.8rem}
      .ga-unter{margin:1.3rem 0 .6rem;font-size:1.05rem}
      .ga-hilfe{color:var(--muted);font-size:.88rem;margin:.8rem 0 0;text-align:left}
      .ga-check{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap;margin:.6rem 0;padding:.8rem 1rem;border:1px solid var(--border);border-radius:14px}
      .ga-fuss{display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-top:1.4rem}
      .ga-liste{list-style:none;padding:0;margin:0}.ga-liste li{display:flex;align-items:center;gap:.7rem;padding:.55rem 0;border-bottom:1px solid var(--border)}.ga-liste span{width:1.6rem;text-align:center;flex:none}
      .ga-liste li>div{flex:1;min-width:0}.ga-liste small{display:block;color:var(--muted);font-size:.78rem}
      .ga-aendern{background:none;border:1px solid var(--border);border-radius:10px;color:var(--accent);font:inherit;font-size:.85rem;padding:.3rem .7rem;cursor:pointer;flex:none}
      .ga-abschnitte{display:flex;gap:.3rem;list-style:none;padding:0;margin:0 0 .7rem}
      .ga-abschnitte li{flex:1;min-width:0}
      .ga-abschnitte li>span,.ga-abschnitte li>button{display:flex;flex-direction:column;align-items:center;gap:.1rem;width:100%;padding:.35rem .1rem;border-radius:12px;font:inherit;font-size:.75rem;color:var(--muted);background:none;border:1px solid transparent;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .ga-abschnitte li>button{cursor:pointer}.ga-abschnitte li>button:hover{border-color:var(--border)}
      .ga-abschnitte i{font-style:normal;font-size:1rem}
      .ga-abschnitte li.fertig>*{color:var(--accent)}
      .ga-abschnitte li.jetzt>*{color:var(--text);font-weight:700;border-color:var(--accent);background:rgba(155,225,93,.08)}
      .ga-modus{margin:0 0 .7rem;font-size:.9rem;color:var(--muted)}
      .ga-warn{color:#f1c36b}
      .ga-fehler{margin:.9rem 0 0;padding:.6rem .9rem;border-radius:12px;background:rgba(241,195,107,.12);border:1px solid rgba(241,195,107,.5);color:#f1c36b}
      .ga-abbrechen{text-align:center;margin:1rem 0 0}.ga-abbrechen button{background:none;border:0;color:var(--muted);font:inherit;font-size:.85rem;text-decoration:underline;cursor:pointer}
      .ga-titel:focus{outline:none}
      @media (max-width:420px){.ga-raster.ga-3{grid-template-columns:repeat(2,1fr)}.ga-abschnitte li>span,.ga-abschnitte li>button{font-size:.68rem}}
    </style>"""


def assistent_inhalt(en):
    t = lambda de, e: e if en else de
    p = "../" if en else ""
    return ASSISTENT_STIL + f"""
    <section class="card" id="assistent"><p class="ideal">{t("Lädt …", "Loading …")}</p></section>
    <section class="card">
      <h2 style="margin-top:0">{t("Was passiert danach?", "What happens next?")}</h2>
      <p style="margin-top:0">{t("Du landest in deinem <a href=\'heute.html\'>Cockpit</a>: Tag, Phase, deine Aufgaben für heute und die Werkzeuge, die jetzt passen. Dein Grow steht im <a href=\'tagebuch.html\'>Tagebuch</a>, und der <a href=\'duenger-rechner.html\'>Dünger-Rechner</a> kennt deinen Dünger und deine Woche.", "You land in your <a href=\'today.html\'>cockpit</a>: day, phase, your tasks for today and the tools that fit right now. Your grow is in the <a href=\'diary.html\'>diary</a>, and the <a href=\'nutrient-calculator.html\'>nutrient calculator</a> knows your nutrients and your week.")}</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">{t("Kein Konto nötig. Alles bleibt nur auf diesem Gerät.", "No account needed. Everything stays on this device only.")}</p>
    </section>
    <script src="{p}duenger-vorlagen.js?v=7"></script>
    <script src="{p}grow-profil.js?v=4"></script>
    <script src="{p}grow-assistent.js?v=7"></script>"""


# ---------------------------------------------------------------- Vereins-Leitstand (nur DE)
def leitstand_inhalt():
    return '''
    <section class="card" id="leitstand">
      <div id="lsBildschirm" class="ls-schirm">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;flex-wrap:wrap"><p id="lsUebersicht" style="margin:0;font-weight:600"></p><button type="button" class="zuruecksetzen" id="lsVoll">⛶ Vollbild</button></div>
        <p id="lsLeer" class="ideal" style="text-align:left">Noch keine Zelte. Unten Fernblick-Links hinzufügen.</p>
        <div id="lsRaster" class="ls-raster"></div>
      </div>
      <h3 style="margin:1.3rem 0 .4rem">Zelt hinzufügen</h3>
      <div class="eingaben"><div><label for="lsNeuName">Name</label><input id="lsNeuName" type="text" maxlength="30" placeholder="z. B. Zelt 3 Blüte"></div>
        <div><label for="lsNeuLink">Fernblick-Link</label><input id="lsNeuLink" type="url" placeholder="https://grow-rechner.com/fernblick.html#…"></div></div>
      <p style="margin:.7rem 0 0"><button type="button" class="teilen-knopf" id="lsHinzu">+ Hinzufügen</button> <span class="teilen-info" id="lsInfo"></span></p>
      <h3 style="margin:1.3rem 0 .4rem">Leitstand auf anderem Gerät öffnen</h3>
      <p class="ideal" style="text-align:left;margin-top:0">Mit diesem Link öffnet z. B. der Bildschirm im Vereinsraum alle Zelte. Nur an den Vorstand oder die Verantwortlichen geben.</p>
      <div style="display:flex;gap:.5rem"><input id="lsLink" type="text" readonly style="flex:1;font-size:.85rem" aria-label="Link zum Leitstand"><button type="button" class="zuruecksetzen" id="lsKopieren">Kopieren</button></div><span class="teilen-info" id="lsLinkInfo"></span>
      <style>
        .ls-raster{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:.6rem;margin-top:.8rem}
        .ls-k{border:2px solid;border-radius:16px;padding:.7rem .8rem;background:var(--card2,#18261c)}
        .ls-kopf{display:flex;justify-content:space-between;align-items:center;gap:.4rem}.ls-kopf b{font-size:1rem}
        .ls-punkt{width:14px;height:14px;border-radius:50%;flex:none;box-shadow:0 0 12px currentColor}
        .ls-werte{display:grid;grid-template-columns:1fr 1fr;gap:.15rem .5rem;margin:.5rem 0;font-weight:600;font-size:.95rem}
        .ls-grund{font-size:.8rem;color:var(--muted);min-height:2.2em}
        .ls-fuss{display:flex;justify-content:space-between;align-items:center;margin-top:.4rem;font-size:.82rem}.ls-fuss button{background:none;border:0;color:var(--muted);cursor:pointer;font-size:.9rem}
        .ls-schirm:fullscreen{background:#0b120d;padding:2rem;overflow:auto}.ls-schirm:fullscreen .ls-raster{grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1rem}
        .ls-schirm:fullscreen .ls-werte{font-size:1.4rem}.ls-schirm:fullscreen .ls-kopf b{font-size:1.4rem}.ls-schirm:fullscreen #lsUebersicht{font-size:1.3rem}
      </style>
    </section>

    <section class="card">
      <h2>So richtet ihr den Leitstand ein</h2>
      <ol>
        <li>In jedes Zelt ein altes Handy mit dem <a href="zeltwaechter.html">Zeltwächter</a> legen, am besten mit Bluetooth-Thermometer.</li>
        <li>Im Zeltwächter „Fernblick“ einschalten und den Link kopieren.</li>
        <li>Hier jeden Link mit einem Namen hinzufügen. Fertig: Alle Zelte erscheinen mit Ampel.</li>
        <li>Den Leitstand-Link auf einem Bildschirm im Vereinsraum öffnen und „Vollbild“ tippen.</li>
      </ol>
      <p><b>Ampel:</b> Grün heißt alles im Rahmen. Gelb heißt bitte prüfen (z. B. Luftfeuchte über 65 % oder länger keine Werte). Rot heißt Alarm: Lichtleck, Luftfeuchte über 70 %, unter 16 oder über 30 °C, oder der Zeltwächter sendet seit 15 Minuten nicht mehr.</p>
      <p class="ideal" style="text-align:left;font-size:.85rem;margin-bottom:0">Die Liste der Zelte bleibt in diesem Browser und im Leitstand-Link. Die Werte kommen aus dem Fernblick und werden dort nach 3 Tagen gelöscht. Keine Namen von Mitgliedern, keine Fotos.</p>
    </section>
    <script src="leitstand.js?v=1"></script>'''


SEITEN = [
    dict(datei="strompreis-lichtplan.html", lang="de", gegenstueck="en/electricity-price-light-schedule.html", bild="stromkosten-rechner", og_typ="website",
         titel="Strompreis-Lichtplan: Licht an, wenn Strom billig ist",
         beschreibung="Mit dynamischem Stromtarif Geld sparen: Der Lichtplan holt die Börsenstrompreise für morgen und zeigt die günstigste Licht-an-Zeit für dein Growzelt, mit Ersparnis pro Monat.",
         h1="Strompreis-Lichtplan", intro="Mit einem dynamischen Stromtarif kostet jede Stunde anders. Hier siehst du, wann deine Lampe am günstigsten läuft und wie viel du damit im Monat sparst.",
         inhalt=strom_inhalt(False),
         links=[("stromkosten-rechner.html", "Stromkosten-Rechner", "Was dein Zelt im Monat an Strom kostet."), ("ratgeber-growzelt-keller-winter.html", "Growzelt im Winter", "Licht nachts an hält das Zelt warm."), ("klima-rechner.html", "Heizung & Kühlung", "Wenn das Licht nachts läuft, ändert sich auch das Klima.")],
         faq=[("Lohnt sich das ohne dynamischen Tarif?", "Nein. Mit einem Festpreis-Tarif kostet jede Stunde gleich viel, die Uhrzeit spielt dann keine Rolle. Nur bei Tarifen mit stündlichen Börsenpreisen kannst du so sparen."),
              ("Muss ich die Zeitschaltuhr jeden Tag umstellen?", "Du brauchst sie nicht. Der Lichtplan empfiehlt eine feste Zeit aus dem Durchschnitt der letzten 4 Wochen, die du einmal einstellst. Die Preise für morgen (ab etwa 13 Uhr) zeigt er nur zur Info."),
              ("Darf ich die Licht-an-Zeit einfach umstellen?", "Ja, aber in kleinen Schritten, etwa 1 bis 2 Stunden pro Tag. In der Blüte darf die Dunkelphase nie durch Licht unterbrochen werden, sonst drohen Zwitter."),
              ("Wie viel kann ich sparen?", "Das hängt von den Preisschwankungen ab. Mit einer 250-Watt-Lampe sind oft 3 bis 10 Euro im Monat drin, an windigen Tagen auch mehr.")]),
    dict(datei="en/electricity-price-light-schedule.html", lang="en", gegenstueck="strompreis-lichtplan.html", bild="en-electricity-cost-calculator", og_typ="website",
         titel="Grow Light Schedule by Electricity Price (Dynamic Tariff)",
         beschreibung="Save money with a dynamic electricity tariff: get tomorrow's market prices and the cheapest lights-on window for your grow tent, with savings per month. European power markets.",
         h1="Electricity price light schedule", intro="With a dynamic tariff every hour costs a different amount. See when your grow light runs cheapest and how much you save per month.",
         inhalt=strom_inhalt(True),
         links=[("electricity-cost-calculator.html", "Electricity cost calculator", "What your tent costs per month."), ("heating-cooling-calculator.html", "Heating & cooling", "Running lights at night changes your climate too."), ("guides.html", "Guides", "Short answers to common grow questions.")],
         faq=[("Does this help without a dynamic tariff?", "No. On a fixed-price tariff every hour costs the same, so the time of day doesn't matter. You only save with tariffs that follow hourly market prices."),
              ("Do I have to change my timer every day?", "No. The schedule recommends one fixed time based on the average of the last 4 weeks, which you set once. Tomorrow's prices (from about 1 pm CET) are only shown for info."),
              ("Can I just change my light-on time?", "Yes, but in small steps, about 1 to 2 hours per day. In flower the dark period must never be interrupted by light, or plants may turn hermaphrodite."),
              ("Does it work in the US?", "Not yet. The prices come from European power markets. US utilities with time-of-use rates usually have fixed peak hours you can check on your bill.")]),
    dict(datei="trichom-check.html", lang="de", gegenstueck="en/trichome-check.html", bild="erntezeit-rechner", og_typ="website",
         titel="Trichom-Check per Foto: Wann ernten? KI schätzt die Reife",
         beschreibung="Foto durch die Lupe machen, die KI schätzt den Anteil klarer, milchiger und bernsteinfarbener Trichome und wie viele Tage es noch bis zur Ernte sind. Kostenlos, 3 Checks pro Tag.",
         h1="Trichom-Check per Foto", intro="Wann ist der richtige Erntezeitpunkt? Mach ein Foto durch die Lupe, die KI schätzt die Farbe der Trichome und sagt dir, wie viele Tage es ungefähr noch sind.",
         inhalt=trichom_inhalt(False),
         links=[("erntezeit-rechner.html", "Erntezeit-Rechner", "Der Zeitplan bis zur Ernte, passend zu deiner Sorte."), ("ratgeber-wann-ernten.html", "Wann ernten?", "Trichome, Härchen und Blütezeit erklärt."), ("trocknungs-rechner.html", "Trocknungs-Rechner", "Nach der Ernte: richtig trocknen.")],
         faq=[("Wie genau ist der Trichom-Check?", "Es ist eine Schätzung der KI. Bei einem scharfen Foto liegt sie meist nah an dem, was du selbst unter der Lupe siehst. Prüf trotzdem mehrere Blüten, oben reifen sie oft früher als unten."),
              ("Welche Lupe brauche ich?", "Eine Clip-Lupe für die Handykamera mit 30- bis 60-facher Vergrößerung reicht. Ein Taschenmikroskop mit Licht geht auch."),
              ("Wird mein Foto gespeichert?", "Nein. Es wird im Browser verkleinert, ohne Standortdaten übertragen, ausgewertet und danach verworfen."),
              ("Wie oft kann ich prüfen?", "Bis zu 3 Mal pro Tag. Ab Woche 6 der Blüte reicht es, alle 2 bis 3 Tage zu schauen.")]),
    dict(datei="en/trichome-check.html", lang="en", gegenstueck="trichom-check.html", bild="en-harvest-calculator", og_typ="website",
         titel="Trichome Checker: When to Harvest? AI Reads Your Photo",
         beschreibung="Take a photo through a loupe and the AI estimates the share of clear, milky and amber trichomes and how many days are left until harvest. Free, 3 checks per day.",
         h1="Trichome check by photo", intro="When is the right time to harvest? Take a photo through a loupe, the AI estimates the trichome colours and tells you roughly how many days are left.",
         inhalt=trichom_inhalt(True),
         links=[("harvest-calculator.html", "Harvest calculator", "Your timeline to harvest, by strain type."), ("drying-calculator.html", "Drying calculator", "After harvest: dry it right."), ("diagnosis.html", "Plant diagnosis", "Something wrong with the leaves?")],
         faq=[("How accurate is the trichome check?", "It's an AI estimate. With a sharp photo it's usually close to what you'd see under the loupe yourself. Still check several buds, top buds often ripen earlier."),
              ("What loupe do I need?", "A clip-on loupe for your phone camera with 30x to 60x magnification is enough. A pocket microscope with light works too."),
              ("Is my photo stored?", "No. It's resized in your browser, sent without location data, analysed and then discarded."),
              ("How often can I check?", "Up to 3 times per day. From week 6 of flower, checking every 2 to 3 days is enough.")]),
    dict(datei="zeltwaechter.html", lang="de", gegenstueck="en/tent-guard.html", bild="zelt-rechner", og_typ="website",
         titel="Zeltwächter: Altes Handy bewacht dein Growzelt",
         beschreibung="Altes Handy ins Zelt, Seite öffnen, fertig: Der Zeltwächter erkennt Lichtlecks in der Dunkelphase, prüft Zeitschaltuhr und Lüfter, meldet Stromausfall und mit Bluetooth-Sensor auch zu hohe Luftfeuchte. Dazu ein automatischer Zeitraffer. Kostenlos, ohne App.",
         h1="Zeltwächter", intro="Dein altes Handy liegt in der Schublade? Leg es ins Zelt. Es meldet Lichtlecks in der Dunkelphase und Probleme mit Zeitschaltuhr oder Lüfter, und es macht nebenbei einen Zeitraffer deiner Pflanzen.",
         inhalt=waechter_inhalt(False),
         links=[("tagebuch.html", "Grow-Tagebuch", "Fotos, Notizen und Messwerte für jeden Grow."), ("strompreis-lichtplan.html", "Strompreis-Lichtplan", "Die günstigste Zeit für deine Lampe."), ("ratgeber-bluetezeit.html", "Blütezeit", "Warum die Dunkelphase in der Blüte so wichtig ist.")],
         faq=[("Welches Handy brauche ich?", "Fast jedes Handy der letzten Jahre mit Chrome oder Safari. Es braucht Strom und WLAN, eine SIM-Karte ist nicht nötig."),
              ("Werden Fotos hochgeladen?", "Nein. Fotos und Protokoll bleiben im Speicher des Wächter-Handys. Nur wenn du ein ntfy-Thema einträgst, geht bei einem Alarm eine kurze Textmeldung über ntfy.sh an dein Handy."),
              ("Leuchtet das Handy-Display nicht selbst ins Zelt?", "Darum macht der Wächter den Bildschirm komplett schwarz. Zusätzlich die Helligkeit ganz runterdrehen. Bei Handys mit OLED-Display kommt dann praktisch kein Licht mehr."),
              ("Wird mit dem Mikrofon etwas aufgenommen?", "Nein. Es wird nur alle paar Sekunden die Lautstärke gemessen, um zu merken, ob der Lüfter deutlich leiser wird. Es wird nichts gespeichert oder übertragen.")]),
    dict(datei="en/tent-guard.html", lang="en", gegenstueck="zeltwaechter.html", bild="en-grow-tent-calculator", og_typ="website",
         titel="Tent Guard: Turn an Old Phone Into a Grow Tent Monitor",
         beschreibung="Put an old phone in your grow tent and open this page: it detects light leaks in the dark period, checks your timer, notices when the fan stops and builds a time-lapse. Free, no app.",
         h1="Tent guard", intro="Got an old phone in a drawer? Put it in your tent. It alerts you to light leaks in the dark period and timer or fan problems, and it makes a time-lapse of your plants on the side.",
         inhalt=waechter_inhalt(True),
         links=[("diary.html", "Grow diary", "Photos, notes and readings for every grow."), ("electricity-price-light-schedule.html", "Electricity price light schedule", "The cheapest time for your light."), ("harvest-calculator.html", "Harvest calculator", "Your timeline to harvest.")],
         faq=[("What phone do I need?", "Almost any phone from the last few years with Chrome or Safari. It needs power and Wi-Fi, no SIM card."),
              ("Are photos uploaded?", "No. Photos and the log stay on the guard phone. Only if you enter an ntfy topic, a short text alert goes through ntfy.sh to your phone."),
              ("Doesn't the phone screen leak light itself?", "That's why the guard turns the screen completely black. Also turn the brightness all the way down. On phones with an OLED screen practically no light comes out."),
              ("Does the microphone record anything?", "No. It only measures the loudness every few seconds to notice if the fan gets much quieter. Nothing is stored or sent.")]),
    dict(datei="sprachsteuerung.html", lang="de", gegenstueck="en/voice-assistant.html", bild="duenger-rechner", og_typ="website",
         titel="Sprachsteuerung fürs Growzelt: Fragen ohne Hände",
         beschreibung="Hände voller Erde? Frag einfach laut: „Wie viel Dünger für 10 Liter in Woche 5?“ Die Seite rechnet und liest die Antwort vor. Auch VPD und alle anderen Grow-Fragen. Kostenlos, ohne App.",
         h1="Sprachsteuerung fürs Zelt", intro="Die Hände sind voller Erde und du brauchst schnell eine Zahl? Frag einfach laut. Die Seite rechnet Dünger und VPD sofort aus und liest dir die Antwort vor.",
         inhalt=sprach_inhalt(False),
         links=[("duenger-rechner.html", "Dünger-Rechner", "Alle Düngeschemata mit Woche und Stärke."), ("frage.html", "Frag den Grow-Rechner", "Die KI für alle Grow-Fragen, zum Tippen."), ("vpd-rechner.html", "VPD-Rechner", "Klima im Zelt genau einstellen.")],
         faq=[("Welche Browser gehen?", "Chrome auf Android und am PC sowie Safari auf dem iPhone. Firefox kann noch keine Sprache erkennen, dort kannst du die Frage eintippen."),
              ("Muss ich etwas installieren?", "Nein. Einfach die Seite öffnen, auf das Mikrofon tippen und den Zugriff einmal erlauben. Tipp: Seite zum Startbildschirm hinzufügen, dann ist sie mit einem Tipp da."),
              ("Wie genau sind die Dünger-Antworten?", "Genauso genau wie im Dünger-Rechner, denn es sind dieselben Herstellerschemata. Optionale Zusätze und Blattspray werden beim Vorlesen weggelassen."),
              ("Wird meine Stimme gespeichert?", "Nicht von uns. Die Spracherkennung macht dein Browser (bei Chrome über Google, bei Safari über Apple). Bei uns kommt höchstens der erkannte Text an, und auch nur bei Fragen an die KI.")]),
    dict(datei="en/voice-assistant.html", lang="en", gegenstueck="sprachsteuerung.html", bild="en-nutrient-calculator", og_typ="website",
         titel="Grow Tent Voice Assistant: Hands-Free Nutrient & VPD Answers",
         beschreibung="Hands covered in soil? Just ask out loud: “How much nutrient for 2 gallons in week 5?” The page calculates and reads the answer aloud. VPD and any grow question too. Free, no app.",
         h1="Voice assistant for your tent", intro="Hands full of soil and you need a number fast? Just ask out loud. The page calculates nutrients and VPD instantly and reads the answer to you.",
         inhalt=sprach_inhalt(True),
         links=[("nutrient-calculator.html", "Nutrient calculator", "All feeding charts by week and strength."), ("ask.html", "Ask the Grow Calculator", "The AI for any grow question, by typing."), ("vpd-calculator.html", "VPD calculator", "Dial in your tent climate.")],
         faq=[("Which browsers work?", "Chrome on Android and desktop and Safari on iPhone. Firefox can't recognise speech yet; you can type your question there."),
              ("Do I need to install anything?", "No. Open the page, tap the microphone and allow access once. Tip: add the page to your home screen so it's one tap away."),
              ("How accurate are the nutrient answers?", "As accurate as the nutrient calculator, because they use the same manufacturer charts. Optional additives and foliar sprays are left out when reading aloud."),
              ("Is my voice stored?", "Not by us. Speech recognition is done by your browser (Chrome via Google, Safari via Apple). We only receive the recognised text, and only for questions that go to the AI.")]),
    dict(datei="klima-live.html", lang="de", gegenstueck="en/live-climate.html", bild="vpd-rechner", og_typ="website",
         titel="Live-Klima per Bluetooth: VPD direkt vom Sensor",
         beschreibung="Günstiges Bluetooth-Thermometer wie das Xiaomi LYWSD03MMC mit dem Handy verbinden und Temperatur, Luftfeuchte und VPD im Growzelt live sehen. Ohne App, direkt im Browser.",
         h1="Live-Klima per Bluetooth", intro="Verbinde ein Bluetooth-Thermometer für ein paar Euro mit deinem Handy. Temperatur, Luftfeuchte und VPD aus deinem Zelt erscheinen live, ohne Abtippen.",
         inhalt=klima_inhalt(False),
         links=[("vpd-rechner.html", "VPD-Rechner", "Zielwerte und Tabelle für jede Phase."), ("vpd-tabelle.html", "VPD-Tabelle", "Alle Werte auf einen Blick."), ("zeltwaechter.html", "Zeltwächter", "Altes Handy bewacht Licht und Lüfter.")],
         faq=[("Welches Thermometer soll ich kaufen?", "Am einfachsten ist das Xiaomi Mijia LYWSD03MMC. Es kostet etwa 5 Euro, misst genau genug und funktioniert direkt."),
              ("Geht das auch auf dem iPhone?", "Safari unterstützt kein Bluetooth im Browser. Mit der kostenlosen App Bluefy klappt es auf dem iPhone trotzdem."),
              ("Warum findet mein Handy den Sensor nicht?", "Bluetooth und Standort müssen am Handy an sein. Die Hersteller-App muss geschlossen sein, weil sich der Sensor nur mit einem Gerät gleichzeitig verbindet. Und er muss in Reichweite sein."),
              ("Werden die Messwerte gespeichert?", "Nur solange die Seite offen ist, auf deinem Gerät. Mit dem CSV-Knopf kannst du sie herunterladen.")]),
    dict(datei="en/live-climate.html", lang="en", gegenstueck="klima-live.html", bild="en-vpd-calculator", og_typ="website",
         titel="Live Grow Tent VPD from a Bluetooth Sensor (Xiaomi)",
         beschreibung="Connect a cheap Bluetooth thermometer like the Xiaomi LYWSD03MMC to your phone and see temperature, humidity and VPD in your grow tent live. No app, right in the browser.",
         h1="Live climate via Bluetooth", intro="Connect a Bluetooth thermometer that costs a few euros to your phone. Temperature, humidity and VPD from your tent appear live, no typing.",
         inhalt=klima_inhalt(True),
         links=[("vpd-calculator.html", "VPD calculator", "Targets and chart for every stage."), ("vpd-chart.html", "VPD chart", "All values at a glance."), ("tent-guard.html", "Tent guard", "An old phone watches light and fan.")],
         faq=[("Which thermometer should I buy?", "The easiest is the Xiaomi Mijia LYWSD03MMC. It costs about 5 euros, is accurate enough and works out of the box."),
              ("Does it work on iPhone?", "Safari doesn't support Bluetooth in the browser. With the free Bluefy app it works on iPhone anyway."),
              ("Why can't my phone find the sensor?", "Bluetooth and location must be on. Close the manufacturer app, because the sensor connects to one device at a time. And it must be in range."),
              ("Are readings stored?", "Only while the page is open, on your device. Use the CSV button to download them.")]),
    dict(datei="fernblick.html", lang="de", gegenstueck="en/remote-view.html", bild="zelt-rechner", og_typ="website",
         titel="Fernblick: Growzelt von unterwegs überwachen",
         beschreibung="Licht, Temperatur, Luftfeuchte und VPD aus deinem Growzelt von überall sehen: Der Zeltwächter auf einem alten Handy schickt die Werte an deinen privaten Link. Kostenlos, ohne App, ohne Konto.",
         h1="Fernblick", intro="Wie geht es deinem Zelt gerade? Hier siehst du Licht, Temperatur, Luftfeuchte und VPD live, auch wenn du nicht zu Hause bist.",
         inhalt=fern_inhalt(False),
         links=[("zeltwaechter.html", "Zeltwächter", "Altes Handy bewacht Licht, Lüfter und Klima."), ("klima-live.html", "Live-Klima", "Bluetooth-Thermometer direkt am Handy."), ("vpd-rechner.html", "VPD-Rechner", "Zielwerte für jede Phase.")],
         faq=[("Was brauche ich für den Fernblick?", "Ein altes Handy im oder am Zelt mit WLAN und Ladekabel, darauf läuft der Zeltwächter. Für Temperatur und Luftfeuchte zusätzlich ein Bluetooth-Thermometer wie das Xiaomi LYWSD03MMC. Ohne Thermometer siehst du nur, ob das Licht an ist. Ohne Handy geht es mit der <a href='zeltwaechter-box.html'>Zeltwächter-Box</a> zum Selberbauen."),
              ("Wer kann meinen Fernblick sehen?", "Nur wer den Link kennt. Er enthält eine lange Zufallskennung. Teile ihn nicht öffentlich. Im Zeltwächter kannst du jederzeit einen neuen Link erstellen, dann zeigt der alte nichts mehr."),
              ("Wie lange werden die Werte gespeichert?", "Höchstens 3 Tage, danach werden sie automatisch gelöscht. Es werden keine Namen, Fotos oder Konten gespeichert."),
              ("Was heißt „Zeltwächter sendet nicht mehr“?", "Seit mehr als 15 Minuten kamen keine Werte an. Meist ist das WLAN weg, der Akku leer, der Browser geschlossen oder der Strom im Zelt ausgefallen.")]),
    dict(datei="en/remote-view.html", lang="en", gegenstueck="fernblick.html", bild="en-grow-tent-calculator", og_typ="website",
         titel="Remote View: Monitor Your Grow Tent From Anywhere",
         beschreibung="See light, temperature, humidity and VPD from your grow tent anywhere: the tent guard on an old phone sends readings to your private link. Free, no app, no account.",
         h1="Remote view", intro="How is your tent doing right now? See light, temperature, humidity and VPD live, even when you're away.",
         inhalt=fern_inhalt(True),
         links=[("tent-guard.html", "Tent guard", "An old phone watches light, fan and climate."), ("live-climate.html", "Live climate", "Bluetooth thermometer on your phone."), ("vpd-calculator.html", "VPD calculator", "Targets for every stage.")],
         faq=[("What do I need for remote view?", "An old phone in or next to the tent with Wi-Fi and a charger, running the tent guard. For temperature and humidity also a Bluetooth thermometer like the Xiaomi LYWSD03MMC. Without it you only see whether the light is on. Without a phone, build the DIY <a href='tent-guard-box.html'>tent guard box</a>."),
              ("Who can see my remote view?", "Only people who know the link. It contains a long random ID. Don't share it publicly. In the tent guard you can create a new link anytime; the old one then shows nothing."),
              ("How long are readings stored?", "At most 3 days, then they're deleted automatically. No names, photos or accounts are stored."),
              ("What does “tent guard stopped sending” mean?", "No readings for more than 15 minutes. Usually Wi-Fi is down, the battery is empty, the browser was closed or the power in the tent went out.")]),
    dict(datei="geruchs-ampel.html", lang="de", gegenstueck="en/smell-forecast.html", bild="erntezeit-rechner", og_typ="website",
         titel="Geruchs-Ampel: Zieht der Geruch zum Nachbarn?",
         beschreibung="Outdoor-Grow und Nachbarn: Die Geruchs-Ampel zeigt aus Windrichtung, Windstärke und Temperatur für die nächsten 48 Stunden, wann der Geruch Richtung Nachbar zieht und wann du am besten erntest.",
         h1="Geruchs-Ampel", intro="Draußen in der Blüte riecht es. Die Ampel zeigt dir für die nächsten 48 Stunden, wann der Wind den Geruch zum Nachbarn trägt und wann du in Ruhe an der Pflanze arbeiten kannst.",
         inhalt=geruch_inhalt(False),
         links=[("outdoor-kalender.html", "Outdoor-Kalender", "Zeitplan für draußen, mit Wetterwarnungen."), ("erntezeit-rechner.html", "Erntezeit-Rechner", "Wann deine Pflanze fertig ist."), ("trichom-check.html", "Trichom-Check", "Reife per Foto prüfen.")],
         faq=[("Wie funktioniert die Geruchs-Ampel?", "Sie holt die Windvorhersage für deinen Ort und prüft für jede Stunde, ob der Wind in Richtung deines Nachbarn weht und wie stark. Leichter Wind trägt Geruch am weitesten, starker Wind verdünnt ihn, bei Windstille steht er rund um die Pflanze. Wärme und späte Blüte verstärken alles."),
              ("Werden meine Standortdaten gespeichert?", "Nein, nicht bei uns. Der Ort geht nur an den Wetterdienst Open-Meteo. Deine Einstellungen bleiben auf deinem Gerät."),
              ("Hilft das auch beim Ernten?", "Ja. Die Ampel zeigt die beste Zeit am Tag, in der der Wind vom Nachbarn weg weht. Beim Ernten und Entlauben riechen die Pflanzen am stärksten.")]),
    dict(datei="en/smell-forecast.html", lang="en", gegenstueck="geruchs-ampel.html", bild="en-harvest-calculator", og_typ="website",
         titel="Smell Forecast: Will the Odour Drift to the Neighbours?",
         beschreibung="Outdoor grow and neighbours: the smell forecast uses wind direction, speed and temperature for the next 48 hours to show when the odour drifts toward your neighbour and when to harvest.",
         h1="Smell forecast", intro="Outdoor plants in flower smell. This forecast shows for the next 48 hours when the wind carries the smell toward your neighbour, and when you can work on your plant in peace.",
         inhalt=geruch_inhalt(True),
         links=[("harvest-calculator.html", "Harvest calculator", "When your plant will be ready."), ("trichome-check.html", "Trichome check", "Check ripeness by photo."), ("guides.html", "Guides", "Short answers to common grow questions.")],
         faq=[("How does the smell forecast work?", "It gets the wind forecast for your location and checks every hour whether the wind blows toward your neighbour and how strongly. Light wind carries smell the furthest, strong wind dilutes it, and in calm air it lingers around the plant. Heat and late flower make everything stronger."),
              ("Is my location stored?", "Not by us. The location only goes to the weather service Open-Meteo. Your settings stay on your device."),
              ("Does it help with harvesting?", "Yes. It shows the best time of day when the wind blows away from the neighbour. Harvesting and defoliating release the most smell.")]),
    dict(datei="lichtleck-scanner.html", lang="de", gegenstueck="en/light-leak-scanner.html", bild="licht-rechner", og_typ="website",
         titel="Lichtleck-Scanner: Lichtspalten im Growzelt finden",
         beschreibung="Mit der Handykamera Lichtlecks im Growzelt finden: Helle Stellen leuchten wie auf einem Wärmebild, gefundene Spalten bleiben sichtbar. Wichtig für die Dunkelphase in der Blüte. Kostenlos, ohne App.",
         h1="Lichtleck-Scanner", intro="Kommt in der Dunkelphase irgendwo Licht ins Zelt? Mit der Handykamera siehst du es sofort: Helle Stellen leuchten wie auf einem Wärmebild.",
         inhalt=leck_inhalt(False),
         links=[("zeltwaechter.html", "Zeltwächter", "Lichtlecks rund um die Uhr überwachen."), ("licht-messen.html", "Licht messen", "PPFD mit der Handykamera."), ("ratgeber-bluetezeit.html", "Blütezeit", "Warum die Dunkelphase so wichtig ist.")],
         faq=[("Wie finde ich Lichtlecks im Growzelt?", "Zimmerlicht an, Zelt zu, Growlampe aus. Dann mit der Handykamera im Zelt langsam über Reißverschlüsse, Nähte, Ecken und Lüftungsöffnungen fahren. Wo Licht reinkommt, leuchtet es im Scanner gelb bis weiß."),
              ("Was mache ich gegen Lichtlecks?", "Reißverschlüsse mit schwarzem Klebeband abdecken, Lüftungsöffnungen mit Lichtfallen oder Bögen im Rohr versehen, Status-LEDs von Geräten abkleben. Kleine Löcher in der Zeltwand mit lichtdichtem Gewebeband flicken."),
              ("Wird das Kamerabild hochgeladen?", "Nein, es wird nur auf deinem Gerät ausgewertet.")]),
    dict(datei="en/light-leak-scanner.html", lang="en", gegenstueck="lichtleck-scanner.html", bild="en-light-calculator", og_typ="website",
         titel="Light Leak Scanner: Find Light Gaps in Your Grow Tent",
         beschreibung="Find light leaks in your grow tent with your phone camera: bright spots glow like a thermal image and found gaps stay visible. Important for the dark period in flower. Free, no app.",
         h1="Light leak scanner", intro="Is light getting into your tent during the dark period? Your phone camera shows it instantly: bright spots glow like a thermal image.",
         inhalt=leck_inhalt(True),
         links=[("tent-guard.html", "Tent guard", "Monitor light leaks around the clock."), ("light-meter.html", "Light meter", "PPFD with your phone camera."), ("guides.html", "Guides", "Short answers to common grow questions.")],
         faq=[("How do I find light leaks in a grow tent?", "Room light on, tent closed, grow light off. Then slowly move your phone camera inside the tent over zippers, seams, corners and vents. Where light gets in, it glows yellow to white in the scanner."),
              ("How do I fix light leaks?", "Cover zippers with black tape, add light traps or bends to vent ducts, tape over status LEDs. Patch small holes in the tent wall with light-proof fabric tape."),
              ("Is the camera image uploaded?", "No, it is only processed on your device.")]),
    dict(datei="topf-waage.html", lang="de", gegenstueck="en/pot-weight.html", bild="giess-rechner", og_typ="website",
         titel="Topf-Waage: Gießen nach Gewicht statt nach Gefühl",
         beschreibung="Gießen nach Gewicht: Topf trocken und frisch gegossen wiegen, danach zeigt die Seite, wie viel Wasser noch drin ist, wann du gießen musst und wie viel. Mit Prognose. Kostenlos, ohne App.",
         h1="Topf-Waage", intro="Kein Rätselraten mehr beim Gießen: Wiege deinen Topf, und die Seite sagt dir, wie viel Wasser noch drin ist und wann du wieder gießen musst.",
         inhalt=waage_inhalt(False),
         links=[("giess-rechner.html", "Gieß-Rechner", "Wie viel Wasser pro Topf und Tag."), ("tagebuch.html", "Grow-Tagebuch", "Gießen und Werte festhalten."), ("diagnose-staunaesse.html", "Staunässe?", "Woran du zu viel Wasser erkennst.")],
         faq=[("Woher weiß ich, wann ich gießen muss?", "Am zuverlässigsten am Gewicht. Wiege den Topf einmal trocken und einmal frisch gegossen. Ist nur noch etwa ein Drittel des Wassers drin, ist es Zeit zum Gießen."),
              ("Welche Waage brauche ich?", "Eine Personenwaage oder eine Kofferwaage reicht. Bei der Personenwaage erst dich allein, dann mit Topf wiegen und die Differenz nehmen."),
              ("Wie viel soll ich nachgießen?", "Ungefähr so viel, wie zwischen aktuellem Gewicht und „frisch gegossen“ fehlt. Bei Coco gibst du etwas mehr, damit Ablaufwasser kommt.")]),
    dict(datei="en/pot-weight.html", lang="en", gegenstueck="topf-waage.html", bild="en-watering-calculator", og_typ="website",
         titel="Pot Weight: Water by Weight Instead of Guessing",
         beschreibung="Water by weight: weigh your pot dry and just watered, then the page shows how much water is left, when to water and how much. With forecast. Free, no app.",
         h1="Pot weight", intro="No more guessing when to water: weigh your pot and the page tells you how much water is left and when to water again.",
         inhalt=waage_inhalt(True),
         links=[("watering-calculator.html", "Watering calculator", "How much water per pot and day."), ("diary.html", "Grow diary", "Track watering and readings."), ("diagnosis-overwatering.html", "Overwatered?", "How to spot too much water.")],
         faq=[("How do I know when to water?", "Most reliably by weight. Weigh the pot once dry and once just watered. When only about a third of the water is left, it's time to water."),
              ("Which scale do I need?", "A bathroom or luggage scale is enough. On a bathroom scale weigh yourself alone, then holding the pot, and take the difference."),
              ("How much should I add?", "Roughly the difference between the current weight and “just watered”. In coco add a bit more so you get some runoff.")]),
    dict(datei="urlaubs-check.html", lang="de", gegenstueck="en/vacation-check.html", bild="giess-rechner", og_typ="website",
         titel="Urlaubs-Check: Wie lange können Cannabis-Pflanzen allein bleiben?",
         beschreibung="Urlaub mit Pflanzen im Zelt: Der Urlaubs-Check sagt dir, wie lange deine Pflanzen ohne Gießen auskommen, was du vorher vorbereiten musst und gibt dir einen Zettel für die Vertretung. Kostenlos.",
         h1="Urlaubs-Check", intro="Du fährst weg und die Pflanzen bleiben da? Hier siehst du, ob das klappt, was du vorher erledigen solltest und was deine Vertretung wissen muss.",
         inhalt=urlaub_inhalt(False),
         links=[("giess-rechner.html", "Gieß-Rechner", "Wie viel Wasser pro Topf und Tag."), ("zeltwaechter.html", "Zeltwächter", "Unterwegs Fotos und Werte aus dem Zelt sehen."), ("zelt-wetter.html", "Zelt-Wetterbericht", "Wird es im Zelt zu heiß oder zu kalt?")],
         faq=[("Wie lange kann eine Cannabis-Pflanze ohne Wasser auskommen?", "In Erde reicht ein gründlich gegossener 11-Liter-Topf im Wachstum etwa 3 bis 4 Tage, in der Blüte eher 2 bis 3. Coco trocknet schneller. Keimlinge brauchen fast täglich Wasser."),
              ("Was ist die einfachste Lösung für eine Woche Urlaub?", "Eine Bewässerung mit Wassertank, zum Beispiel ein Dochtsystem oder Tonkegel, die du ein paar Tage vorher testest. Oder jemand, der einmal in der Mitte gießt."),
              ("Soll ich vor dem Urlaub mehr düngen?", "Nein. Gib die normale Dosis. Zu viel Dünger auf einmal verbrennt die Wurzeln und lässt sich unterwegs nicht korrigieren.")]),
    dict(datei="en/vacation-check.html", lang="en", gegenstueck="urlaubs-check.html", bild="en-watering-calculator", og_typ="website",
         titel="Vacation Check: How Long Can Cannabis Plants Stay Alone?",
         beschreibung="Going away with plants in the tent? The vacation check tells you how long your plants last without watering, what to prepare and gives you a note for your helper. Free.",
         h1="Vacation check", intro="You're going away and the plants stay home? See whether that works, what to do before you leave and what your helper needs to know.",
         inhalt=urlaub_inhalt(True),
         links=[("watering-calculator.html", "Watering calculator", "How much water per pot and day."), ("tent-guard.html", "Tent guard", "See photos and readings from your tent while away."), ("tent-weather.html", "Tent weather forecast", "Will the tent get too hot or too cold?")],
         faq=[("How long can a cannabis plant go without water?", "In soil, a thoroughly watered 11 liter pot lasts about 3 to 4 days in veg and more like 2 to 3 in flower. Coco dries faster. Seedlings need water almost daily."),
              ("What's the easiest solution for a week away?", "Watering with a reservoir, for example a wick system or clay spikes, tested a few days before. Or someone who waters once halfway."),
              ("Should I feed more before leaving?", "No. Give the normal dose. Too much at once burns the roots and can't be corrected while you're away.")]),
    dict(datei="zelt-lautstaerke.html", lang="de", gegenstueck="en/tent-noise.html", bild="zelt-rechner", og_typ="website",
         titel="Wie laut ist mein Growzelt? Lautstärke mit dem Handy messen",
         beschreibung="Wie laut ist dein Growzelt? Mit dem Handy-Mikrofon messen, mit Alltagsgeräuschen vergleichen und sehen, ob es nachts stört. Mit Tipps gegen Lüfterlärm. Kostenlos, nichts wird aufgenommen.",
         h1="Wie laut ist mein Zelt?", intro="Hört man dein Zelt im Schlafzimmer oder beim Nachbarn? Miss es mit dem Handy und vergleiche mit Kühlschrank, Flüstern und Regen.",
         inhalt=laut_inhalt(False),
         links=[("zelt-rechner.html", "Abluft-Rechner", "Wie viel Luft dein Zelt wirklich braucht."), ("geruchs-ampel.html", "Geruchs-Ampel", "Zieht der Geruch zum Nachbarn?"), ("zeltwaechter.html", "Zeltwächter", "Lüfter-Ausfall und -Klang überwachen.")],
         faq=[("Wie laut darf ein Growzelt nachts sein?", "Für ruhigen Schlaf werden im Schlafzimmer nachts etwa 30 dB empfohlen. Liegt dein Zelt deutlich darüber, lohnt sich ein gedrosselter EC-Lüfter oder ein Schalldämpfer."),
              ("Wie genau ist die Messung mit dem Handy?", "Handy-Mikrofone sind nicht geeicht, die Werte sind Schätzungen auf einige dB genau. Sehr aussagekräftig ist der Vergleich: einmal mit und einmal ohne Zelt messen."),
              ("Was ist am Zelt am lautesten?", "Meist der Abluft-Lüfter und pfeifende Schläuche. Drosseln, Schalldämpfer, aufhängen statt aufstellen und gerade Schläuche bringen am meisten.")]),
    dict(datei="en/tent-noise.html", lang="en", gegenstueck="zelt-lautstaerke.html", bild="en-grow-tent-calculator", og_typ="website",
         titel="How Loud Is My Grow Tent? Measure Noise With Your Phone",
         beschreibung="How loud is your grow tent? Measure with your phone microphone, compare with everyday sounds and see if it's a problem at night. With tips against fan noise. Free, nothing is recorded.",
         h1="How loud is my tent?", intro="Can you hear your tent in the bedroom or next door? Measure it with your phone and compare with a fridge, a whisper and rain.",
         inhalt=laut_inhalt(True),
         links=[("grow-tent-calculator.html", "Exhaust calculator", "How much air your tent really needs."), ("smell-forecast.html", "Smell forecast", "Will the smell drift next door?"), ("tent-guard.html", "Tent guard", "Monitor fan failure and fan sound.")],
         faq=[("How loud can a grow tent be at night?", "For good sleep about 30 dB is recommended in a bedroom at night. If your tent is clearly above that, a throttled EC fan or a silencer is worth it."),
              ("How accurate is measuring with a phone?", "Phone microphones aren't calibrated, readings are estimates within a few dB. Comparing is very meaningful: measure once with and once without the tent."),
              ("What's the loudest part of a tent?", "Usually the exhaust fan and whistling ducts. Throttling, a silencer, hanging instead of standing and straight ducts help most.")]),
    dict(datei="stretch-rechner.html", lang="de", gegenstueck="en/stretch-calculator.html", bild="licht-rechner", og_typ="website",
         titel="Stretch-Rechner: Wie hoch wird die Pflanze in der Blüte?",
         beschreibung="Stretch-Rechner: Wie hoch wird deine Pflanze nach der Umstellung auf Blüte, und passt sie noch unter die Lampe? Mit spätestem Umstell-Zeitpunkt für dein Zelt. Kostenlos, ohne Anmeldung.",
         h1="Stretch-Rechner", intro="Nach der Umstellung auf Blüte schießt die Pflanze in die Höhe. Rechne aus, wie hoch sie wird, ob sie unter die Lampe passt und wann du spätestens umstellen solltest.",
         inhalt=stretch_inhalt(False),
         links=[("licht-rechner.html", "Licht-Rechner", "PPFD und Abstand zur Lampe."), ("growzelt-groessen.html", "Growzelt-Größen", "Welches Zelt für wie viele Pflanzen."), ("erntezeit-rechner.html", "Erntezeit-Rechner", "Wann ist die Pflanze fertig?")],
         faq=[("Wie stark streckt sich Cannabis in der Blüte?", "Als Faustregel: Indica-lastige Sorten wachsen nach der Umstellung um 50 bis 100 %, Hybride um 100 bis 150 %, Sativa-lastige um 150 bis 200 %. Der Stretch dauert meist die ersten 2 bis 3 Blütewochen."),
              ("Wann sollte ich auf Blüte umstellen?", "Spätestens, wenn die Pflanze etwa ein Drittel bis die Hälfte der nutzbaren Höhe erreicht hat. Der Rechner zeigt dir den Wert für dein Zelt."),
              ("Was tun, wenn die Pflanze zu hoch wird?", "Flach binden (LST), Spitzen vorsichtig umknicken (Supercropping), Lampe so hoch wie möglich hängen und beim nächsten Mal früher umstellen.")]),
    dict(datei="en/stretch-calculator.html", lang="en", gegenstueck="stretch-rechner.html", bild="en-light-calculator", og_typ="website",
         titel="Stretch Calculator: How Tall Will the Plant Get in Flower?",
         beschreibung="Stretch calculator: how tall will your plant get after flipping to flower, and will it still fit under the light? With the latest flip point for your tent. Free, no sign-up.",
         h1="Stretch calculator", intro="After the flip to flower, plants shoot up. Work out how tall yours will get, whether it fits under the light and when to flip at the latest.",
         inhalt=stretch_inhalt(True),
         links=[("light-calculator.html", "Light calculator", "PPFD and light distance."), ("grow-tent-sizes.html", "Grow tent sizes", "Which tent for how many plants."), ("harvest-calculator.html", "Harvest calculator", "When will the plant be ready?")],
         faq=[("How much does cannabis stretch in flower?", "Rule of thumb: indica-dominant strains grow 50–100 % after the flip, hybrids 100–150 %, sativa-dominant 150–200 %. The stretch usually lasts the first 2–3 weeks of flower."),
              ("When should I flip to flower?", "At the latest when the plant has reached about a third to half of the usable height. The calculator shows the value for your tent."),
              ("What if the plant gets too tall?", "Train it low (LST), carefully bend the tops (supercropping), hang the light as high as possible and flip earlier next time.")]),
    dict(datei="zelt-wetter.html", lang="de", gegenstueck="en/tent-weather.html", bild="klima-rechner", og_typ="website",
         titel="Zelt-Wetterbericht: Wie kalt oder heiß wird dein Growzelt?",
         beschreibung="Zelt-Wetterbericht: Aus der Wettervorhersage für deinen Ort schätzt die Seite die Temperatur in deinem Growzelt für 3 Tage, warnt vor Kälte und Hitze und schlägt den besten Lichtplan vor. Kostenlos.",
         h1="Zelt-Wetterbericht", intro="Frost angesagt oder Hitzewelle? Sieh vorher, wie warm es in deinem Zelt wird, und wann du das Licht am besten anschaltest.",
         inhalt=wetter_inhalt(False),
         links=[("klima-rechner.html", "Heizung & Kühlung", "Was tun, wenn es zu kalt oder zu heiß ist?"), ("zeltwaechter.html", "Zeltwächter", "Echte Temperatur rund um die Uhr."), ("ratgeber-growzelt-keller-winter.html", "Growzelt im Keller", "Temperatur im Winter halten.")],
         faq=[("Wie kalt darf es im Growzelt nachts werden?", "Nachts sollte es nicht unter etwa 18 °C fallen, mit Licht sind 20 bis 28 °C ideal. Zu kalt bremst das Wachstum, in der Blüte kann es Schimmel begünstigen."),
              ("Wann sollte ich im Winter das Licht anschalten?", "Am besten in den kältesten Stunden, also meist nachts bis zum Morgen. Dann heizt die Lampe genau dann, wenn es draußen am kältesten ist. Der Wetterbericht schlägt dir die beste Uhrzeit vor."),
              ("Wie genau ist die Schätzung?", "Ohne Messwerte ist es eine grobe Schätzung je nach Raum. Mit Zeltwächter und Fernblick vergleicht die Seite mit deinen echten Werten und wird deutlich genauer.")]),
    dict(datei="en/tent-weather.html", lang="en", gegenstueck="zelt-wetter.html", bild="en-heating-cooling-calculator", og_typ="website",
         titel="Tent Weather Forecast: How Cold or Hot Will Your Grow Tent Get?",
         beschreibung="Tent weather forecast: from the weather forecast for your place, the page estimates the temperature in your grow tent for 3 days, warns about cold and heat and suggests the best light schedule. Free.",
         h1="Tent weather forecast", intro="Frost coming or a heat wave? See in advance how warm your tent will get, and when to switch on the light.",
         inhalt=wetter_inhalt(True),
         links=[("heating-cooling-calculator.html", "Heating & cooling", "What to do when it's too cold or too hot."), ("tent-guard.html", "Tent guard", "Real temperature around the clock."), ("guides.html", "Guides", "Short answers to common grow questions.")],
         faq=[("How cold can a grow tent get at night?", "At night it shouldn't drop below about 18 °C (64 °F); with lights on 20–28 °C (68–82 °F) is ideal. Too cold slows growth and in flower it can encourage mold."),
              ("When should I run the light in winter?", "During the coldest hours, usually at night until morning. Then the lamp heats exactly when it's coldest outside. The forecast suggests the best time."),
              ("How accurate is the estimate?", "Without readings it's a rough estimate based on the room. With the tent guard and remote view the page compares with your real values and gets much more accurate.")]),
    dict(datei="gelbtafel-zaehler.html", lang="de", gegenstueck="en/sticky-trap-counter.html", bild="diagnose", og_typ="website",
         titel="Gelbtafel-Zähler: KI zählt Trauermücken, Thripse und Weiße Fliegen",
         beschreibung="Foto von der Gelbtafel hochladen, die KI zählt Trauermücken, Thripse, Weiße Fliegen und Blattläuse. Mit Verlauf und Vergleich zur letzten Woche, damit du Schädlinge früh erkennst. Kostenlos.",
         h1="Gelbtafel-Zähler", intro="Foto von deiner Gelbtafel, und die KI zählt die Schädlinge. Mit Verlauf siehst du sofort, ob es mehr werden.",
         inhalt=gelbtafel_inhalt(False),
         links=[("diagnose-trauermuecken.html", "Trauermücken", "Erkennen und loswerden."), ("diagnose.html", "Diagnose", "Mängel und Schädlinge finden."), ("tagebuch.html", "Grow-Tagebuch", "Alles zu deinem Grow festhalten.")],
         faq=[("Wie viele Trauermücken auf der Gelbtafel sind normal?", "Ein paar einzelne pro Woche sind kein Problem. Werden es von Woche zu Woche deutlich mehr, solltest du handeln: Erde abtrocknen lassen und Nematoden oder BTI einsetzen."),
              ("Wie oft sollte ich die Gelbtafel wechseln?", "Am besten jede Woche. Dann kannst du die Zahlen gut vergleichen und siehst, ob deine Maßnahmen wirken."),
              ("Wird mein Foto gespeichert?", "Nein. Es geht nach deiner Zustimmung zur Auswertung an Cloudflare und Anthropic und wird dort nicht gespeichert. Den Verlauf speichert nur dein Browser.")]),
    dict(datei="en/sticky-trap-counter.html", lang="en", gegenstueck="gelbtafel-zaehler.html", bild="en-diagnosis", og_typ="website",
         titel="Sticky Trap Counter: AI Counts Fungus Gnats, Thrips and Whiteflies",
         beschreibung="Upload a photo of your yellow sticky trap and the AI counts fungus gnats, thrips, whiteflies and aphids. With history and comparison to last week so you spot pests early. Free.",
         h1="Sticky trap counter", intro="Take a photo of your sticky trap and the AI counts the pests. With the history you see right away whether numbers are rising.",
         inhalt=gelbtafel_inhalt(True),
         links=[("diagnosis-fungus-gnats.html", "Fungus gnats", "Spot them and get rid of them."), ("diagnosis.html", "Diagnosis", "Find deficiencies and pests."), ("diary.html", "Grow diary", "Track everything about your grow.")],
         faq=[("How many fungus gnats on a sticky trap are normal?", "A few per week are no problem. If there are clearly more each week, act: let the soil dry out and use nematodes or BTI."),
              ("How often should I change the sticky trap?", "Ideally every week. Then you can compare the numbers and see whether your measures work."),
              ("Is my photo stored?", "No. With your consent it's sent to Cloudflare and Anthropic for analysis and not stored there. Only your browser keeps the history.")]),
    dict(datei="grow-starten.html", lang="de", gegenstueck="en/start-grow.html", bild="setup-planer", og_typ="website",
         titel="Grow starten: In 2 Minuten alles eingerichtet",
         beschreibung="Neuen Grow anlegen mit ein paar einfachen Fragen: Zelt, Lampe, Medium, Dünger, Startdatum. Danach sind Tagebuch, Grow-Guide, Dünger-Plan und alle Rechner passend eingerichtet. Kostenlos, ohne Anmeldung.",
         h1="Grow starten", intro="Ein paar einfache Fragen, eine pro Bildschirm, in 4 Abschnitten: Pflanze, Ausstattung, Start und Hilfen. Danach ist alles für deinen Grow eingerichtet.",
         inhalt=assistent_inhalt(False),
         links=[("heute.html", "Cockpit", "Dein Grow heute auf einen Blick."), ("tagebuch.html", "Grow-Tagebuch", "Werte und Fotos festhalten."), ("setup-planer.html", "Setup-Planer", "Was du für dein Zelt brauchst.")],
         faq=[("Brauche ich ein Konto?", "Nein. Alles wird nur auf deinem Gerät gespeichert."),
              ("Kann ich die Angaben später ändern?", "Ja. Öffne „Grow starten“ wieder und wähle „Angaben ändern“. Den Knopf „Angaben / neu“ findest du auch im Cockpit."),
              ("Was passiert mit meinem alten Grow?", "Er bleibt im Tagebuch erhalten. Ein neuer Grow wird zusätzlich angelegt.")]),
    dict(datei="en/start-grow.html", lang="en", gegenstueck="grow-starten.html", bild="en-setup-planner", og_typ="website",
         titel="Start Your Grow: Everything Set Up in 2 Minutes",
         beschreibung="Set up a new grow with a few simple questions: tent, light, medium, nutrients, start date. Then the diary, grow guide, feeding plan and all calculators are set up to match. Free, no sign-up.",
         h1="Start your grow", intro="A few simple questions, one per screen, in 4 sections: plant, equipment, start and helpers. Then everything is set up for your grow.",
         inhalt=assistent_inhalt(True),
         links=[("today.html", "Cockpit", "Your grow today at a glance."), ("diary.html", "Grow diary", "Track readings and photos."), ("setup-planner.html", "Setup planner", "What you need for your tent.")],
         faq=[("Do I need an account?", "No. Everything is stored on your device only."),
              ("Can I change my answers later?", "Yes. Open “Start your grow” again and pick “Change details”. You'll also find the “Details / new” button in the cockpit."),
              ("What happens to my old grow?", "It stays in the diary. A new grow is added.")]),
    dict(datei="datensicherung.html", lang="de", gegenstueck="en/backup.html", bild="index", og_typ="website",
         titel="Datensicherung: Grow-Daten sichern und wiederherstellen",
         beschreibung="Sichere deinen Grow, dein Tagebuch mit Fotos und alle Einstellungen als Datei und hol sie auf einem neuen Handy zurück. Mit Vorschau vor dem Wiederherstellen und automatischer Sicherung. Ohne Konto, alles bleibt bei dir.",
         h1="Datensicherung", intro="Deine Grow-Daten liegen nur in diesem Browser. Hier sicherst du sie als Datei und holst sie zurück, zum Beispiel nach einem Handywechsel.",
         inhalt=sicherung_inhalt(False),
         links=[("heute.html", "Cockpit", "Dein Grow heute auf einen Blick."), ("tagebuch.html", "Grow-Tagebuch", "Werte und Fotos festhalten."), ("datenschutz.html", "Datenschutz", "Was gespeichert wird und was nicht.")],
         faq=[("Wo sind meine Grow-Daten gespeichert?", "Nur in deinem Browser auf diesem Gerät. Es gibt kein Konto und keinen Server mit deinen Daten. Deshalb ist eine Sicherungsdatei wichtig."),
              ("Wie bekomme ich meine Daten auf ein neues Handy?", "Lade auf dem alten Gerät eine Sicherung mit Fotos herunter, schick dir die Datei zum Beispiel per Mail oder leg sie in deine Cloud. Öffne dann auf dem neuen Handy diese Seite und wähle die Datei unter „Sicherung wiederherstellen“."),
              ("Wird beim Wiederherstellen etwas überschrieben?", "Nur wenn du „Ersetzen“ wählst. Mit „Ergänzen“ bleibt alles auf dem Gerät, und es kommt nur dazu, was fehlt. In beiden Fällen merkt sich die Seite vorher deinen Stand, damit du es rückgängig machen kannst."),
              ("Wie oft sollte ich sichern?", "Am besten alle ein bis zwei Wochen und immer vor einem Handywechsel. Im Cockpit erinnert dich die Seite, wenn die letzte Sicherung älter als 14 Tage ist.")]),
    dict(datei="en/backup.html", lang="en", gegenstueck="datensicherung.html", bild="index", og_typ="website",
         titel="Backup: Save and Restore Your Grow Data",
         beschreibung="Save your grow, your diary with photos and all settings as a file and restore them on a new phone. With a preview before restoring and automatic backups. No account, everything stays with you.",
         h1="Backup", intro="Your grow data only lives in this browser. Save it as a file here and restore it, for example after switching phones.",
         inhalt=sicherung_inhalt(True),
         links=[("today.html", "Cockpit", "Your grow today at a glance."), ("diary.html", "Grow diary", "Track readings and photos."), ("privacy.html", "Privacy", "What is stored and what isn't.")],
         faq=[("Where is my grow data stored?", "Only in your browser on this device. There's no account and no server with your data. That's why a backup file matters."),
              ("How do I move my data to a new phone?", "Download a backup with photos on the old device and send the file to yourself, for example by email or via your cloud. Then open this page on the new phone and choose the file under “Restore a backup”."),
              ("Does restoring overwrite anything?", "Only if you choose “Replace”. With “Add” everything on the device stays and only what's missing is added. Either way the page saves your current state first, so you can undo it."),
              ("How often should I back up?", "Ideally every one or two weeks and always before switching phones. The cockpit reminds you when your last backup is older than 14 days.")]),
    dict(datei="vereins-leitstand.html", lang="de", bild="verein", og_typ="website",
         titel="Vereins-Leitstand: Alle Zelte live auf einem Bildschirm",
         beschreibung="Für Anbauvereinigungen: Alle Growzelte mit Zeltwächter und Fernblick auf einem Bildschirm, mit Ampel für Licht, Temperatur, Luftfeuchte und Alarme. Kostenlos, ohne Konto, als Vollbild für den Vereinsraum.",
         h1="Vereins-Leitstand", intro="Alle Zelte eures Vereins auf einen Blick: Licht, Temperatur, Luftfeuchte und Alarme, mit Ampel. Ideal für einen Bildschirm im Vereinsraum.",
         inhalt=leitstand_inhalt(),
         links=[("zeltwaechter.html", "Zeltwächter", "Altes Handy bewacht jedes Zelt."), ("verein.html", "Vereins-Planer", "Düngepläne für alle Zelte."), ("verein-abgabebuch.html", "Abgabebuch", "Abgaben nach KCanG erfassen.")],
         faq=[("Was braucht ein Verein für den Leitstand?", "Pro Zelt ein altes Handy mit WLAN und Ladekabel, darauf der Zeltwächter mit eingeschaltetem Fernblick. Für Temperatur und Luftfeuchte zusätzlich je ein Bluetooth-Thermometer für etwa 5 Euro."),
              ("Kostet der Leitstand etwas?", "Nein. Er ist kostenlos und braucht kein Konto."),
              ("Wer kann den Leitstand sehen?", "Nur wer den Leitstand-Link oder die einzelnen Fernblick-Links kennt. Gebt die Links nur an Verantwortliche weiter.")]),
]

if __name__ == "__main__":
    for s in SEITEN:
        (ROOT / s["datei"]).write_text(seite(s), encoding="utf-8")
        print("geschrieben:", s["datei"])
