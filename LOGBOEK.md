# Daily Arcade · Logboek

Dit logboek bevat de geschiedenis van de projectchat. Bovenaan staan de grote lijnen. Onder **Gesprek per stap** staan de zichtbare verzoeken en vervolgvragen in volgorde, met hun uitkomst en uitleg. De berichten zijn in eigen woorden weergegeven. Exacte datums ontbreken bij oudere stappen.

## Projectstart en echte spelinhoud

- De Word-brief legde de oorspronkelijke spelkeuze vast. Daily Arcade kreeg een Engelstalige interface, een eigen map per spel, een Node.js-server, SQLite voor spelgegevens en een genegeerde map voor lokale API-sleutels.
- De wens was een rustige, verzorgde site met gecentreerde spelpagina’s en duidelijke feedback. Practice werd de modus om nieuwe rondes te spelen of dezelfde puzzel opnieuw te proberen.
- Fictieve nummers, albumhoezen en namen moesten plaatsmaken voor echte inhoud. Voor muziek kwamen officiële YouTube-bronnen en MusicBrainz-verwijzingen in beeld. Track Hunt gebruikt hints tijdens het raden en toont de officiële video bij het resultaat.
- Album Zoom kreeg meer echte albums, met voorkeur voor hoezen die het antwoord zo min mogelijk weggeven. Meteora en Hybrid Theory kregen echte hoezen. De aparte Linkin Park-knop is later verwijderd. De oefenrotatie voorkomt dat een album opnieuw verschijnt voordat de selectie is doorlopen.
- Zoekvoorstellen verschijnen pas na invoer en filteren op wat de speler typt. Dit was onder meer belangrijk bij Club Career, Album Zoom, Border Route en Film Flash.

## Verbeteringen aan de spellen

- Word of the Day accepteert gangbare woorden zoals ‘drive’. PokéDex Quest kreeg een grotere Pokédex en vergelijkbare antwoorden in een tabel met kleurfeedback.
- Cover or Original, Hit Timeline, Soundtrack Detective, Club Career, Price Drop, Trivia Trap en Which Came First kregen verzoeken voor duidelijkere uitleg of een overzichtelijkere presentatie. De gewenste uitbreidingen bestonden uit meer herkenbare nummers, bekende voetballers, productfoto’s en meer triviavragen.
- Beat Memory kreeg een visuele timingaanwijzing. Code Breaker gebruikt een tabel met feedback per positie. Voor Letter Ladder was de wens dat begin en eind zichtbaar blijven bij een groeiende lijst zetten. Number Rush accepteert geldige berekeningen met een deel van de tegels en kan voortbouwen op het vorige resultaat.
- Voor Word Groups kwamen uitleg en hints aan bod. Voor Daily Dash kwamen voorspelbare sprongen en haalbare afstanden tussen hindernissen aan bod.
- Border Route kreeg één ingang en start op Easy. Je typt landen en ziet geen landnaam bij het aanwijzen op de kaart. Easy vraagt 2–3 tussenlanden, Normal 5–6 en Hard 9 of meer. Start en bestemming tellen niet mee. De ronde eindigt zodra je de bestemming via een geldige landgrens kunt bereiken. Geldige omwegen kunnen dezelfde punten opleveren. De kaart kreeg correcties bij de datumgrens en landnamen zoals Democratic Republic of the Congo worden voluit getoond.

## Film Flash en Music Flash

