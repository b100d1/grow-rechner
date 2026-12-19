// ============================================================
// GROW-RECHNER – Gehäuse für die Zeltwächter-Box (3D-Druck), Version 2: ohne Löten
// ============================================================
// Aufbau: USB-Adapter (ESP32-CAM-MB) und ESP32-CAM liegen NEBENEINANDER in der Box.
// Die Kamera rastet auf zwei Stegen ein, darunter ist Platz für die Stecker der Jumper-Kabel.
// Klima-Sensor (SHT41) und Licht-Kuppel (BH1750) sitzen zusammen im Sensorkopf am Kabel.
//
// Teile (mit -D teil="…" wählen, siehe gehaeuse_exportieren.sh):
//   box          Kasten für Adapter + Kamera
//   boxdeckel    Deckel mit Kamerafenster
//   sensorkopf   Kapsel für den SHT41, Lüftungsschlitze rundum
//   sensordeckel Deckel mit Loch für die Licht-Kuppel (zeigt zur Lampe)
//   haltering    hält die Licht-Kuppel von unten im Sensordeckel fest
//   klemme       Stangen-Clip (rohr = Durchmesser in mm), WECHSELBAR: wird in die Schiene
//                unter Box oder Sensorkopf geschoben und rastet in der Mitte ein
//   klemme_schraeg  wie klemme, aber um "neigung" Grad gekippt: an der senkrechten Stange schaut die
//                Kamera schräg nach unten auf die Pflanzen. Andersherum eingeschoben schaut sie nach oben.
//   haken        statt Clip: Haken zum Einhängen an Querstange, Netz oder Schnur
// Druck: PETG (verträgt Wärme und Feuchte besser als PLA), 0,2 mm Schicht, 3 Wände, ohne Stützen.
// ============================================================
teil = "alles";
rohr = 19;            // Durchmesser der Zeltstange: 16, 19, 22 oder 25 mm
neigung = 30;         // schräger Clip: so viele Grad schaut die Kamera nach unten
$fn = 64;

spiel = 0.3;          // Luft für Passungen
wand = 2;
boden = 4.5;          // dicker Boden, darin läuft die Schiene für den Clip

// ---------- Maße der Teile (bei Bedarf nachmessen und anpassen) ----------
platine = [27, 40.5];     // ESP32-CAM und ESP32-CAM-MB sind gleich groß
kam_hoehe = 22;           // Unterkante der Kamera-Platine über dem Boden (Platz für Jumper-Stecker)
kuppel_d = 26;            // Licht-Kuppel des BH1750 (ARCELI): Durchmesser der Kugel
kuppel_rand = 28.5;       // Durchmesser des Randes unter der Kugel

// ---------- Box ----------
innen = [2 * platine[0] + 10, platine[1] + 5, 34];
aussen = [innen[0] + 2 * wand, innen[1] + 2 * wand, innen[2] + boden];
mb_x = wand + 1;                          // Adapter links
cam_x = wand + innen[0] - platine[0] - 1; // Kamera rechts
pl_y = wand + (innen[1] - platine[1]) / 2;

module abgerundet(g, r = 3) {
  // Quader mit runden senkrechten Kanten
  hull() for (x = [r, g[0] - r], y = [r, g[1] - r]) translate([x, y, 0]) cylinder(r = r, h = g[2]);
}

// Schwalbenschwanz-Schiene: Nut im Boden, Feder am Clip. Gleiches Profil an Box und Sensorkopf,
// darum passt jeder Clip an beide. Schmal an der Öffnung (z = 0), breit innen (z = h).
module schwalbe(laenge, extra = 0) {
  b_schmal = 8 + extra;
  b_breit = 12 + extra;
  h = 3 + extra / 2;
  rotate([90, 0, 0]) linear_extrude(laenge, center = true)
    polygon([[-b_schmal / 2, 0], [b_schmal / 2, 0], [b_breit / 2, h], [-b_breit / 2, h]]);
}
// Nut mit Rastkerbe in der Mitte (der Clip hat dort eine kleine Nase)
module nut(laenge) {
  schwalbe(laenge + 2, spiel * 2);
  translate([0, 0, 3 + spiel]) rotate([0, 90, 0]) cylinder(r = 0.9, h = 12, center = true, $fn = 24);
}

