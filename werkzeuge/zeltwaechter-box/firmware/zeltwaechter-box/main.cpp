// ============================================================
// GROW-RECHNER – Zeltwächter-Box (ESP32-CAM oder ESP32 ohne Kamera)
// ============================================================
// Misst Temperatur, Luftfeuchte und Lichtstärke im Zelt, macht alle 10 Minuten ein
// Foto (nur bei Licht an) und schickt alles an den Fernblick (fern-worker):
//   POST /geraet            JSON { id, key, temp, rh, lux, licht, fw }   alle 5 Minuten
//   POST /geraet/foto?…     JPEG-Bild roh                                  alle 10 Minuten
//
// Sensoren (alle am selben I2C-Bus, werden selbst erkannt):
//   SHT30/SHT31/SHT35 (0x44/0x45), SHT40/SHT41/SHT45 (0x44), AHT10/AHT20/AHT21 (0x38),
//   BH1750 / GY-302 Lichtsensor (0x23/0x5C)
// Anschluss ESP32-CAM: SDA = GPIO 14, SCL = GPIO 15, 3V3, GND
// Anschluss ESP32 DevKit: SDA = GPIO 21, SCL = GPIO 22, 3V3, GND
//
// Einrichtung:
//   1. über USB von grow-rechner.com/zeltwaechter-box.html (Web Serial, Zeile "ZWB:{json}")
//   2. oder ohne Kabel: WLAN "Zeltwaechter-Box" öffnen, Seite 192.168.4.1
// Die Box schaltet nie eine Lampe ein (Blitz-LED GPIO 4 und rote LED GPIO 33 bleiben aus),
// damit die Dunkelphase nicht gestört wird.
//
// Bauen: werkzeuge/zeltwaechter-box/bauen.sh (arduino-cli, esp32-Core 3.3)
// ============================================================
#include <Arduino.h>
#include <WiFi.h>
#include <WebServer.h>
#include <DNSServer.h>
#include <ESPmDNS.h>
#include <Preferences.h>
#include <HTTPClient.h>
#include <NetworkClientSecure.h>
#include "esp_camera.h"
#include "wurzeln.h"

#define FW_VERSION "1.4"
static const char *SERVER = "https://grow-rechner-fern.grow-rechner-ki.workers.dev";
static const uint32_t WERTE_ALLE = 5 * 60 * 1000UL;     // Messwerte senden
static const uint32_t FOTO_ALLE = 10 * 60 * 1000UL;     // Foto senden (Server erlaubt ab 9 Min.)
static const float LICHT_AN_LUX = 50;                    // ab hier gilt die Lampe als an

// ---------- Einstellungen ----------
struct Einstellungen { String ssid, pass, id, key; int kam = 1; bool en = false; } cfg;
Preferences prefs;

void ladeEinstellungen() {
  prefs.begin("zwb", true);
  cfg.ssid = prefs.getString("ssid", ""); cfg.pass = prefs.getString("pass", "");
  cfg.id = prefs.getString("id", ""); cfg.key = prefs.getString("key", "");
  cfg.kam = prefs.getInt("kam", 1); cfg.en = prefs.getBool("en", false);
  prefs.end();
}
void speichereEinstellungen() {
  prefs.begin("zwb", false);
  prefs.putString("ssid", cfg.ssid); prefs.putString("pass", cfg.pass);
  prefs.putString("id", cfg.id); prefs.putString("key", cfg.key);
  prefs.putInt("kam", cfg.kam); prefs.putBool("en", cfg.en);
  prefs.end();
}
bool gueltigeId(const String &s, int min, int max) {
  if ((int)s.length() < min || (int)s.length() > max) return false;
  for (char c : s) if (!((c >= 'a' && c <= 'z') || (c >= '0' && c <= '9'))) return false;
  return true;
}
// Kopplungscode "id.key" aus dem Zeltwächter
bool setzeCode(String code) {
  code.trim(); code.toLowerCase();
  int p = code.indexOf('.');
  if (p < 0) return false;
  String id = code.substring(0, p), key = code.substring(p + 1);
  if (!gueltigeId(id, 16, 40) || !gueltigeId(key, 20, 80)) return false;
  cfg.id = id; cfg.key = key;
  return true;
}
bool eingerichtet() { return cfg.ssid.length() && cfg.id.length() && cfg.key.length(); }