- Film Flash gebruikt vier fragmenten van 0,5, 2, 5 en 10 seconden vanaf hetzelfde punt. Het gekozen startpunt ligt tussen 0:10 en 1:05 en het fragment eindigt uiterlijk op 1:15. Teksthints maakten plaats voor de trailer.
- De gebruiker wilde herkenbare films voor Nederlandse jongeren en keurde een lijst met bekende franchises goed, waaronder Spider-Man, Batman, The Hunger Games en The Lord of the Rings. Voor lokaal gebruik waren maar weinig geschikte officiële trailers met verifieerbare hergebruiklicentie beschikbaar. Nadat zichtbare YouTube-titels voorlopig mochten, kwamen officiële YouTube-embeds erbij. De catalogus bevat 23 films, waarvan 19 via YouTube. De vier lokale trailers zijn vervangen door bronversies in 720p of 1080p.
- Music Flash werd een apart spel in de top drie. Track Hunt verhuisde naar de overige muziekspellen. De eerste versie gebruikte zes lokale opnames. Daarna kwamen bekende YouTube-hits op verzoek in de quiz. Een test met alleen audio viel terug op lokale opnames, omdat de officiële YouTube-speler audio en video samen afspeelt. Vervolgens kwamen de YouTube-hits terug met een compacte speler linksonder op brede schermen.
- Music Flash gebruikt nu 0,5, 2, 5, 10 en 15 seconden vanaf één startpunt. Nieuwe puzzels gebruiken een startpunt tussen 0:00 en 1:45, zodat het laatste fragment uiterlijk op 2:00 eindigt. Opgeslagen puzzels behouden hun startpunt.
- De Music Flash-catalogus groeide van 15 naar 65 en vervolgens naar 166 nummers. De laatste uitbreiding bestond uit 100 hits met meer dan één miljard YouTube-views en de apart gevraagde *Bouncezaag*. De officiële videoclip noemt Opgekonkerd, Invaderz en Gezellige Uptempo als artiesten.

## Spelkaarten, accounts en vrienden

- Spelkaarten tonen altijd **Play**. Wie een afgeronde daily opnieuw opent, kan de daily-resultaten bekijken of een nieuwe oefenronde starten.
- Accounts ondersteunen registreren, inloggen en uitloggen. Bij registratie verhuist bestaande gastvoortgang uit dezelfde browser naar het account. De profielgeschiedenis is beschikbaar na inloggen en toont maximaal acht resultaten per pagina.
- Vriendschapsverzoeken lopen via gebruikersnamen. Bevestigde vrienden kunnen elkaars vriendenprofiel zien en scores vergelijken. De aparte **Friends**-pagina toont uitslagen van vandaag en beste daily-scores in horizontaal scrollbare tabellen. Antwoorden en eerdere pogingen blijven privé.
- Het eigen profiel toont de profielfoto links en de gebruikersnaam rechts. **Sign out** staat onderaan. Tien afbeeldingen uit de aangeleverde ZIP zijn toegevoegd als avataropties in `public/avatars/`.

## 11 december 2026 · Navigatie en Sudoku

- Op **Friends** zijn avatar en naam op de vriendenkaarten vergroot. **Archive** is verwijderd uit de hoofdnavigatie. Oude resultaten blijven bereikbaar vanuit de profielgeschiedenis.
- Een screenshot verduidelijkte het Sudoku-probleem: de cijfers van het raster kwamen ook in een lange genummerde hintlijst terecht. Die lijst is voor beide Sudoku-formaten weggehaald. Vaste cijfers staan in het bord. Typen en het toetsenblok blijven beschikbaar.
- Bij de Sudoku-correctie slaagden alle 41 tests. Daarna is dit logboek toegevoegd en vanuit `AGENTS.md` gelinkt.

## Later besproken

- Eén superbeheerder met een eigen beheerscherm is besproken. De eerste uitgewerkte accountversie richt zich op inloggen, vriendschappen en scores vergelijken.
- Extra profielideeën zijn beste scores, langere streakstatistieken, prestaties, vriendenklassementen en uitdagingen met dezelfde puzzel. Live 1v1 is een wens voor later.

## Gesprek per stap

### Eerste website en inhoud

