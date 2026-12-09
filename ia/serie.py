"""Pont Arduino <-> SQLite. Usage : python ia/serie.py COM3   (ou rfc2217://localhost:4000 pour Wokwi)"""
import json, os, sqlite3, sys, time
from datetime import datetime
import serial  # pip install pyserial

PORT = sys.argv[1] if len(sys.argv) > 1 else "COM3"
DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "plantaqua.db")

db = sqlite3.connect(DB)
ser = serial.serial_for_url(PORT, baudrate=115200, timeout=0.2)
now = lambda: datetime.now().isoformat(timespec="seconds")

def traiter(d):
    if "evt" in d:
        if d["evt"] == "ouverture":
            db.execute("INSERT INTO arrosages(horodatage,duree_s,source) VALUES(?,?,?)", (now(), d["duree_s"], d["source"]))
        elif d["evt"] == "fermeture":  # durée réelle
            db.execute("UPDATE arrosages SET duree_s=? WHERE id=(SELECT MAX(id) FROM arrosages)", (max(1, d["duree_s"]),))
    else:
        db.execute("INSERT INTO mesures(horodatage,humidite_sol,temperature,humidite_air) VALUES(?,?,?,?)",
                   (now(), d.get("humidite_sol"), d.get("temperature"), d.get("humidite_air")))
    db.commit()

def envoyer_commandes():
    ser.write(b"p")  # ping : prouve à la carte que le PC est vivant
    for cid, typ in db.execute("SELECT id,type FROM commandes WHERE statut='en_attente' ORDER BY id").fetchall():
        ser.write(b"o" if typ == "ouvrir" else b"c")
        db.execute("UPDATE commandes SET statut='executee' WHERE id=?", (cid,))
    db.commit()

dernier = 0
print("Connecté à", PORT)
while True:
    ligne = ser.readline().decode(errors="ignore").strip()
    if ligne.startswith("{"):
        try:
            traiter(json.loads(ligne)); print(ligne)
        except json.JSONDecodeError:
            pass
    if time.time() - dernier >= 1:
        dernier = time.time(); envoyer_commandes()