// ---------- kleiner JSON-Leser für flache Objekte {"a":"b","c":1} ----------
String jsonWert(const String &j, const char *name) {
  String such = String("\"") + name + "\"";
  int p = j.indexOf(such);
  if (p < 0) return "";
  p = j.indexOf(':', p + such.length());
  if (p < 0) return "";
  p++;
  while (p < (int)j.length() && j[p] == ' ') p++;
  if (p >= (int)j.length()) return "";
  if (j[p] != '"') {                       // Zahl oder true/false
    int e = p;
    while (e < (int)j.length() && j[e] != ',' && j[e] != '}') e++;
    String v = j.substring(p, e); v.trim(); return v;
  }
  String out;
  for (int i = p + 1; i < (int)j.length(); i++) {
    char c = j[i];
    if (c == '"') return out;
    if (c == '\\' && i + 1 < (int)j.length()) {
      char n = j[++i];
      if (n == 'n') out += '\n'; else if (n == 't') out += '\t';
      else if (n == 'u' && i + 4 < (int)j.length()) { out += (char)strtol(j.substring(i + 1, i + 5).c_str(), nullptr, 16); i += 4; }
      else out += n;
    } else out += c;
  }
  return out;
}
String jsonText(const String &s) {
  String o = "\"";
  for (char c : s) {
    if (c == '"' || c == '\\') { o += '\\'; o += c; }
    else if ((uint8_t)c < 0x20) o += ' ';
    else o += c;
  }
  return o + "\"";
}

// ---------- Sensoren ----------
bool kamera = false;
enum KlimaTyp { KEIN, SHT3X, SHT4X, AHTX0 };
KlimaTyp klimaTyp = KEIN;
uint8_t klimaAdr = 0, lichtAdr = 0;
int sdaPin = -1, sclPin = -1;
float temp = NAN, rh = NAN, lux = NAN;
uint32_t letzteMessung = 0;