| Stap | Verzoek of vraag | Uitkomst en betekenis voor de site |
| --- | --- | --- |
| 1 | Bouw een daily-gameswebsite op basis van het meegestuurde Word-bestand. Geef spellen eigen mappen en gebruik HTML, CSS, JavaScript, Node.js en SQLite. Houd API-sleutels uit GitHub en maak een `AGENTS.md`. | De projectstructuur verdeelt browsercode, spelregels, gedeelde hulpfuncties en servercode. SQLite bewaart spelrondes. Lokale inloggegevens voor externe API’s horen in de genegeerde map. `AGENTS.md` houdt projectafspraken beschikbaar voor volgende wijzigingen. |
| 2 | Kunnen de spellen echte liedjes van Spotify, YouTube of SoundCloud gebruiken? De eerste muziek was ongeschikt. | Dit startte het onderzoek naar echte opnames, beschikbare API’s en de manier waarop een quiz muziek mag afspelen. |
| 3 | Gebruik MusicBrainz en echte liedjes. | MusicBrainz werd onderdeel van de muziekworkflow voor het opzoeken van titels, artiesten en opname-ID’s. Voor het afspelen is daarnaast een audiobestand of videobron nodig. |
| 4 | Loop het hele project na op verzonnen inhoud. Vervang bijvoorbeeld ‘Soft Orbit — North Window’ en maak het mogelijk bekende YouTube-nummers toe te voegen. | Echte albumhoezen, tracklists en herkenbare muziek werden het uitgangspunt. De Track Hunt-workflow kreeg een importcommando voor YouTube-links en een apart synchronisatiecommando voor MusicBrainz. De officiële video verschijnt bij Track Hunt op het resultaatscherm. |
| 5 | Pas de spellen één voor één aan en laat alles herhaalbaar zijn. | De lijst vroeg om een ruimer woordenboek en gecentreerde pagina’s, tabellen met kleurfeedback bij PokéDex Quest en Code Breaker, betere uitleg bij muziek- en triviagames, een wereldkaart en routefeedback, trailerfragmenten in Film Flash, een scrollbare Letter Ladder, een duidelijker Number Rush, een Sudoku-toetsenblok, hints bij Word Groups en een betere Daily Dash. In Practice kan de speler na een ronde dezelfde puzzel opnieuw proberen of een nieuwe kiezen. |
| 6 | Breid herkenbare inhoud uit en verfijn de spelregels. | Track Hunt moest meer nummers krijgen, eerdere hints bewaren en een korte bevestiging tonen bij een goed antwoord. Verder werd gevraagd om meer Pokémon, albums, nummers, voetballers en triviavragen, een vallende bal bij Beat Memory, productfoto’s bij Price Drop, meer woorden bij Letter Ladder en betere sprongen en hindernissen bij Daily Dash. Voor Border Route moest de invoer getypt worden en de ronde eindigen zodra de bestemming bereikbaar is. Voor Number Rush mochten ongebruikte tegels overblijven en moest het vorige resultaat kunnen worden hergebruikt. Een aantal reeds goedgekeurde spellen moest blijven zoals het was. |

### Album Zoom, Border Route en zoeksuggesties

| Stap | Verzoek of vraag | Uitkomst en betekenis voor de site |
| --- | --- | --- |
| 7 | De albumhoes is verdwenen in Album Zoom. | De speler moest de albumfoto weer kunnen zien. De normale spelstand gebruikt echte albumhoezen. |
| 8 | Er is maar één nieuw album te zien. Voeg ongeveer 25 albums toe. | Uitbreiding van de speelbare catalogus werd onderdeel van de verbetering van Album Zoom. |
| 9 | Voeg herkenbare albums toe waarvan de hoes titel en artiest zo min mogelijk weggeeft. Toon zoeksuggesties pas na typen. | Bij de selectie werd herkenbaarheid afgewogen tegen het risico op spoilers. Een leeg zoekveld toont geen lijst met suggesties. |
| 10 | Voeg *Meteora* en *Hybrid Theory* van Linkin Park toe. | Beide albums werden onderdeel van de gewenste Album Zoom-selectie. |
| 11 | De Linkin Park-albums zijn niet te zien. | De gebruiker meldde dat de toevoeging nog niet merkbaar was. De vindbaarheid en speelbaarheid werden daarmee onderdeel van de controle. |
| 12 | Laat een album pas terugkomen nadat de hele selectie is doorlopen. | Album Zoom houdt in Practice bij welke albums een speler al heeft gezien en begint daarna een nieuwe cyclus. |
| 13 | Gebruik de meegestuurde hoezen van de twee Linkin Park-albums. | De echte hoezen kregen voorrang boven willekeurige artiestenfoto’s. |
| 14 | Haal de aparte Linkin Park-knop weg. | De aparte ingang verdween. De albums horen bij de gewone selectie. |
| 15 | Toon bij Border Route tijdens het typen geen hele landenlijst en geef geldige omwegen ook punten. | De speler moet uitgaan van de kaart en zijn eigen kennis. De routefeedback maakt onderscheid tussen voortgang, een omweg en een ongeldige grensovergang. Een geldige omweg kan dezelfde punten opleveren. |
| 16 | Voeg Easy, Normal en Hard toe met respectievelijk 2–3, 5–6 en minstens 9 landen. | De routekeuze werd verdeeld over drie moeilijkheidsgraden. |
| 17 | Gebruik één ingang voor Border Route, begin op Easy, haal landnamen bij hover weg en herstel de vreemde lijn door Rusland. | De moeilijkheidskeuze kwam binnen het spel. De kaart toont geen landnaam bij aanwijzen en kreeg een correctie waar de wereldkaart bij de datumgrens aansluit. |
| 18 | Schrijf afgekorte landnamen voluit en laat zoeken op ‘cong’ beide Congo’s opleveren. | Landnamen en zoekvoorstellen werden leesbaarder. De twee landen blijven afzonderlijke antwoorden. |
| 19 | De screenshot met Kenya → Uganda lijkt niet te kloppen. | De screenshot maakte duidelijk dat een aangrenzende bestemming een te korte route opleverde om als gewone Easy-puzzel te dienen. |
| 20 | Tel start- en eindland niet mee voor de moeilijkheid. | De aantallen geven het aantal tussenlanden op de kortste route aan. Een bestaande direct aangrenzende route kan nog steeds correct worden afgerond. |
| 21 | Haal de volledige suggestielijsten overal weg en filter zodra ik letters typ, vooral bij Club Career. | De gedeelde invoer toont suggesties op basis van de getypte tekst. Titels die met de invoer beginnen krijgen voorrang. |

