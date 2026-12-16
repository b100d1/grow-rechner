// ============================================================
// GROW-RECHNER – Gehäuse für die Zeltwächter-Box (3D-Druck)
// ============================================================
// Teile (mit -D teil="…" wählen, siehe gehaeuse_exportieren.sh):
//   unterteil   Kasten für ESP32-CAM auf dem USB-Adapter ESP32-CAM-MB
//   deckel      Deckel mit Fenster für die Kamera
//   klemme      Klemme für die Zeltstange (rohr = Durchmesser in mm), schiebt sich unten ein
//   kapsel      Sensor-Kapsel: Klima-Sensor geschützt im Schatten, Lüftungsschlitze rundum
//   kapseldeckel  Deckel der Kapsel mit Fenster für den Lichtsensor BH1750 (zeigt zur Lampe)
// Druck: PETG (verträgt Wärme und Feuchte besser als PLA), 0,2 mm Schicht, 3 Wände, ohne Stützen.
// ============================================================
teil = "alles";
rohr = 19;            // Durchmesser der Zeltstange: 16, 19, 22 oder 25 mm
$fn = 64;

spiel = 0.3;          // Luft für Passungen
wand = 2;

// Innenmaß für ESP32-CAM (27 x 40,5 mm) gesteckt auf ESP32-CAM-MB, mit etwas Luft
innen = [30, 44, 25];
boden = 4.5;          // dicker Boden, darin läuft die Nut für die Klemme
aussen = [innen[0] + 2 * wand, innen[1] + 2 * wand, innen[2] + boden];

module abgerundet(g, r = 3) {
  // Quader mit runden senkrechten Kanten
  hull() for (x = [r, g[0] - r], y = [r, g[1] - r]) translate([x, y, 0]) cylinder(r = r, h = g[2]);
}

// Schwalbenschwanz-Schiene: Nut im Boden, Feder an der Klemme
// Querschnitt: schmal an der Öffnung (z = 0), breit innen (z = h), damit die Klemme nicht herausfällt
module schwalbe(laenge, extra = 0) {
  b_schmal = 8 + extra;
  b_breit = 12 + extra;
  h = 3 + extra / 2;
  rotate([90, 0, 0]) linear_extrude(laenge, center = true)
    polygon([[-b_schmal / 2, 0], [b_schmal / 2, 0], [b_breit / 2, h], [-b_breit / 2, h]]);
}

module unterteil() {
  difference() {
    abgerundet(aussen);
    // Innenraum
    translate([wand, wand, boden]) cube([innen[0], innen[1], innen[2] + 1]);
    // USB-Buchse des MB-Adapters (kurze Seite, unten)
    translate([aussen[0] / 2 - 7, -1, boden]) cube([14, wand + 2, 10]);
    // Kabel zur Sensor-Kapsel (gegenüberliegende kurze Seite)
    translate([aussen[0] / 2, aussen[1] - wand - 1, boden + 6]) rotate([-90, 0, 0]) cylinder(d = 7, h = wand + 2);
    // Lüftungsschlitze an den langen Seiten (die ESP32 wird warm)
    for (x = [-1, aussen[0] - wand - 1], i = [0 : 4])
      translate([x, 10 + i * 6.5, boden + 8]) cube([wand + 2, 2.2, 12]);
    // Nut für die Klemme unter dem Boden (quer, nach beiden Seiten offen)
    translate([aussen[0] / 2, aussen[1] / 2, -0.01]) rotate([0, 0, 90]) schwalbe(aussen[0] + 2, spiel * 2);
    // Schlitze für Kabelbinder als Alternative zur Klemme
    // als Tunnel quer durch den dicken Boden
    for (y = [6, aussen[1] - 10]) translate([-1, y, 1]) cube([aussen[0] + 2, 4, 2.2]);
  }
  // zwei Leisten, auf denen der Adapter liegt (Luft für Lötpunkte darunter)
  for (x = [wand + 2, wand + innen[0] - 4]) translate([x, wand + 6, boden]) cube([2, innen[1] - 12, 1.5]);
}

module deckel() {
  difference() {
    union() {
      abgerundet([aussen[0], aussen[1], wand]);
      // Rand, der innen klemmt
      translate([wand + spiel, wand + spiel, wand]) difference() {
        cube([innen[0] - 2 * spiel, innen[1] - 2 * spiel, 3]);
        translate([1.2, 1.2, -1]) cube([innen[0] - 2 * spiel - 2.4, innen[1] - 2 * spiel - 2.4, 5]);
      }
    }
    // Fenster für die Kamera: großzügig, weil die Kamera am Flachkabel hängt und je nach Modul etwas anders sitzt
    translate([aussen[0] / 2 - 8, aussen[1] - wand - 4 - 22, -1]) abgerundet([16, 22, wand + 5], 2);
  }
}