// ---------- I2C per Hand (Software-I2C) ----------
// Bewusst ohne den I2C-Treiber des ESP32: Der läuft auf der ESP32-CAM neben dem Kamera-Treiber nicht
// zuverlässig. Die Sensoren sind langsam, ~50 kHz von Hand reichen dicke. Die Platinen haben eigene Pull-ups.
int bSda = -1, bScl = -1;
inline void losLassen(int p) { pinMode(p, INPUT_PULLUP); }
inline void ziehen(int p) { digitalWrite(p, LOW); pinMode(p, OUTPUT); }
inline void warte() { delayMicroseconds(5); }
void sclLos() { losLassen(bScl); for (int i = 0; i < 2000 && !digitalRead(bScl); i++) delayMicroseconds(1); }  // Clock-Stretching
void i2cStart() { losLassen(bSda); sclLos(); warte(); ziehen(bSda); warte(); ziehen(bScl); warte(); }
void i2cStop() { ziehen(bSda); warte(); sclLos(); warte(); losLassen(bSda); warte(); }
bool i2cByteSenden(uint8_t b) {
  for (int i = 7; i >= 0; i--) {
    if ((b >> i) & 1) losLassen(bSda); else ziehen(bSda);
    warte(); sclLos(); warte(); ziehen(bScl);
  }
  losLassen(bSda); warte(); sclLos(); warte();
  bool ack = digitalRead(bSda) == LOW;
  ziehen(bScl); warte();
  return ack;
}
uint8_t i2cByteLesen(bool weiter) {
  uint8_t b = 0;
  losLassen(bSda);
  for (int i = 0; i < 8; i++) { warte(); sclLos(); warte(); b = (b << 1) | (digitalRead(bSda) ? 1 : 0); ziehen(bScl); }
  if (weiter) ziehen(bSda); else losLassen(bSda);   // ACK = weiterlesen, NACK = letztes Byte
  warte(); sclLos(); warte(); ziehen(bScl); losLassen(bSda); warte();
  return b;
}
bool i2cSchreiben(uint8_t a, const uint8_t *d, int n) {
  if (bSda < 0) return false;
  i2cStart();
  bool ok = i2cByteSenden(a << 1);
  for (int i = 0; ok && i < n; i++) ok = i2cByteSenden(d[i]);
  i2cStop();
  return ok;
}
bool antwortet(uint8_t a) { return i2cSchreiben(a, nullptr, 0); }
uint8_t crc8(const uint8_t *d, int n) {          // Sensirion-CRC (Polynom 0x31, Start 0xFF)
  uint8_t c = 0xFF;
  for (int i = 0; i < n; i++) { c ^= d[i]; for (int b = 0; b < 8; b++) c = (c & 0x80) ? (c << 1) ^ 0x31 : (c << 1); }
  return c;
}
bool lese(uint8_t a, uint8_t *buf, int n) {
  if (bSda < 0) return false;
  i2cStart();
  bool ok = i2cByteSenden((a << 1) | 1);
  for (int i = 0; ok && i < n; i++) buf[i] = i2cByteLesen(i < n - 1);
  i2cStop();
  return ok;
}
bool schreibe(uint8_t a, std::initializer_list<uint8_t> bytes) {
  uint8_t d[4]; int n = 0;
  for (uint8_t b : bytes) if (n < 4) d[n++] = b;
  return i2cSchreiben(a, d, n);
}
bool shtMessen(uint8_t a, bool sht4, float &t, float &h) {
  if (sht4 ? !schreibe(a, {0xFD}) : !schreibe(a, {0x24, 0x00})) return false;
  delay(sht4 ? 12 : 20);
  uint8_t b[6];
  if (!lese(a, b, 6) || crc8(b, 2) != b[2] || crc8(b + 3, 2) != b[5]) return false;
  uint16_t rt = (b[0] << 8) | b[1], rr = (b[3] << 8) | b[4];
  t = -45 + 175.0f * rt / 65535.0f;
  h = sht4 ? -6 + 125.0f * rr / 65535.0f : 100.0f * rr / 65535.0f;
  h = constrain(h, 0.0f, 100.0f);
  return true;
}
bool ahtMessen(uint8_t a, float &t, float &h) {
  uint8_t s[1];
  if (lese(a, s, 1) && !(s[0] & 0x08)) { schreibe(a, {0xBE, 0x08, 0x00}); delay(15); }   // kalibrieren (AHT20)
  if (!schreibe(a, {0xAC, 0x33, 0x00})) return false;
  uint8_t b[6];
  for (int v = 0; v < 5; v++) {
    delay(v ? 20 : 80);
    if (!lese(a, b, 6)) return false;
    if (!(b[0] & 0x80)) break;                 // nicht mehr beschäftigt
    if (v == 4) return false;
  }
  uint32_t rr = ((uint32_t)b[1] << 12) | ((uint32_t)b[2] << 4) | (b[3] >> 4);
  uint32_t rt = (((uint32_t)b[3] & 0x0F) << 16) | ((uint32_t)b[4] << 8) | b[5];
  h = rr * 100.0f / 1048576.0f; t = rt * 200.0f / 1048576.0f - 50;
  return h > 0 && h <= 100;
}
// BH1750: erst grob (bis ~120.000 lx unter starken LEDs), bei wenig Licht fein (0,1 lx, für Lichtlecks)
bool bhRoh(uint8_t a, uint8_t mt, uint8_t modus, uint16_t &roh) {
  if (!schreibe(a, {0x01})) return false;
  schreibe(a, {(uint8_t)(0x40 | (mt >> 5))}); schreibe(a, {(uint8_t)(0x60 | (mt & 0x1F))});
  if (!schreibe(a, {modus})) return false;
  delay(mt > 69 ? 180 * mt / 69 + 20 : 200);
  uint8_t b[2];
  if (!lese(a, b, 2)) return false;
  roh = (b[0] << 8) | b[1];
  return true;
}
bool lichtMessen(uint8_t a, float &l) {
  uint16_t r;
  if (!bhRoh(a, 31, 0x20, r)) return false;              // MTreg 31, H-Auflösung
  l = r / 1.2f * (69.0f / 31);
  if (r < 300) {                                          // dunkel: empfindlicher nachmessen
    if (!bhRoh(a, 254, 0x21, r)) return true;             // MTreg 254, H-Auflösung 2
    l = r / 1.2f * (69.0f / 254) / 2;
  }
  return true;
}
int busFehler = 0;                                 // wie oft eine Leitung auf LOW lag
String tiefeStifte;                                // Stifte, die auf LOW liegen (Kurzschluss?)
String fremdeAdressen;                             // Geräte, die antworten, aber kein bekannter Sensor sind
bool busProbieren(int sda, int scl) {
  // Liegt ein Stift dauerhaft auf LOW, kann dort kein Sensor hängen (I2C-Leitungen ruhen auf HIGH).
  pinMode(sda, INPUT_PULLUP); pinMode(scl, INPUT_PULLUP); delay(2);
  if (digitalRead(sda) == LOW || digitalRead(scl) == LOW) {
    busFehler++;                                   // merken: Hinweis auf Kurzschluss nach GND
    if (tiefeStifte.indexOf("IO" + String(sda) + " ") < 0 && digitalRead(sda) == LOW) tiefeStifte += "IO" + String(sda) + " ";
    if (tiefeStifte.indexOf("IO" + String(scl) + " ") < 0 && digitalRead(scl) == LOW) tiefeStifte += "IO" + String(scl) + " ";
    return false;
  }
  bSda = sda; bScl = scl;
  klimaTyp = KEIN; klimaAdr = 0; lichtAdr = 0;
  float t, h;
  for (uint8_t a : {0x44, 0x45}) {
    if (!antwortet(a)) continue;
    if (shtMessen(a, true, t, h)) { klimaTyp = SHT4X; klimaAdr = a; break; }
    if (shtMessen(a, false, t, h)) { klimaTyp = SHT3X; klimaAdr = a; break; }
  }
  if (klimaTyp == KEIN && antwortet(0x38)) { klimaTyp = AHTX0; klimaAdr = 0x38; }
  for (uint8_t a : {0x23, 0x5C}) if (antwortet(a)) { lichtAdr = a; break; }
  if (klimaTyp != KEIN || lichtAdr) { sdaPin = sda; sclPin = scl; return true; }
  if (fremdeAdressen.length() < 40)                // unbekannte Geräte merken (Hinweis für die Fehlersuche)
    for (uint8_t a = 0x08; a < 0x78; a++)
      if (antwortet(a)) fremdeAdressen += " 0x" + String(a, HEX) + " (IO" + sda + "/IO" + scl + ")";
  return false;
}
void sensorenSuchen(bool ueberall) {
  // ESP32-CAM: richtig ist SDA an IO14, SCL an IO15. Kabel landen aber leicht einen Stift daneben
  // oder vertauscht. Darum alle freien Stifte der Leiste in allen Paaren durchprobieren.
  // Nicht angefasst werden: IO4 (Blitz), IO0 und IO16 (Kamera, Speicher), IO1/IO3 (USB), alles von der Kamera.
  busFehler = 0; fremdeAdressen = ""; tiefeStifte = "";
  bool gefunden = false;
  if (kamera) {
    const int stifte[] = {14, 15, 13, 12, 2};      // IO4 ist der Blitz: nie anfassen
    if (busProbieren(14, 15) || busProbieren(15, 14)) gefunden = true;
    if (ueberall) for (int a : stifte) for (int b : stifte)
      if (!gefunden && a != b && !((a == 14 && b == 15) || (a == 15 && b == 14))) gefunden = busProbieren(a, b);
  } else {
    gefunden = busProbieren(21, 22) || busProbieren(22, 21) || busProbieren(14, 15) || busProbieren(15, 14);
  }
  if (!gefunden) { bSda = bScl = -1; sdaPin = sclPin = -1; }
  if (kamera) { pinMode(4, OUTPUT); digitalWrite(4, LOW); }   // Blitz sicher aus
}
const char *klimaName() { return klimaTyp == SHT3X ? "SHT3x" : klimaTyp == SHT4X ? "SHT4x" : klimaTyp == AHTX0 ? "AHT" : ""; }
void messen() {
  if (sdaPin < 0) sensorenSuchen(false);                 // Sensor erst später angesteckt?
  float t, h, l;
  bool ok = false;
  if (klimaTyp == SHT3X || klimaTyp == SHT4X) ok = shtMessen(klimaAdr, klimaTyp == SHT4X, t, h);
  else if (klimaTyp == AHTX0) ok = ahtMessen(klimaAdr, t, h);
  if (ok) { temp = t; rh = h; } else { temp = NAN; rh = NAN; }
  if (lichtAdr && lichtMessen(lichtAdr, l)) lux = l; else lux = NAN;
  if (!ok && !lichtAdr) sdaPin = -1;               // beim nächsten Mal neu suchen
  letzteMessung = millis();
}