### Film Flash en de zoektocht naar trailers

| Stap | Verzoek of vraag | Uitkomst en betekenis voor de site |
| --- | --- | --- |
| 22 | Gebruik echte trailers in plaats van hints. Speel 0,5, 2, 5 en 10 seconden vanaf één startpunt tussen 0:10 en 1:15. | Het startpunt blijft gelijk binnen de ronde. De langste clip moet uiterlijk op 1:15 stoppen, dus de laatst mogelijke start is 1:05. |
| 23 | Toon passende filmtitels tijdens het typen en vervang films van vóór 2000 door ongeveer 30 nieuwere films. | Zoekvoorstellen werden gekoppeld aan de filmcatalogus. Recente films kregen voorrang bij het samenstellen van de selectie. |
| 24 | Kies ongeveer 50 films die een Nederlandse tiener kent en haal Balestra eruit. | Bekende franchises zoals Spider-Man, Batman, Iron Man en The Lord of the Rings werden de maatstaf. Balestra verdween uit de speelbare selectie. |
| 25 | Vervang films die Nederlandse jongens van 14–16 waarschijnlijk niet kennen. Denk aan The Hunger Games en The Hobbit. | De doelgroep werd het uitgangspunt voor nieuwe kandidaten. In de eerste lokale ronde bleef een kleine selectie met geschikte trailers over. |
| 26 | Noem 20 films die we kunnen gebruiken zonder problemen met YouTube. Laat mij ze eerst beoordelen. | Er kwam een lijst met 20 titels ter goedkeuring. Voor *Mortal Kombat Legends: Scorpion’s Revenge* was een gecontroleerd herbruikbare trailer gevonden. |
| 27 | Alle 20 zijn goed. Zet ze erin. | *Mortal Kombat Legends: Scorpion’s Revenge* werd toegevoegd als lokale clip. Voor de overige 19 was op dat moment geen hergebruikbare officiële trailer bevestigd voor het afspelen zonder zichtbare titel. |
| 28 | Noem ongeveer 50 andere bekende films. | Er kwam een tweede lijst van 50 suggesties, verdeeld over superhelden, fantasy, actie en animatie. |
| 29 | Voeg die 50 toe voor zover ze kunnen. | De zoekronde leverde geen verifieerbare officiële trailer op die als lokaal fragment mocht worden hergebruikt. Reactievideo’s en licenties voor alleen achtergrondmuziek voldeden niet aan het verzoek. |
| 30 | Kun je 50 bekende films vinden die wél geschikt zijn? | *Last Vegas* kwam naar voren als mogelijke herbruikbare trailer, met een minder goede aansluiting op de doelgroep. De spelcatalogus veranderde in die zoekronde niet. Voor grote studioreleases kwamen officiële licentieroutes in beeld. |
| 31 | Maak de trailers scherper en vertel of ik zelf films kan toevoegen. | Twee lokale trailers gingen naar 1080p en twee naar 720p op basis van de beschikbare bronkwaliteit. Een eigen herbruikbare trailer kan als MP4 met een bijbehorende regel in `games/film-flash/trailers.json` worden toegevoegd. |
| 32 | Kan ik een YouTube-link invullen? | Het veld `source` kan een link bij de uitslag tonen. De toenmalige lokale speler haalde daar zelf geen trailerfragment uit. |
| 33 | Kan een YouTube-link wel rechtstreeks een video afspelen? | De officiële IFrame Player API kan een trailer afspelen op basis van een video-ID en begin- en eindtijd. Zo is voor die afspeelvorm geen lokaal MP4-bestand nodig. |
| 34 | Kan ik inzoomen zodat de YouTube-titel buiten beeld valt? | De oude instellingsoptie voor het verbergen van de titel werkt niet meer. Bijsnijden om delen van de embed te verbergen past niet bij de embedregels. Een lokale trailer met toestemming houdt de titel tijdens het raden beter uit beeld. |
| 35 | Zet de eerste 20 bekende films erin. Een zichtbare videotitel is voorlopig prima. | Negentien YouTube-trailers werden toegevoegd. De twintigste, *Mortal Kombat Legends: Scorpion’s Revenge*, was al lokaal beschikbaar. Samen met de overige lokale trailers stonden er 23 films in. |
| 36 | Kun je de titel toch uit de YouTube-speler krijgen? | Met de huidige embeds is geen officiële instelling gevonden die de titel verbergt. Bij lokale fragmenten kan een officiële YouTube-video eventueel pas bij de uitslag worden getoond. |

