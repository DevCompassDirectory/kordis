# Planvent — Marktvalidatie: is er echt vraag?

**Datum:** 12 augustus 2026
**Status:** Go/no-go analyse op basis van marktonderzoek aug 2026
**Conclusie vooraf:** GO, maar met een gewijzigde volgorde: de **tool** is het product, het **netwerk** is v2, en **DBA-compliance** wordt een kernonderdeel in plaats van een bijzaak.

---

## 1. De negatieve signalen (eerst het slechte nieuws)

1. **De zzp-markt krimpt en wordt juridisch riskant.** Sinds de DBA-handhaving (jan 2025) daalde het aantal zzp'ers met 62.000 in één jaar — de eerste daling in tien jaar (CBS). Vanaf 2026 zijn vergrijpboetes mogelijk; vanaf 2027 geldt een rechtsvermoeden van werknemerschap onder ~€39/uur — precies het tarief van stagehands en junior technici. Werkgevers vluchten naar uitzenden (+13,8% in 2025). De pure "boek een zzp'er per shift"-markt wordt kleiner en enger.
2. **Het marketplace-model is in NL kapotgeprocedeerd.** Helpling: door de Hoge Raad tot uitzendbureau verklaard → failliet (2025). Temper: door het Hof Amsterdam tot uitzendbureau verklaard (juni 2026), cassatie loopt. YoungOnes: door de Arbeidsinspectie als uitzendbureau bestempeld. Patroon: wie tarieven zet, betalingen afhandelt en werkenden toewijst, wordt als uitzendbureau geherkwalificeerd, met terugwerkende loonclaims.
3. **Disintermediatie is bewezen gedrag.** Onderzoek (Gu & Zhu, Management Science 2021): hoe beter de match, hoe sneller partijen het platform omzeilen. In eventcrew is "WhatsApp na de eerste klus" de norm — het slechtst denkbare profiel voor een transactie-fee-model.
4. **De midden-festivalmarkt krimpt** (100+ festivals gestopt in 2024; groei zit bij indoor en zakelijk).
5. **Rentman beweegt onze kant op**: hun Enterprise-tier bevat inmiddels een "integrated freelancer marketplace". En er bestaat al een Nederlandse poging in onze exacte niche: FreelanceCrew.eu (volwassenheid onduidelijk).
6. **Er is géén onafhankelijk onderzoek** dat de planningspijn kwantificeert — alle "spreadsheet-chaos"-verhalen komen uit marketing van de tools zelf. Primaire validatie (interviews) blijft nodig.

## 2. De positieve signalen

1. **Bedrijven betalen vandaag al €50–€900/maand voor crewplanning** (Rentman, CrewPlanner, Crewtool €125–250, Fleks). De categorie bestaat en heeft prijskracht.
2. **De behoefte aan flexibele arbeid is onverminderd** — hij verschuift alleen van rauwe zzp-inhuur naar uitzenden én naar *gedocumenteerde, compliante* zzp-inhuur. Het planningsprobleem verdwijnt niet, het wordt zwaarder.
3. **Het sterkste vraagsignaal: het AV-sector-akkoord met de Belastingdienst (april 2026).** Na twee jaar onderhandelen ligt er een raamwerk met checklists en vragenlijsten per rol dat bepaalt wanneer zzp-inhuur mag — en kleine bedrijven zeggen expliciet dat ze de administratie ervan niet kunnen bemannen. Dat is een concrete, onvervulde behoefte: per-boeking-dossiers, rol-checks en audit trails, geïntegreerd in de planning.
4. **De categorie levert exits op.** Rentman: €20M groeikapitaal (2023). CrewPlanner: overgenomen door Securex (juli 2025). Nowsta: $41M. Ubeya: $10M. Elke winnaar is **single-tenant SaaS verkocht aan de partij die de pool al heeft** — geen enkele is een open marketplace.
5. **Cold-start-literatuur wijst één route aan die werkt:** "come for the tool, stay for the network" (OpenTable-pad). Een tool die op dag één waarde heeft voor één bedrijf alleen, en waarvan de netwerkdata (freelancer-profielen met eigen agenda) als bijproduct ontstaat.

## 3. Het eerlijke antwoord

**Is er vraag? Ja — naar de tool. Nog niet bewezen — naar het netwerk.**

Je verspilt je tijd níet, mits je het product anders framet dan "een platform waar vraag en aanbod elkaar vinden":