// ---------- Kamera (AI-Thinker ESP32-CAM) ----------
bool kameraStarten() {
  if (!psramFound()) return false;                 // ohne PSRAM (DevKit) keine Kamera
  camera_config_t c = {};
  c.ledc_channel = LEDC_CHANNEL_0; c.ledc_timer = LEDC_TIMER_0;
  c.pin_d0 = 5; c.pin_d1 = 18; c.pin_d2 = 19; c.pin_d3 = 21; c.pin_d4 = 36; c.pin_d5 = 39; c.pin_d6 = 34; c.pin_d7 = 35;
  c.pin_xclk = 0; c.pin_pclk = 22; c.pin_vsync = 25; c.pin_href = 23; c.pin_sccb_sda = 26; c.pin_sccb_scl = 27;
  c.pin_pwdn = 32; c.pin_reset = -1; c.sccb_i2c_port = 1;
  c.xclk_freq_hz = 20000000; c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_SVGA; c.jpeg_quality = 12; c.fb_count = 1;
  c.fb_location = CAMERA_FB_IN_PSRAM; c.grab_mode = CAMERA_GRAB_LATEST;
  if (esp_camera_init(&c) != ESP_OK) return false;
  sensor_t *s = esp_camera_sensor_get();
  if (s) { s->set_framesize(s, FRAMESIZE_SVGA); s->set_whitebal(s, 1); s->set_awb_gain(s, 1); s->set_exposure_ctrl(s, 1); s->set_gain_ctrl(s, 1); }
  return true;
}
camera_fb_t *fotoMachen() {
  if (!kamera) return nullptr;
  for (int i = 0; i < 3; i++) { camera_fb_t *alt = esp_camera_fb_get(); if (alt) esp_camera_fb_return(alt); delay(150); }   // Belichtung einregeln
  return esp_camera_fb_get();
}

