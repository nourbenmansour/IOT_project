// PlantAqua - firmware Arduino UNO (R3/R4)
// Capteur sol A0 | DHT sur D7 | Servo sur D9 | LCD 16x2 (RS12 E11 D4=5 D5=4 D6=3 D7=2)
// Liaison PC : 115200 bauds, 1 ligne JSON par mesure ; le PC envoie 'o' (ouvrir), 'i' (ouvrir/IA), 'c' (fermer), 'p' (ping)
#include <Servo.h>
#include <DHT.h>
#include <LiquidCrystal.h>

// ---------- paramètres (à calibrer) ----------
const int   PIN_SOL = A0;
const int   PIN_DHT = 7;
const int   PIN_SERVO = 9;
#define     DHT_TYPE DHT22          // DHT22 (Wokwi) ; mettre DHT11 pour le modèle bleu bas de gamme
const int   RAW_SEC = 620;          // valeur brute capteur à l'air libre (0 %)
const int   RAW_EAU = 300;          // valeur brute capteur dans l'eau (100 %)
const float SEUIL_PCT = 35.0;       // règle de secours locale
const int   ANGLE_FERME = 0;
const int   ANGLE_OUVERT = 90;
const unsigned long DUREE_MAX_MS  = 30000UL;          // F5 : durée max (jamais dépassée)
const unsigned long DELAI_MIN_MS  = 3600000UL;        // F5 : 60 min entre deux arrosages auto
const unsigned long MESURE_MS     = 5000UL;           // mettre 300000UL (5 min) en production
const unsigned long PC_TIMEOUT_MS = 30000UL;          // sans ping du PC => mode dégradé

Servo moteur;
DHT dht(PIN_DHT, DHT_TYPE);
LiquidCrystal lcd(12, 11, 5, 4, 3, 2);

bool vanneOuverte = false;
unsigned long tOuverture = 0, tFermeture = 0, tMesure = 0, tPing = 0;
bool dejaArrose = false;
const char* sourceCourante = "regle";
float solPct = 0, temp = NAN, air = NAN;
bool capteurOk = true;

void evt(const char* nom, const char* src, unsigned long dureeS) {
  Serial.print(F("{\"evt\":\"")); Serial.print(nom);
  Serial.print(F("\",\"source\":\"")); Serial.print(src);
  Serial.print(F("\",\"duree_s\":")); Serial.print(dureeS);
  Serial.println('}');
}

void ouvrir(const char* src) {
  if (vanneOuverte) return;
  moteur.write(ANGLE_OUVERT);
  vanneOuverte = true; tOuverture = millis(); sourceCourante = src;
  evt("ouverture", src, DUREE_MAX_MS / 1000);
}

void fermer() {
  if (!vanneOuverte) return;
  moteur.write(ANGLE_FERME);
  vanneOuverte = false; tFermeture = millis(); dejaArrose = true;
  evt("fermeture", sourceCourante, (millis() - tOuverture) / 1000);
}

void lireCapteurs() {
  int raw = analogRead(PIN_SOL);
  capteurOk = (raw > 50 && raw < 1000);   // hors plage => capteur débranché / en court-circuit
  solPct = constrain(map(raw, RAW_SEC, RAW_EAU, 0, 100), 0, 100);
  temp = dht.readTemperature();
  air = dht.readHumidity();
}

void envoyerMesure() {
  Serial.print(F("{\"humidite_sol\":")); Serial.print(solPct, 1);
  Serial.print(F(",\"temperature\":"));  if (isnan(temp)) Serial.print(F("null")); else Serial.print(temp, 1);
  Serial.print(F(",\"humidite_air\":")); if (isnan(air))  Serial.print(F("null")); else Serial.print(air, 1);
  Serial.print(F(",\"vanne\":")); Serial.print(vanneOuverte ? 1 : 0);
  Serial.print(F(",\"capteur_ok\":")); Serial.print(capteurOk ? 1 : 0);
  Serial.println('}');
}

void afficher() {
  lcd.setCursor(0, 0);
  lcd.print(F("Sol:")); lcd.print((int)solPct); lcd.print(F("% T:"));
  if (isnan(temp)) lcd.print(F("--")); else lcd.print((int)temp);
  lcd.print(F("C   "));
  lcd.setCursor(0, 1);
  lcd.print(F("Air:"));
  if (isnan(air)) lcd.print(F("--")); else lcd.print((int)air);
  lcd.print(F("% "));
  lcd.print(vanneOuverte ? F("VANNE ON ") : F("vanne off"));
}

void setup() {
  Serial.begin(115200);
  moteur.attach(PIN_SERVO);
  moteur.write(ANGLE_FERME);          // F11 : fermée au démarrage
  dht.begin();
  lcd.begin(16, 2);
  lcd.print(F("PlantAqua"));
  tPing = millis();
}

void loop() {
  unsigned long now = millis();

  // 1) commandes du PC (non bloquant)
  while (Serial.available()) {
    char c = Serial.read();
    tPing = now;                       // tout octet reçu = PC vivant
    if (c == 'o') ouvrir("manuel");
    else if (c == 'i') ouvrir("ia");
    else if (c == 'c') fermer();
  }

  // 2) sécurité : durée max, quoi qu'il arrive
  if (vanneOuverte && now - tOuverture >= DUREE_MAX_MS) fermer();

  // 3) mesures périodiques
  if (now - tMesure >= MESURE_MS || tMesure == 0) {
    tMesure = now;
    lireCapteurs();
    envoyerMesure();
    afficher();

    // 4) règle de secours locale si le PC ne répond plus (F4 / résilience)
    bool pcVivant = (now - tPing) < PC_TIMEOUT_MS;
    bool delaiOk = !dejaArrose || (now - tFermeture) >= DELAI_MIN_MS;
    if (!pcVivant && capteurOk && !vanneOuverte && solPct < SEUIL_PCT && delaiOk) ouvrir("regle");
  }
}