module box() {
  difference() {
    abgerundet(aussen);
    translate([wand, wand, boden]) cube([innen[0], innen[1], innen[2] + 1]);
    // USB-Buchse des Adapters (kurze Seite unten links)
    translate([mb_x + platine[0] / 2 - 7, -1, boden + 1]) cube([14, wand + 2, 10]);
    // Kabel zum Sensorkopf (gegenüber, rechts)
    translate([cam_x + platine[0] / 2, aussen[1] - wand - 1, boden + 8]) rotate([-90, 0, 0]) cylinder(d = 7, h = wand + 2);
    // Lüftungsschlitze an den langen Seiten (die Kamera wird warm)
    for (y = [-1, aussen[1] - wand - 1], i = [0 : 6])
      translate([12 + i * 7, y, boden + 10]) cube([2.4, wand + 2, 16]);
    // Schiene für den Clip unter dem Boden (quer, beidseitig offen)
    translate([aussen[0] / 2, aussen[1] / 2, -0.01]) rotate([0, 0, 90]) nut(aussen[0]);
  }
  // Leisten unter dem Adapter (Luft für die Lötpunkte)
  for (x = [mb_x + 2, mb_x + platine[0] - 4]) translate([x, pl_y + 4, boden]) cube([2, platine[1] - 8, 1.5]);
  // Stege für die Kamera: nur in der Mitte der kurzen Seiten, damit die Pins an den langen Seiten frei bleiben
  lippe = 1.2;
  for (seite = [0, 1]) {
    y0 = seite == 0 ? pl_y - spiel - lippe : pl_y + platine[1] - 3;
    tiefe = 3 + spiel + lippe;
    translate([cam_x + 6, y0, boden]) cube([platine[0] - 12, tiefe, kam_hoehe]);
    // Rastlippe: hält die Platine an der kurzen Kante, mit kleiner Nase oben
    yl = seite == 0 ? pl_y - spiel - lippe : pl_y + platine[1] + spiel;
    translate([cam_x + 6, yl, boden + kam_hoehe - 0.01]) cube([platine[0] - 12, lippe, 1.6 + 1.2]);
    translate([cam_x + 6, seite == 0 ? yl + lippe : yl, boden + kam_hoehe + 1.6 + 0.5])
      rotate([0, 90, 0]) cylinder(r = 0.45, h = platine[0] - 12, $fn = 16);
  }
}

module boxdeckel() {
  difference() {
    union() {
      abgerundet([aussen[0], aussen[1], wand]);
      // Rand, der innen klemmt
      translate([wand + spiel, wand + spiel, wand]) difference() {
        cube([innen[0] - 2 * spiel, innen[1] - 2 * spiel, 3]);
        translate([1.2, 1.2, -1]) cube([innen[0] - 2 * spiel - 2.4, innen[1] - 2 * spiel - 2.4, 5]);
      }
    }
    // Fenster für die Kamera, großzügig, weil die Kamera am Flachkabel je nach Modul etwas anders sitzt
    translate([cam_x + platine[0] / 2 - 10, aussen[1] / 2 - 14, -1]) abgerundet([20, 28, wand + 5], 3);
  }
}