// ---------- Senden ----------
String status = "";
uint32_t letzteWerte = 0, letztesFoto = 0, letzterErfolg = 0;
bool startMeldung = true;
int fehlerInFolge = 0;

String zahl(float v, int st) { return isnan(v) ? "null" : String(v, st); }
int senden(const String &pfad, const char *typ, const uint8_t *daten, size_t n) {
  NetworkClientSecure tls;
  tls.setCACert(WURZEL_ZERTIFIKATE);
  tls.setTimeout(20);
  HTTPClient http;
  http.setTimeout(20000);
  if (!http.begin(tls, String(SERVER) + pfad)) return -1;
  http.addHeader("content-type", typ);
  int code = http.POST((uint8_t *)daten, n);
  http.end();
  return code;
}
String gemeldeteSensoren = "";
String sensorenText() {
  if (sdaPin < 0) {
    String t = cfg.en ? (kamera ? "No sensors found (searched IO2, IO12 to IO15). Check the wires to 3V3, GND, IO14 and IO15."
                                : "No sensors found: check the wires to 3V3, GND, SDA and SCL.")
                      : (kamera ? "Keine Sensoren gefunden (IO2, IO12 bis IO15 durchsucht). Kabel an 3V3, GND, IO14 und IO15 prüfen."
                                : "Keine Sensoren gefunden: Kabel an 3V3, GND, SDA und SCL prüfen.");
    if (tiefeStifte.length()) t += String(cfg.en ? " Stuck LOW: " : " Liegt auf LOW: ") + tiefeStifte;
    if (fremdeAdressen.length()) t += String(cfg.en ? " Unknown device:" : " Unbekanntes Gerät:") + fremdeAdressen;
    return t;
  }
  String n = klimaName();
  if (lichtAdr) n += n.length() ? " + BH1750" : "BH1750";
  String t = (cfg.en ? "Sensors: " : "Sensoren: ") + n;
  if (klimaTyp == KEIN) t += cfg.en ? " (climate sensor missing)" : " (Klima-Sensor fehlt)";
  if (!lichtAdr) t += cfg.en ? " (light sensor missing)" : " (Lichtsensor fehlt)";
  if (kamera && sdaPin == 15 && sclPin == 14) t += cfg.en ? ". SDA and SCL are swapped, it works anyway." : ". SDA und SCL sind vertauscht, geht trotzdem.";
  else if (kamera && !(sdaPin == 14 && sclPin == 15))
    t += cfg.en ? String(". Found with blue (SDA) on IO") + sdaPin + " and yellow (SCL) on IO" + sclPin + ". Correct is IO14 and IO15, it works anyway."
                : String(". Gefunden mit Blau (SDA) an IO") + sdaPin + " und Gelb (SCL) an IO" + sclPin + ". Richtig wäre IO14 und IO15, geht aber auch so.";
  return t;
}
void werteSenden() {
  String j = "{\"id\":" + jsonText(cfg.id) + ",\"key\":" + jsonText(cfg.key) +
             ",\"temp\":" + zahl(temp, 1) + ",\"rh\":" + zahl(rh, 1) + ",\"lux\":" + zahl(lux, 0) +
             ",\"licht\":" + (isnan(lux) ? "null" : (lux >= LICHT_AN_LUX ? "true" : "false")) +
             ",\"fw\":\"" FW_VERSION "\"";
  // Welche Sensoren die Box gefunden hat, steht als Meldung im Fernblick: beim Start und wenn es sich ändert
  String sens = sensorenText();
  String meldung = "";
  if (startMeldung) meldung = String(cfg.en ? "Box started (power was off or restart). " : "Box gestartet (Strom war weg oder Neustart). ") + sens;
  else if (sens != gemeldeteSensoren) meldung = sens;
  if (meldung.length()) j += String(",\"meldung\":") + jsonText(meldung);
  j += "}";
  int code = senden("/geraet", "application/json", (const uint8_t *)j.c_str(), j.length());
  if (code == 200 || code == 429) { startMeldung = false; gemeldeteSensoren = sens; letzterErfolg = millis(); fehlerInFolge = 0; status = "ok"; }
  else if (code == 403 || code == 400) { fehlerInFolge = 0; status = "schluessel"; }   // falscher Kopplungscode: Neustart hilft nicht
  else { fehlerInFolge++; status = "fehler " + String(code); }
}
void fotoSenden() {
  if (!isnan(lux) && lux < LICHT_AN_LUX) return;   // im Dunkeln kein Foto (und kein Blitz!)
  camera_fb_t *fb = fotoMachen();
  if (!fb) return;
  if (fb->len >= 140000) {                          // sehr detailreiches Bild: stärker komprimieren
    esp_camera_fb_return(fb);
    sensor_t *s = esp_camera_sensor_get();
    if (s) s->set_quality(s, 22);
    fb = fotoMachen();
    if (s) s->set_quality(s, 12);
    if (!fb) return;
  }
  if (fb->len < 140000) {
    String pfad = "/geraet/foto?id=" + cfg.id + "&key=" + cfg.key + "&n=" + String(cfg.kam == 2 ? 2 : 1);
    senden(pfad, "image/jpeg", fb->buf, fb->len);
  }
  esp_camera_fb_return(fb);
}