module klemme() {
  r = rohr / 2;
  dicke = 3;
  breite = 14;
  difference() {
    union() {
      // Feder, die in die Nut am Boden geschoben wird
      translate([0, 0, 0]) schwalbe(breite, 0);
      // Platte
      translate([-8, -breite / 2, -2]) cube([16, breite, 2]);
      // Ring um die Stange
      translate([0, 0, -2 - r - dicke + 0.5]) rotate([90, 0, 0]) cylinder(r = r + dicke, h = breite, center = true);
    }
    translate([0, 0, -2 - r - dicke + 0.5]) rotate([90, 0, 0]) cylinder(r = r, h = breite + 2, center = true);
    // Öffnung zum Aufklipsen (etwas schmaler als die Stange, damit sie hält)
    translate([0, 0, -2 - r - dicke + 0.5 - r]) cube([rohr * 0.72, breite + 2, rohr * 0.9], center = true);
  }
}

// ---------- Sensor-Kapsel ----------
k_innen = [24, 24, 20];   // SHT30/AHT20 unten, BH1750 (GY-302, 14 x 19 mm) oben unter dem Deckel
k_aussen = [k_innen[0] + 2 * wand, k_innen[1] + 2 * wand, k_innen[2] + wand];
module kapsel() {
  difference() {
    abgerundet(k_aussen, 4);
    translate([wand, wand, wand]) cube([k_innen[0], k_innen[1], k_innen[2] + 1]);
    // Lüftungsschlitze rundum, damit der Klima-Sensor die echte Zeltluft misst
    for (i = [0 : 3]) {
      translate([5 + i * 5, -1, wand + 3]) cube([2.2, k_aussen[1] + 2, 12]);
      translate([-1, 5 + i * 5, wand + 3]) cube([k_aussen[0] + 2, 2.2, 12]);
    }
    // Kabel unten
    translate([k_aussen[0] / 2, k_aussen[1] / 2, -1]) cylinder(d = 7, h = wand + 2);
  }
  // Öse zum Aufhängen (Kabelbinder oder Schnur)
  translate([k_aussen[0] / 2, k_aussen[1] + 2.5, k_aussen[2] - 6]) rotate([0, 90, 0]) difference() {
    cylinder(r = 5, h = 4, center = true);
    cylinder(r = 2.5, h = 6, center = true);
  }
}
module kapseldeckel() {
  difference() {
    union() {
      abgerundet([k_aussen[0], k_aussen[1], wand], 4);
      translate([wand + spiel, wand + spiel, wand]) difference() {
        cube([k_innen[0] - 2 * spiel, k_innen[1] - 2 * spiel, 3]);
        translate([1.2, 1.2, -1]) cube([k_innen[0] - 2 * spiel - 2.4, k_innen[1] - 2 * spiel - 2.4, 5]);
      }
    }
    // Fenster für den Lichtsensor (der kleine schwarze Chip auf dem GY-302 sitzt mittig)
    translate([k_aussen[0] / 2, k_aussen[1] / 2, -1]) cylinder(d = 8, h = wand + 5);
  }
}

if (teil == "unterteil") unterteil();
if (teil == "deckel") deckel();
// liegend drucken: das Profil steht senkrecht, so braucht die Klemme keine Stützen
if (teil == "klemme") translate([0, 0, 7]) rotate([-90, 0, 0]) klemme();
if (teil == "kapsel") kapsel();
if (teil == "kapseldeckel") kapseldeckel();
if (teil == "alles") {
  unterteil();
  translate([aussen[0] + 8, 0, 0]) deckel();
  translate([aussen[0] / 2, aussen[1] + 25, 3]) rotate([180, 0, 0]) klemme();
  translate([2 * aussen[0] + 16, 0, 0]) kapsel();
  translate([2 * aussen[0] + 16, k_aussen[1] + 12, 0]) kapseldeckel();
}
// Ansicht für die Bauanleitung: alles zusammengesteckt
if (teil == "ansicht") {
  color("#2f8f4e") unterteil();
  color("#3aa55c") translate([0, aussen[1], aussen[2] + wand]) rotate([180, 0, 0]) deckel();
  color("#cfd8d0") translate([aussen[0] / 2, aussen[1] / 2, 0]) rotate([0, 0, 90]) klemme();
  color("#9aa59c") translate([aussen[0] / 2, aussen[1] / 2, -2 - rohr / 2 - 2.5]) rotate([0, 90, 0]) cylinder(d = rohr, h = 110, center = true);
  translate([aussen[0] + 30, 6, -20]) {
    color("#2f8f4e") kapsel();
    color("#3aa55c") translate([0, k_aussen[1], k_aussen[2] + wand]) rotate([180, 0, 0]) kapseldeckel();
  }
  // Kabel zwischen Box und Kapsel
  color("#333") hull() { translate([aussen[0] / 2, aussen[1] + 1, boden + 6]) sphere(d = 4); translate([aussen[0] / 2 + 8, aussen[1] + 14, boden]) sphere(d = 4); }
  color("#333") hull() { translate([aussen[0] / 2 + 8, aussen[1] + 14, boden]) sphere(d = 4); translate([aussen[0] + 30 + k_aussen[0] / 2, 6 + k_aussen[1] / 2, -26]) sphere(d = 4); }
}