### Music Flash

| Stap | Verzoek of vraag | Uitkomst en betekenis voor de site |
| --- | --- | --- |
| 37 | Maak een nieuwe muziekquiz met 0,1, 0,5, 2, 5 en 10 seconden. Zet hem in de top drie en verplaats Track Hunt. | Music Flash kwam naast Word of the Day en PokéDex Quest te staan. De eerste versie gebruikte zes echte lokale opnames en vijf fragmentlengtes vanaf hetzelfde punt. Track Hunt verhuisde naar de overige muziekspellen. |
| 38 | Gebruik populaire echte liedjes met meer dan één miljard views op YouTube. | Vijftien bekende nummers werden toegevoegd met officiële YouTube-video’s, waaronder *Despacito*, *Shape of You* en *Billie Jean*. YouTube kan de titel tonen en heel korte clips kunnen minder precies afspelen. |
| 39 | Speel alleen geluid en verander de reeks in 0,5, 2, 5, 10 en 15 seconden. | De nieuwe lengtes zijn ingesteld. Voor een audio-only versie kwamen tijdelijk de zes lokale opnames terug. De officiële YouTube-speler biedt audio en video samen aan. |
| 40 | Kun je audiofragmenten van rond de honderd populairste video’s vinden en gebruiken? | Er werd geen catalogus gevonden die zo’n selectie beschikbaar stelt voor de openbare quiz in Nederland. Spotify, Apple en Feed Clips hadden beperkingen voor quizgebruik of regio. |
| 41 | Gebruik toch YouTube-video en zet de speler zo klein mogelijk linksonder. | De 15 bekende nummers kwamen terug. De speler staat op brede schermen linksonder en op kleinere schermen onder de quiz. De eerste maat was 250 × 200 pixels. |
| 42 | Maak de speler nog iets kleiner. | De speler werd 225 × 200 pixels. |
| 43 | Voeg nog 50 bekende hits toe. | De catalogus groeide naar 65 nummers. De toevoegingen werden op kijkcijfers en embedbeschikbaarheid gecontroleerd. De afspeelduur bleef 0,5 tot 15 seconden. |
| 44 | Voeg nog 100 bekende nieuwe nummers en ook *Bouncezaag* toe. | Er kwamen 100 extra hits boven één miljard views en *Bouncezaag* bij. De catalogus groeide naar 166 unieke nummers. De officiële clip vermeldt Invaderz naast Opgekonkerd en Gezellige Uptempo. |
| 45 | De balkjes van Track Hunt vallen buiten de border. | De kaartbalkjes kregen een kleinere maat. Het nummer van de huidige hint staat binnen het gekleurde vak en lange hints kunnen afbreken. |
| 46 | Laat alle spelkaarten altijd **Play** tonen. Geef na het openen van een afgeronde daily twee keuzes. | **Start new game** opent een oefenronde. **Show the daily … results** opent de opgeslagen daily. Het scherm verschijnt bij opnieuw openen van een afgeronde daily. |
| 47 | Gebruik bij Music Flash een tijdvenster van 0:00 tot 2:00. | Nieuwe rondes kiezen een startpunt tussen 0:00 en 1:45. Binnen één ronde gebruiken alle clips dat punt en de laatste clip eindigt uiterlijk op 2:00. Opgeslagen pogingen behouden hun oorspronkelijke start. |