// ---------- Web: Einrichtung (Hotspot) und Status (im WLAN) ----------
WebServer web(80);
DNSServer dns;
bool hotspot = false;
uint32_t hotspotSeit = 0;

String seite(const String &inhalt) {
  return "<!doctype html><html><head><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>"
         "<title>Zeltwächter-Box</title><style>body{font-family:system-ui,sans-serif;background:#0f1a12;color:#e8f2ea;margin:0;padding:1rem;max-width:30rem}"
         "h1{font-size:1.3rem;color:#8fd19e}label{display:block;margin:.8rem 0 .2rem}input,select,button{font-size:1rem;width:100%;box-sizing:border-box;padding:.6rem;border-radius:.5rem;border:1px solid #3a5a40;background:#16261a;color:#e8f2ea}"
         "button{background:#2f8f4e;border:0;margin-top:1rem;font-weight:600}.k{font-size:.85rem;color:#a9c2ad}img{width:100%;border-radius:.5rem;margin-top:.8rem}td{padding:.2rem .6rem .2rem 0}</style></head><body>"
         "<h1>🌱 Zeltwächter-Box</h1>" + inhalt + "</body></html>";
}
String html(const String &s) { String o = s; o.replace("&", "&amp;"); o.replace("<", "&lt;"); o.replace("\"", "&quot;"); return o; }
void zeigeEinrichtung() {
  String netze;
  int n = WiFi.scanComplete();
  if (n == WIFI_SCAN_FAILED) WiFi.scanNetworks(true);
  for (int i = 0; i < n && i < 15; i++) netze += "<option value=\"" + html(WiFi.SSID(i)) + "\">";
  if (n >= 0) { WiFi.scanDelete(); WiFi.scanNetworks(true); }
  web.send(200, "text/html", seite(
    "<form method=post action=/speichern>"
    "<label>WLAN-Name / Wi-Fi name</label><input name=ssid list=netze required value=\"" + html(cfg.ssid) + "\"><datalist id=netze>" + netze + "</datalist>"
    "<label>WLAN-Passwort / Wi-Fi password</label><input name=pass type=password placeholder=\"" + String(cfg.pass.length() ? "(unverändert / unchanged)" : "") + "\">"
    "<label>Kopplungscode / Pairing code</label><input name=code required autocapitalize=none value=\"" + html(cfg.id.length() ? cfg.id + "." + cfg.key : "") + "\">"
    "<p class=k>Steht im Zeltwächter auf grow-rechner.com unter „Box koppeln“. / Shown in the tent guard on grow-rechner.com under “Pair box”.</p>"
    "<label>Kamera / Camera</label><select name=kam><option value=1" + String(cfg.kam != 2 ? " selected" : "") + ">1</option><option value=2" + String(cfg.kam == 2 ? " selected" : "") + ">2 (zweiter Blickwinkel / second angle)</option></select>"
    "<button>Speichern / Save</button></form>"));
}
void speichernAnfrage() {
  String ssid = web.arg("ssid"), pass = web.arg("pass"), code = web.arg("code");
  ssid.trim();
  if (!ssid.length() || !setzeCode(code)) { web.send(400, "text/html", seite("<p>⚠️ WLAN-Name oder Kopplungscode fehlt oder ist falsch. / Wi-Fi name or pairing code missing or wrong.</p><p><a href=/ style=color:#8fd19e>Zurück / Back</a></p>")); return; }
  cfg.ssid = ssid;
  if (pass.length()) cfg.pass = pass;
  cfg.kam = web.arg("kam") == "2" ? 2 : 1;
  speichereEinstellungen();
  web.send(200, "text/html", seite("<p>✅ Gespeichert. Die Box startet neu und verbindet sich mit „" + html(ssid) + "“.</p><p>✅ Saved. The box restarts and connects.</p>"));
  delay(1500);
  ESP.restart();
}
void zeigeStatus() {
  String zeilen = "<table>";
  zeilen += "<tr><td>Temperatur</td><td>" + (isnan(temp) ? String("–") : String(temp, 1) + " °C") + "</td></tr>";
  zeilen += "<tr><td>Luftfeuchte</td><td>" + (isnan(rh) ? String("–") : String(rh, 0) + " %") + "</td></tr>";
  zeilen += "<tr><td>Licht</td><td>" + (isnan(lux) ? String("–") : String(lux, 0) + " lx") + "</td></tr>";
  zeilen += "<tr><td>Fernblick</td><td>" + html(status.length() ? status : "…") + "</td></tr>";
  zeilen += "<tr><td>Sensoren</td><td>" + String(klimaName()) + (lichtAdr ? " BH1750" : "") + (sdaPin >= 0 ? " (SDA " + String(sdaPin) + ", SCL " + String(sclPin) + ")" : " –") + "</td></tr></table>";
  if (kamera) zeilen += "<img src=/foto.jpg alt=Foto><p class=k>Nur zum Ausrichten der Kamera. Neu laden für ein neues Bild.</p>";
  zeilen += "<p><a href=/einrichten style=color:#8fd19e>WLAN oder Kopplung ändern</a> · Version " FW_VERSION "</p>";
  web.send(200, "text/html", seite(zeilen));
}
void fotoAnfrage() {
  camera_fb_t *fb = fotoMachen();
  if (!fb) { web.send(404, "text/plain", "keine Kamera"); return; }
  web.sendHeader("cache-control", "no-store");
  web.send_P(200, "image/jpeg", (const char *)fb->buf, fb->len);
  esp_camera_fb_return(fb);
}
void webStarten() {
  web.on("/", HTTP_GET, [] { if (hotspot) zeigeEinrichtung(); else zeigeStatus(); });
  web.on("/einrichten", HTTP_GET, zeigeEinrichtung);
  web.on("/speichern", HTTP_POST, speichernAnfrage);
  web.on("/foto.jpg", HTTP_GET, fotoAnfrage);
  web.onNotFound([] {                               // Captive Portal: alles auf die Einrichtung umleiten
    if (hotspot) { web.sendHeader("Location", "http://192.168.4.1/", true); web.send(302, "text/plain", ""); }
    else web.send(404, "text/plain", "nicht gefunden");
  });
  web.begin();
}
void hotspotStarten() {
  if (hotspot) return;
  hotspot = true; hotspotSeit = millis();
  WiFi.mode(WIFI_AP_STA);
  WiFi.softAP("Zeltwaechter-Box");
  dns.start(53, "*", WiFi.softAPIP());
  WiFi.scanNetworks(true);
  Serial.println("ZWB:{\"hotspot\":true}");
}