- **Wat je verkoopt (v1):** een crewplanning-SaaS waarmee een eventbedrijf zijn *eigen* pool plant — eigen personeel, eigen vaste freelancers, eigen vaste providers — met als unieke troeven: (1) de freelancer heeft één profiel + agenda over alle opdrachtgevers heen (dat heeft Rentman structureel niet), en (2) elke boeking bouwt automatisch een DBA-dossier op (opdrachtbevestiging, rol-check conform het AV-akkoord, audit trail). Abonnement, geen transactie-fee.
- **Wat vanzelf meegroeit (v2):** doordat freelancers hun profiel en agenda zelf bezitten, ontstaat het netwerk als bijproduct. Pas als honderden profielen bestaan, zet je "ontdek nieuwe freelancers" aan.
- **Wat je nooit doet:** tarieven zetten, betalingen tussen partijen afhandelen, of mensen toewijzen. Dat is exact het feitencomplex waarop Temper en Helpling zijn geherkwalificeerd. Planvent faciliteert; partijen contracteren rechtstreeks. (Goed nieuws: CORE-V2 zit al zo in elkaar — tarieven zijn tussen partijen, betaling is een abonnement.)

## 4. Wijzigingen op CORE-V2 (drie stuks)

1. **Positionering pilot:** "plan je eigen crew-pool, DBA-proof" in plaats van "vind nieuwe mensen". De zoeken/ontdekken-functie in M4 wordt minimaal (uitnodigen op e-mailadres is de hoofdflow); publieke doorzoekbaarheid van profielen verhuist naar de v2-backlog.
2. **Nieuwe module hoog op de backlog, mogelijk deels in de pilot: "Inhuur-dossier (DBA)"** — per boeking: opdrachtbevestiging genereren, rol-checklist (AV-akkoord), tarief-vastlegging, exporteerbaar dossier. Dit is de sterkste differentiator die het onderzoek heeft opgeleverd én anti-disintermediatie-lijm: ook bij de tiende boeking van dezelfde freelancer wil je het dossier.
3. **Validatie-gate vóór M4:** niet doorbouwen aan team/response-flows voordat er gesproken is met 15–20 planners/eigenaren (eventproductie, AV, festivalorganisatie) én er 3–5 schriftelijke pilot-commitments liggen (desnoods met pilotcode gratis, maar mét intentieverklaring voor betaald gebruik daarna). Interviewdoelen: hoe plannen ze nu, wat kost een misboeking, wat doen ze sinds de DBA-handhaving, zouden ze het dossier-per-boeking betalen.

## 5. Zijn er betere/snellere ideeën?

Eerlijk beoordeeld:

| Idee | Oordeel |
|---|---|
| **Leveranciers-tijdslots op-/afbouw** | Markt is leeg en single-player, maar: kleine TAM, extreem seizoensgebonden, budgethouder is ops. Sterk als **module** op Planvent (tweede doelgroep), zwak als zelfstandig bedrijf. |
| **Generieke DBA-compliance tool** | Timing perfect, maar al druk (ZZPShield, DBAtool.nl, Beheersingsmodel.nl, LanceFree) en gevoelig voor wetswijziging (VBAR). Als losstaand product: nee. **Ingebed in een event-verticale planner: ja** — dat is precies wijziging 2. |
| **Kale goedkope crew-planner** | Prijsparaplu is dunner dan gedacht (Rentman crew v.a. €39 + €14/planner, gratis crew-accounts). Winnen op prijs kan niet; winnen op workflow-fit voor freelance-zware NL-bedrijven + compliance wél. Dat ís het gereframede Planvent. |

**Conclusie:** het beste realiseerbare idee ís Planvent — maar dan de versie uit §3: tool eerst, compliance ingebouwd, netwerk als stille v2, abonnement als verdienmodel. Die vorm heeft bewezen exits in exact deze niche.

---

## Bronnen (selectie)

- CBS zzp-daling 2025: cbs.nl/nl-nl/nieuws/2026/07 · ZiPconomy zzp-dossier juni 2026
- Temper-uitspraak Hof: nos.nl/artikel/2618890 · VNPF-waarschuwing: vnpf.nl (18 juni 2026)
- Helpling-faillissement: facto.nl · abu.nl (Hoge Raad, april 2025)
- AV-sector-akkoord fiscus: zipconomy.nl (mei 2026)
- Uitzendgroei +13,8%: zzpnieuws.nl (Van Spaendonck, juli 2026)
- Rentman €20M: tech.eu (dec 2023) · CrewPlanner→Securex: dvo.be (juli 2025)
- Disintermediatie: Gu & Zhu, Management Science 2021 (fengzhu.info/disintermediation.pdf)
- Cold start: cdixon.org "come for the tool" · Andrew Chen, The Cold Start Problem
- Festivalmarkt: vvem.nl/Respons (jan 2025) · clcvecta.nl (jan 2026)