### Accounts, vrienden en laatste aanpassingen

| Stap | Verzoek of vraag | Uitkomst en betekenis voor de site |
| --- | --- | --- |
| 48 | Bedenk extra profielopties. Ik wil kunnen inloggen, één superbeheerder, vrienden, vergelijking en later misschien 1v1. | De ideeën waren speeloverzicht, streaks, vriendschapsverzoeken, scores vergelijken, prestaties en asynchrone uitdagingen. Als eerste versie werd inloggen met vriendenverzoeken en vergelijking van de dailies voorgesteld. Superbeheer en live 1v1 bleven besproken ideeën. |
| 49 | Bouw die eerste versie. | Registratie, inloggen, uitloggen, vriendschapsverzoeken en **Today vs. friends** zijn toegevoegd. Gastvoortgang uit dezelfde browser verhuist bij registratie mee. De API-test controleerde onder meer een tweede apparaat en toegang tot privéresultaten. |
| 50 | Verberg de profielresultaten voor gasten, maak het overzicht korter en zet de inlogvelden onder elkaar. | Het profiel toont na inloggen maximaal acht resultaten per pagina. Je kunt vanuit de tabel het volledige resultaat openen. Het inlogformulier kreeg een kaart met de velden en knoppen onder elkaar. |
| 51 | Geef me tien keuzes voor profielfoto’s. Zet **Sign out** onderaan. Verplaats vriendenbeheer naar **Friends**, met profielen en highscores naast elkaar. | De avatarkeuze wordt bij het account bewaard. **Friends** bevat verzoeken, geaccepteerde vrienden en tabellen met scores naast elkaar per spel en spelvariant. Een vriendenprofiel is alleen zichtbaar voor bevestigde vrienden. |
| 52 | Zet de profielfoto links en de accountnaam er rechts naast. Gebruik de tien meegestuurde afbeeldingen. | De kop is aangepast voor eigen profiel en vriendenprofielen. De foto’s waren als chatbeelden zichtbaar, maar nog niet beschikbaar als bestanden in de werkmap. |
| 53 | Hier is de ZIP met de tien afbeeldingen. | Alle tien PNG’s zijn aan `public/avatars/` toegevoegd. De server is gecontroleerd op het aanbieden van alle tien afbeeldingen. |
| 54 | Maak de foto’s en namen op **Friends** groter. Verwijder **Archive** en haal de genummerde Sudoku-hints weg. | De vriendenkaarten zijn vergroot en de Archive-pagina is uit de navigatie gehaald. De eerste Sudoku-wijziging verwijderde de potloodnotities en zette browserautocompletion uit. |
| 55 | De Sudoku-lijst staat er nog. Zie de screenshot. | De screenshot liet zien dat de algemene hintweergave de bordwaarden als lijst tekende. De hintweergave is beperkt tot spellen van het type `clue`, waardoor de dubbele lijst bij 6×6 en 9×9 verdween. Alle 41 tests slaagden. |
| 56 | Houd een logboek bij via `AGENTS.md` en neem onze eerdere chats op. | `LOGBOEK.md` is aangemaakt en vanuit `AGENTS.md` gelinkt. Het project kreeg de afspraak om belangrijke wijzigingen met datum en verificatie bij te houden. |
| 57 | Zet alle chatgeschiedenis van deze opdracht erin en leg uit wat het allemaal deed. | Het logboek is uitgebreid met dit overzicht per verzoek en vervolgbericht. Het legt per stap uit wat de uitkomst was en welke wijzigingen of ideeën later zijn opgevolgd. |
| 58 · 11 december 2026 | Zet onder Word of the Day een ingebouwd toetsenbord dat gebruikte letters kleurt. | De toetsen vullen het bestaande invoerveld met letters, Enter verstuurt de gok en Backspace wist. Grijs betekent ongebruikt, groen juiste plek, geel andere plek en rood geen match. Bij dubbele letters behoudt de toets de beste feedback. De toetsacties en kleurvolgorde zijn apart gecontroleerd en alle 41 tests slagen. |
| 59 · 11 december 2026 | Houd de schermpositie vast na het invoeren van een woord. | Word of the Day herstelt de scrollpositie na een ingestuurde gok. Als het invoerveld al focus had, krijgt het die terug zonder dat de browser ernaartoe scrollt. Alle 41 tests slagen. |
| 60 · 11 december 2026 | Accepteer meer Engelse woorden van vijf letters, inclusief grove woorden en slang. | De gokwoordenlijst groeide van 12.578 naar 12.740 vermeldingen met SCOWL en een kleine slangaanvulling. De daily-antwoordlijst blijft dezelfde. Nieuwe en bestaande gokken, ongeldige invoer en alle 41 tests zijn gecontroleerd. |
| 61 · 11 december 2026 | Laat PokéDex Quest onbeperkt raden en voeg ongeveer honderd vragen toe aan Which Came First. | Nieuwe PokéDex-rondes onthullen de Pokémon pas bij een juiste gok. Na zes of meer pogingen levert een correcte gok minimaal één punt op. Opgeslagen pogingen behouden hun regels. Which Came First heeft 100 nieuwe vragen op basis van 93 gebeurtenissen, verdeeld over tien sets naast de oorspronkelijke set. Practice doorloopt eerst alle elf sets. De API-test bevestigde elf verschillende sets, dezelfde set bij opnieuw proberen en zeven foute PokéDex-gokken zonder onthulling. Alle 43 tests slagen. |
| 62 · 11 december 2026 | Geef eerder gele feedback bij lengte en gewicht en toon pijlen voor hoger en lager. | Nieuwe PokéDex-rondes gebruiken een gele marge van 0,3 m en 0,3 kg. Generatie, regio, lengte en gewicht tonen een pijl in de richting van het antwoord. Een test controleert beide richtingen en de grens van 0,3. Alle 44 tests slagen. |
| 63 · 11 december 2026 | Gebruik de volledige Pokédex, voorkom herhaling, houd het scherm op dezelfde plek en haal Region weg. | Practice kiest uit 1.078 Pokémon en vormen en gebruikt nog ongeziene antwoorden eerst. Nieuwe dailies doorlopen een vaste geschudde volgorde. Na een gok herstelt het scherm de scrollpositie. Region is uit de tabel gehaald, ook bij eerder opgeslagen gokken. Een API-test liet alle 1.078 antwoorden één keer langskomen zonder herhaling. Alle 44 tests slagen. |
| 64 · 16 december 2026 | Voeg ongeveer honderd liedjes toe aan Hit Timeline en voorkom dat steeds dezelfde rondes terugkomen. | Er zijn 100 nummers toegevoegd met titels, artiesten en jaren uit de [Rolling Stone-lijst](https://thegreatestmusic.org/songs/lists/10002) en [Official Charts](https://www.officialcharts.com/chart-news/every-number-1-song-single-2020s/). De 148 beschikbare nummers zijn verwerkt in 30 rondes met vijf verschillende releasejaren. De API-test bevestigde dat Practice alle 30 rondes doorloopt voordat een ronde terugkomt en dat opnieuw proberen dezelfde ronde opent. Alle 44 tests slagen. |
