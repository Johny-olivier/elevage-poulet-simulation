# Verification logique - jeu de donnees examen (Borboneze)

## Hypotheses et traduction des termes
- **Prix d'achat** = 500 Ar par poulet
- **LOT 1** = 500 poulets => **prix achat total = 250 000 Ar**
- **Maty** = mortalite (ici: 15 morts le 01/02/2026)
- **Nahazo atody** = ponte (recensement des oeufs)
- **Nb jour foy = 30** => incubation a `date_ponte + 30 jours`
- **Option B**: le jour d'entree compte comme 1 jour complet (S1 nourriture des le jour 1)

## Rappel des donnees
- Race: **Borboneze**
- Date ajout lot: **01/01/2026**
- Effectif initial: **500 poulets**
- Prix achat unitaire: **500 Ar**
- Prix nourriture: **5 Ar / g**
- Prix vente poulet: **15 Ar / g**
- Prix oeuf: **500 Ar**
- Mortalites: **15** le **01/02/2026**
- Ponte: **100** le **02/02/2026**, **150** le **15/02/2026**
- Incubation (30 jours apres ponte):
  - 02/02/2026 -> 04/03/2026 (100 oeufs)
  - 15/02/2026 -> 17/03/2026 (150 oeufs)

### Croissance (gains + nourriture / semaine)
S0=50g (0), S1=20g (75), S2=25g (80), S3=30g (100), S4=40g (150), S5=80g (170),  
S6=85g (190), S7=100g (200), S8=100g (250), S9=90g (270), S10=140g (290),  
S11=200g (300), S12=220g (370), S13=265g (390), S14=285g (350), S15=300g (300),  
S16=350g (450), S17=400g (500), S18=420g (400), S19=430g (500), S20=500g (500),  
S21=530g (650), S22=600g (600), S23=400g (750), S24=100g (750), S25=0g (600)

---

## Date de filtre 1: **31/01/2026**
### Effectif
- Morts: 0
- Restants: **500**

### Nourriture
Jours 1-31 (Option B) :
- S1: 7 jours -> 75 g/poulet
- S2: 7 jours -> 80 g/poulet
- S3: 7 jours -> 100 g/poulet
- S4: 7 jours -> 150 g/poulet
- S5: 3 jours -> 170 * 3/7 = 72,86 g/poulet
- Total par poulet = **477,86 g**
- Total lot = 500 * 477,86 = **238 928,57 g**
- Cout nourriture = 238 928,57 * 5 = **1 194 642,86 Ar**

### Poids moyen
Jours ecoules = 31
- Poids = S0 + (S1..S4 complets) + 3/7 de S5
- Poids = 50 + (20+25+30+40) + 80*3/7
- Poids = **199,29 g**

### Valeur poulets
500 * 199,29 g * 15 Ar/g = **1 494 642,86 Ar**

### Valeur oeufs
0 (pas encore de ponte) = **0 Ar**

### Benefice estime
1 494 642,86 - 250 000 - 1 194 642,86 = **50 000,00 Ar**

---

## Date de filtre 2: **28/02/2026**
### Effectif
- Morts: 15 (01/02/2026)
- Restants: **485**

### Nourriture
Jours 1-32 (500 poulets) + Jours 33-59 (485 poulets)
- Total lot = **652 928,57 g**
- Cout nourriture = 652 928,57 * 5 = **3 264 642,86 Ar**

### Poids moyen
Jours ecoules = 59
- Poids = S0 + (S1..S8 complets) + 3/7 de S9
- Poids = 50 + 480 + 90*3/7
- Poids = **568,57 g**

### Valeur poulets
485 * 568,57 g * 15 Ar/g = **4 136 357,14 Ar**

### Valeur oeufs
Ponte 02/02 (100) + 15/02 (150) = 250 oeufs (pas encore incubes)  
250 * 500 = **125 000 Ar**

### Benefice estime
4 136 357,14 + 125 000 - 250 000 - 3 264 642,86 = **746 714,28 Ar**

---

## Date de filtre 3: **04/03/2026**
### Effectif
- Morts: 15 (01/02/2026)
- Restants: **485**

### Nourriture
Jours 1-32 (500 poulets) + Jours 33-63 (485 poulets)
- Total lot = **727 757,14 g**
- Cout nourriture = 727 757,14 * 5 = **3 638 785,71 Ar**

### Poids moyen
Jours ecoules = 63
- Poids = S0 + (S1..S9 complets)
- Poids = 50 + 570
- Poids = **620,00 g**

### Valeur poulets
485 * 620,00 g * 15 Ar/g = **4 510 500,00 Ar**

### Valeur oeufs
Incubation le 04/03/2026 (100 oeufs)  
Reste non incube = 150 oeufs  
150 * 500 = **75 000 Ar**

### Benefice estime
4 510 500,00 + 75 000 - 250 000 - 3 638 785,71 = **696 714,29 Ar**

### Lot enfant cree (incubation du 04/03/2026)
- Lot: **ECLO-70002** (100 oeufs incubés -> 100 poussins)
- Date d'entree: 04/03/2026
- Effectif: 100
- Age (Option B): 1 jour => 1/7 semaine
- Poids moyen = S0 + S1 * 1/7 = 50 + 20/7 = **52,86 g**
- Nourriture = 75/7 g/poulet = 10,71 g -> total **1,07 kg**
- Cout nourriture = 1 071,43 g * 5 = **5 357,14 Ar**
- Valeur poulets = 100 * 52,86 * 15 = **79 285,71 Ar**
- Benefice estime = 79 285,71 - 5 357,14 = **73 928,57 Ar**

### Total (04/03/2026)
- Benefice total = 696 714,29 + 73 928,57 = **770 642,86 Ar**