// ---------- Einrichtung über USB (grow-rechner.com, Web Serial) ----------
String zeile;
void statusZeile() {
  Serial.println("ZWB:{\"fw\":\"" FW_VERSION "\",\"wlan\":" + String(WiFi.status() == WL_CONNECTED ? "true" : "false") +
                 ",\"ip\":" + jsonText(WiFi.status() == WL_CONNECTED ? WiFi.localIP().toString() : "") +
                 ",\"ssid\":" + jsonText(cfg.ssid) + ",\"gekoppelt\":" + (cfg.id.length() ? "true" : "false") +
                 ",\"temp\":" + zahl(temp, 1) + ",\"rh\":" + zahl(rh, 1) + ",\"lux\":" + zahl(lux, 0) +
                 ",\"klima\":" + jsonText(klimaName()) + ",\"lichtsensor\":" + (lichtAdr ? "true" : "false") +
                 ",\"kamera\":" + (kamera ? "true" : "false") + ",\"hotspot\":" + (hotspot ? "true" : "false") +
                 ",\"fernblick\":" + jsonText(status) + "}");
}
void usbBefehl(const String &z) {
  if (!z.startsWith("ZWB:")) return;
  String j = z.substring(4);
  if (j == "?") { statusZeile(); return; }
  String ssid = jsonWert(j, "ssid"), pass = jsonWert(j, "pass"), code = jsonWert(j, "code"), kam = jsonWert(j, "kam"), en = jsonWert(j, "en");
  if (!ssid.length() || !setzeCode(code)) { Serial.println("ZWB:{\"ok\":false}"); return; }
  cfg.ssid = ssid; cfg.pass = pass; cfg.kam = kam == "2" ? 2 : 1; cfg.en = en == "true";
  speichereEinstellungen();
  Serial.println("ZWB:{\"ok\":true}");
  Serial.flush(); delay(300);
  ESP.restart();
}