// ---------- Sensorkopf ----------
k_innen = [36, 36, 24];
k_aussen = [k_innen[0] + 2 * wand, k_innen[1] + 2 * wand, k_innen[2] + boden];
module sensorkopf() {
  difference() {
    abgerundet(k_aussen, 5);
    translate([wand, wand, boden]) cube([k_innen[0], k_innen[1], k_innen[2] + 1]);
    // Lüftungsschlitze rundum, damit der SHT41 die echte Zeltluft misst
    for (i = [0 : 4]) {
      translate([7 + i * 6, -1, boden + 3]) cube([2.4, k_aussen[1] + 2, 12]);
      translate([-1, 7 + i * 6, boden + 3]) cube([k_aussen[0] + 2, 2.4, 13]);
    }
    // Kerbe für das Kabel von der Box, oben offen: Kabel samt Stecker einfach einlegen
    translate([k_aussen[0] / 2, -1, boden + 20]) rotate([-90, 0, 0]) cylinder(d = 6, h = wand + 2);
    translate([k_aussen[0] / 2 - 3, -1, boden + 20]) cube([6, wand + 2, 20]);
    // Schiene für den Clip
    translate([k_aussen[0] / 2, k_aussen[1] / 2, -0.01]) rotate([0, 0, 90]) nut(k_aussen[0]);
  }
  // flacher Rahmen, in dem der SHT41 liegt (Platine etwa 25 x 18 mm)
  translate([k_aussen[0] / 2, k_aussen[1] / 2, boden]) difference() {
    translate([-15.5, -11.5, 0]) cube([31, 23, 1.6]);
    translate([-14, -10, -1]) cube([28, 20, 4]);
  }
  // Öse oben zum Aufhängen (Kabelbinder oder Schnur)
  translate([k_aussen[0] / 2, k_aussen[1] + 2.5, k_aussen[2] - 6]) rotate([0, 90, 0]) difference() {
    cylinder(r = 5, h = 4, center = true);
    cylinder(r = 2.5, h = 6, center = true);
  }
}
module sensordeckel() {
  kragen = 6;
  difference() {
    union() {
      abgerundet([k_aussen[0], k_aussen[1], wand], 5);
      translate([wand + spiel, wand + spiel, wand]) difference() {
        cube([k_innen[0] - 2 * spiel, k_innen[1] - 2 * spiel, 3]);
        translate([1.2, 1.2, -1]) cube([k_innen[0] - 2 * spiel - 2.4, k_innen[1] - 2 * spiel - 2.4, 5]);
      }
      // Kragen für den Rand der Kuppel
      translate([k_aussen[0] / 2, k_aussen[1] / 2, 0]) cylinder(d = kuppel_rand + 0.6 + 3.2, h = wand + kragen);
    }
    // Loch für die Kugel
    translate([k_aussen[0] / 2, k_aussen[1] / 2, -1]) cylinder(d = kuppel_d + 0.6, h = wand + 2);
    // Platz für den Rand, darunter schiebt sich der Haltering
    translate([k_aussen[0] / 2, k_aussen[1] / 2, wand]) cylinder(d = kuppel_rand + 0.6, h = kragen + 1);
  }
}
module haltering() {
  // geschlitzt, damit er federt und im Kragen klemmt
  difference() {
    cylinder(d = kuppel_rand + 0.6 + 0.2, h = 4);
    translate([0, 0, -1]) cylinder(d = kuppel_rand - 5, h = 6);
    translate([0, -1, -1]) cube([kuppel_rand, 2, 6]);
  }
}

// ---------- Clip und Haken (wechselbar) ----------
breite = 14;
module feder() {
  schwalbe(breite, 0);
  // Rastnase, springt in die Kerbe in der Mitte der Schiene
  translate([0, 0, 3]) rotate([0, 90, 0]) cylinder(r = 0.6, h = 7, center = true, $fn = 24);
  translate([-8, -breite / 2, -2]) cube([16, breite, 2]);
}
module klemme() {
  r = rohr / 2;
  dicke = 3;
  difference() {
    union() {
      feder();
      translate([0, 0, -2 - r - dicke + 0.5]) rotate([90, 0, 0]) cylinder(r = r + dicke, h = breite, center = true);
    }
    translate([0, 0, -2 - r - dicke + 0.5]) rotate([90, 0, 0]) cylinder(r = r, h = breite + 2, center = true);
    // Öffnung zum Aufklipsen (etwas schmaler als die Stange, damit sie hält)
    translate([0, 0, -2 - r - dicke + 0.5 - r]) cube([rohr * 0.72, breite + 2, rohr * 0.9], center = true);
  }
}
// Schräger Clip: Ring um die Stange ist gegenüber der Schiene um "neigung" gekippt
lang_s = 24;    // Ring ist länger, damit er beim Drucken die ganze Grundfläche bildet
module klemme_schraeg() {
  r = rohr / 2;
  dicke = 3;
  mitte = [0, 0, -2 - r - dicke - 2];
  module ring_voll() translate(mitte) rotate([neigung, 0, 0]) rotate([90, 0, 0]) cylinder(r = r + dicke, h = lang_s, center = true);
  difference() {
    union() {
      feder();
      ring_voll();
      // Keil zwischen Platte und Ring
      hull() {
        translate([-8, -breite / 2, -2]) cube([16, breite, 0.01]);
        intersection() { ring_voll(); translate([-8, -50, mitte[2]]) cube([16, 100, 50]); }
      }
    }
    translate(mitte) rotate([neigung, 0, 0]) {
      rotate([90, 0, 0]) cylinder(r = r, h = lang_s + 2, center = true);
      translate([0, 0, -r]) cube([rohr * 0.72, lang_s + 2, rohr * 0.9], center = true);
    }
    // Schiene oben frei halten (Keil darf nicht in die Nut ragen)
    translate([-20, -50, 0]) cube([40, 100, 20]);
  }
  feder();
}

