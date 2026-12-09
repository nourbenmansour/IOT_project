"""Simulateur d'Arduino SANS carte : écrit des mesures dans plantaqua.db et exécute les commandes du dashboard.
Usage : python ia/simuler.py    (laisser tourner, Ctrl+C pour arrêter)"""
import os, random, sqlite3, time
from datetime import datetime

DB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "plantaqua.db")
db = sqlite3.connect(DB, timeout=10)
db.execute("PRAGMA journal_mode=WAL")
now = lambda: datetime.now().isoformat(timespec="seconds")

row = db.execute("SELECT humidite_sol FROM mesures ORDER BY id DESC LIMIT 1").fetchone()
sol = row[0] if row and row[0] is not None else 55.0
ferme_a = 0.0  # instant de fermeture automatique de la vanne simulée

def ouvrir(source, duree=15):
    global ferme_a
    ferme_a = time.time() + duree
    db.execute("INSERT INTO arrosages(horodatage,duree_s,source) VALUES(?,?,?)", (now(), duree, source))
    print("vanne OUVERTE", source)

print("Simulateur lancé (mesure toutes les 5 s)")
while True:
    for cid, typ in db.execute("SELECT id,type FROM commandes WHERE statut='en_attente' ORDER BY id").fetchall():
        if typ == "ouvrir": ouvrir("manuel")
        else:
            ferme_a = 0; print("vanne FERMÉE")
        db.execute("UPDATE commandes SET statut='executee' WHERE id=?", (cid,))
    vanne = time.time() < ferme_a
    sol = min(95, sol + 1.2) if vanne else max(5, sol - 0.15)
    if not vanne and sol < 30 and random.random() < 0.3:
        ouvrir("regle", 12)
    h = datetime.now().hour + datetime.now().minute / 60
    temp = 21 + 3.5 * __import__("math").sin((h - 9) / 24 * 6.2832) + random.uniform(-.2, .2)
    db.execute("INSERT INTO mesures(horodatage,humidite_sol,temperature,humidite_air,pluie_prevue) VALUES(?,?,?,?,?)",
               (now(), round(sol, 1), round(temp, 1), round(60 - (temp - 20) * 2 + random.uniform(-1, 1), 1), 0))
    db.commit()
    time.sleep(5)