// ---------- Ablauf ----------
uint32_t letzteStatusZeile = 0, wlanWegSeit = 0;
void setup() {
  // Lampen der ESP32-CAM sofort aus: Blitz (GPIO 4) und rote LED (GPIO 33, aktiv LOW)
  pinMode(4, OUTPUT); digitalWrite(4, LOW);
  pinMode(33, OUTPUT); digitalWrite(33, HIGH);
  Serial.begin(115200);
  Serial.setTimeout(10);
  delay(200);
  ladeEinstellungen();
  kamera = kameraStarten();
  digitalWrite(4, LOW);
  sensorenSuchen(true);                            // beim Start alle Stifte, später nur IO14/IO15
  messen();
  WiFi.persistent(false);
  WiFi.setHostname("zeltwaechter-box");
  if (cfg.ssid.length()) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(cfg.ssid.c_str(), cfg.pass.c_str());
    WiFi.setSleep(false);
    for (int i = 0; i < 60 && WiFi.status() != WL_CONNECTED; i++) { delay(500); while (Serial.available()) { char c = Serial.read(); if (c == '\n') { usbBefehl(zeile); zeile = ""; } else if (c != '\r' && zeile.length() < 600) zeile += c; } }
  }
  if (!eingerichtet() || WiFi.status() != WL_CONNECTED) hotspotStarten();
  else MDNS.begin("zeltwaechter-box");
  webStarten();
  statusZeile();
}

void loop() {
  web.handleClient();
  if (hotspot) dns.processNextRequest();
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') { zeile.trim(); usbBefehl(zeile); zeile = ""; }
    else if (c != '\r' && zeile.length() < 600) zeile += c;
  }
  uint32_t jetzt = millis();
  if (jetzt - letzteStatusZeile > 5000) { letzteStatusZeile = jetzt; statusZeile(); }
  if (jetzt - letzteMessung > 30000) messen();

  bool online = WiFi.status() == WL_CONNECTED;
  if (hotspot) {
    // Eingerichtet, aber WLAN war beim Start weg (z. B. Router neu gestartet): nach 5 Minuten neu versuchen,
    // solange niemand mit dem Hotspot verbunden ist.
    if (eingerichtet() && jetzt - hotspotSeit > 5 * 60000UL && WiFi.softAPgetStationNum() == 0) ESP.restart();
    return;
  }
  if (!online) {
    if (!wlanWegSeit) wlanWegSeit = jetzt;
    if (jetzt - wlanWegSeit > 10 * 60000UL) ESP.restart();   // WLAN 10 Minuten weg: neu starten
    return;
  }
  wlanWegSeit = 0;
  if (!letzteWerte || jetzt - letzteWerte >= WERTE_ALLE) { letzteWerte = jetzt; messen(); werteSenden(); }
  if (kamera && (!letztesFoto || jetzt - letztesFoto >= FOTO_ALLE)) { letztesFoto = jetzt; fotoSenden(); }
  if (fehlerInFolge >= 6) ESP.restart();                   // 30 Minuten nichts angekommen
}