module haken() {
  difference() {
    union() {
      feder();
      // Bügel nach unten mit Haken
      translate([-3, -breite / 2, -32]) cube([6, breite, 30]);
      translate([0, 0, -32]) rotate([90, 0, 0]) difference() {
        cylinder(r = 11, h = breite, center = true);
        cylinder(r = 7, h = breite + 2, center = true);
        translate([0, 6, 0]) cube([30, 12, breite + 4], center = true);
        translate([12, -6, 0]) cube([12, 30, breite + 4], center = true);
      }
    }
  }
}

if (teil == "box") box();
if (teil == "boxdeckel") boxdeckel();
if (teil == "sensorkopf") sensorkopf();
if (teil == "sensordeckel") sensordeckel();
if (teil == "haltering") haltering();
// liegend drucken: das Profil steht senkrecht, so brauchen Clip und Haken keine Stützen
if (teil == "klemme") translate([0, 0, breite / 2]) rotate([-90, 0, 0]) klemme();
// zum Drucken so gedreht, dass das Ende des Rings flach auf dem Druckbett liegt
if (teil == "klemme_schraeg") {
  zr = (-2 - rohr / 2 - 3 - 2) * cos(90 - neigung);
  translate([0, 0, lang_s / 2 - zr]) rotate([90 - neigung, 0, 0]) klemme_schraeg();
}
if (teil == "haken") translate([0, 0, breite / 2]) rotate([-90, 0, 0]) haken();
if (teil == "alles") {
  box();
  translate([aussen[0] + 8, 0, 0]) boxdeckel();
  translate([0, aussen[1] + 10, 0]) sensorkopf();
  translate([k_aussen[0] + 8, aussen[1] + 10, 0]) sensordeckel();
}
// Ansicht für die Bauanleitung: alles zusammengesteckt
if (teil == "ansicht") {
  color("#2f8f4e") box();
  color("#3aa55c") translate([0, aussen[1], aussen[2] + wand]) rotate([180, 0, 0]) boxdeckel();
  color("#cfd8d0") translate([aussen[0] / 2, aussen[1] / 2, 0]) rotate([0, 0, 90]) klemme();
  color("#9aa59c") translate([70, aussen[1] / 2, -2 - rohr / 2 - 2.5]) rotate([0, 90, 0]) cylinder(d = rohr, h = 230, center = true);
  // Sensorkopf mit eigenem Clip weiter vorn an der Stange
  translate([aussen[0] + 40, aussen[1] / 2 - k_aussen[1] / 2, 0]) {
    color("#2f8f4e") sensorkopf();
    color("#3aa55c") translate([0, k_aussen[1], k_aussen[2] + wand]) rotate([180, 0, 0]) sensordeckel();
    color("#f4f4f4") translate([k_aussen[0] / 2, k_aussen[1] / 2, k_aussen[2] + wand]) intersection() {
      sphere(d = kuppel_d); translate([0, 0, 50]) cube(100, center = true);
    }
    color("#cfd8d0") translate([k_aussen[0] / 2, k_aussen[1] / 2, 0]) rotate([0, 0, 90]) klemme();
  }
  // Kabel von der Box zum Sensorkopf
  color("#333") hull() { translate([cam_x + platine[0] / 2, aussen[1] + 1, boden + 8]) sphere(d = 3); translate([aussen[0] + 20, aussen[1] + 6, boden + 14]) sphere(d = 3); }
  color("#333") hull() { translate([aussen[0] + 20, aussen[1] + 6, boden + 14]) sphere(d = 3); translate([aussen[0] + 40 + k_aussen[0] / 2, aussen[1] / 2 - k_aussen[1] / 2 - 4, boden + 22]) sphere(d = 3); }
}
