# 🎅 SantaDetector - Radar Mikołaja

> Pacz, synuś - tatuś się z Mikołajem na klatce minął 
>
> — *Twój tata, obładowany torbami wracający z piwnicy, gdzie wyszedł po... no właśnie*

Dla dzieci sprawa jest prosta - Mikołaj daje prezenty, wszystko dzieje się siłą magii, a jak one się znajdują pod choinką, to w sumie nie wiadomo. Może Święty przeciska się przez pompę ciepła, bo kominków już się nie używa.

Dla rodzica jest to trochę bardziej skomplikowane. Czym zająć maluchy, aby przypadkiem nie natknęły się na tatę wracającego z piwnicy, czy na mamę znoszącą paczki ze strychu. 

Ta aplikacja ma to ułatwić.

**Zadanie** - zająć czymś dzieci (preferencyjnie razem z jednym z rodziców, wujkiem, czy kimkolwiek), by przez kilka minut pouganiały się za Świętym Mikołajem (najlepiej na zewnątrz), a w tym czasie drugi rodzic (wujek, ciocia, etc...) podrzuca paczki pod drzewko.

**Zasada działania** - aplikację uruchamiamy na oczach dzieci i tłumaczymy, że to super ważny mega radar, który pomoże im zobaczyć przelatującego Mikołaja. Aplikacja do momentu **aktywacji** (o tym niżej). Prezentuje wyłącznie ruszający się radar i nic więcej, późnmiej natomiast...

**Ale po kolei:**

---

## 1. Co jest potrzebne przed uruchomieniem

1. **Komputer** (Windows, Mac lub Linux) z zainstalowanym **Node.js** – darmowy program do pobrania ze strony [nodejs.org](https://nodejs.org) (wybierz wersję „LTS”). Instalacja to zwykłe klikanie „Dalej”.
2. **Telefon** z przeglądarką: Safari (iPhone) albo Chrome (Android).
3. **Wi-Fi**, do którego podłączone są i komputer, i telefon.

### Katalog projektu

```
santa-radar/
├── server.js        ← serwer (uruchamiasz go)
├── package.json
├── README.md        ← ten plik
└── public/          ← to, co widać w przeglądarce
    ├── index.html
    ├── style.css
    ├── app.js
    └── santa.png
```

---

## 2. Jak uruchomić serwer

1. Otwórz **terminal** (Windows: „Wiersz polecenia” lub „PowerShell”; Mac: „Terminal”).
2. Wejdź do katalogu projektu, np.:
   ```
   cd ścieżka/do/santa-radar
   ```
3. Uruchom serwer:
   ```
   npm start
   ```
4. W terminalu pojawi się coś takiego:
   ```
   Radar Mikołaja (HTTPS), czas dolotu: 8 min
     https://localhost:3000
     https://192.168.1.25:3000
   ```
   Drugi adres (z cyframi) to ten, który wpiszesz **w telefonie**. Twój będzie inny.

Serwer działa, dopóki nie zamkniesz okna terminala (lub nie naciśniesz `Ctrl + C`).

### Ustawienie czasu dolotu

Domyślnie Mikołaj leci **8 minut**. Inny czas (w minutach) podajesz przy uruchomieniu:

```
npm start -- --minutes=12
```

Można podać ułamek, np. `--minutes=0,5` (pół minuty), co przydaje się do prób.

### Otwarcie na telefonie

1. Wpisz w przeglądarce telefonu adres z terminala, np. `https://192.168.1.25:3000`.
2. Pojawi się **ostrzeżenie o certyfikacie**. To normalne, bo certyfikat zrobił nasz własny program, a nie urząd. Zaakceptuj je:
   - **iPhone:** „Pokaż szczegóły” → „Odwiedź tę stronę”.
   - **Android:** „Zaawansowane” → „Przejdź do…”.
3. Po pierwszym dotknięciu ekranu **zgódź się na dostęp do czujników ruchu i orientacji** (iPhone o to zapyta, Android zwykle nie).

> **Nie działa?** Jeśli telefon nie może otworzyć strony, a komputer z Windowsem wyświetlił okno firewalla, pozwól programowi Node.js łączyć się w sieci prywatnej.

---

## 3. Jak działa aplikacja

### Co widać na ekranie

- **Radar** (górna połowa): okrągły ekran z pierścieniami i obracającą się wskazówką.
- **Czerwona kropka** na brzegu radaru: pokazuje **północ**. Obracasz telefon, kropka się przesuwa. Dzięki niej od razu widać, czy kompas działa.
- **Mikołaj**: pojawia się później i leci w stronę środka radaru.
- **Lampki** (dolna połowa): osiem lampek w dwóch rzędach z podpisami na łuku.

| Lampka | Co oznacza |
|---|---|
| **Radar** | Nasz "radar" jest włączony. Początkowo świeci słabo, po **aktywacji** zapali się mocniej, oznacza to, że odliczanie się rozpoczęło i masz jakąś minutę, by poudawać jeszcze przed pociechami, że jeszcze "nic się nie dzieje". Potem zaś zaczynają się za palać... |
| **Aktywność** | Aktywność Świętego Mikołaja. Lampka się w pełni zapaliła? Znaczy, że już otworzył oczy, założył kubrak i jest gotów do odlotu! |
| **Pierniki** |  Mikołaj przed odlotem musi wypełnić swoją śniadaniówkę piernikami. W końcu musi coś jeść w podróży! Gdy już poczuje, że ma dość jedzenia na cały przelot, czas zwiększyć...  |
| **Moc Reniferów** | Renifery biorą rozbieg, to ostatni etap przed wylotem |
| **Proxy 1–4** | Czujniki zbliżeniowe, zapalają się po kolei, by pokazać jak dużo czasu pozostało do Mikołaja ;) |

### Kompas
Aplikacja korzysta z wbudowanego w urządzenie kompasu. Większa jest zabawa, jak można pobiegać w różnych kierunkach, próbując dojrzeć Mikołaja. Przecież on nie leci prosto do nas, ma jeszcze tyle domów do odwiedzenia! Mikołaj nadlatuje z jakiegoś kierunku świata, więc **żeby go zobaczyć w dobrym miejscu, trzeba obracać się z telefonem** jak z prawdziwym detektorem. Na Androidzie najlepiej trzymać telefon mniej więcej **poziomo**.

### Przebieg zabawy

1. **Uruchomienie:** włącz aplikację na telefonie i wyjaśnij dzieciom co to jest. Powiedz, że jak coś zacznie się dziać, to telefon zacznie **brzęczeć**, a narazie niech grzecznie jedzą barszcz i śpiewają kolędy.
2. **Aktywacja:** Dyskretnie podejdź do telefonu i przytrzymaj palcem ekran przez 10 sekund. Poczujesz wibracje, a lampka **radar** zaświeci mocniej. Czas zacząć odliczanie, ale chwilowo możesz udawać, że nic się nie dzieje (około 60 sekund).
3. **Aktywność:** Pierwszy alarm! Mikołaj się obudził! Teraz będzie napychał sobie śniadaniówkę piernikami (+ 10 sekund).
4. **Pierniki:** Drugi alarm! Pierniki gotowe, czas odpalać renifery (+ około 10 sekund).
5. **Moc refinerów:** Trzeci, ostatni alarm! Renifery wzbiły się w powietrze! Na radarze, poza czerwoną kropką oznaczającą północ widać kolejną, zieloną - To MIKOŁAJ! (+ 10 około sekund).
6. **Wypatrywanie:** Mikołaj ruszył i doleci w wyznaczonym czasie (domyślnie 8 minut). Czas założyć buciki i obrać punkt obserwacyjny (najlepiej taki, z którego mimo wszystko nie widać co się dzieje w domu ;) )
   - Mikołaj zbliża się do środka **chaotycznie**, raz z jednej, raz z drugiej strony, więc trzeba szukać w różnych stronach świata. Spokojnie, dotrze dokładnie na czas.
   - Na początku jest **mały** i prawie poza zasięgiem radaru (blisko brzegu).
   - Lampki **Proxy 1, 2, 3, 4** napełniają się po kolei. Ostatnia jest pełna na 30 sekund przed przylotem.
   - Telefon **piszczy**, coraz szybciej i wyżej.
   - Na **30 sekund** przed przylotem Mikołaj zaczyna podlatywać coraz bliżej środka i rosnąć! po 30 sekundach zatrzyma się na środku (dzieciom mówimy, że nad domem), by zawisnąć na chwilę i polecieć dalej, rozdawać prezenty!
7. **Koniec:** Biegniemy do domu sprawdzić, co mamy pod choinką. Radar można wyłączyć.

---

## 4. Wskazówki na czas zabawy

- Ta aplikacja to nie prawdziwy radar, tylko dosłownie licznik czasu z dodatkowymi krokami, ale dzieciom da frajdę, a domownikom czas na podłożenie prezentów.
- Jeśli ktoś przypadkiem **aktywuje** radar przedwcześnie - odśwież stronę, będzie tak, jakby się nic nie stało.
- Jeśli ktoś przypadkiem odświeży stronę, gdy Mikołaj już "leci", całą zabawa zacznie się od początku. Aplikacja nie zapisuje stanu, czasu, ani położenia.
- Przed uruchomieniem w wigilię, warto zrobić próbę generalną gdy dzieci już śpią ;) Tak, by upewnić się, że wszystko działa i będziemy mieli dostatecznie dużo czasu.
- **Podkręć głośność** i **wyłącz tryb cichy** (na iPhonie przełącznik z boku wycisza dźwięk z przeglądarki). Dźwięk włącza się po pierwszym dotknięciu ekranu.
- **Nie blokuj telefonu** ani nie przełączaj się do innej aplikacji. Ekran powinien zostać włączony sam, ale po zminimalizowaniu przeglądarki piski i animacja zatrzymają się.
- **Wibracja nie działa na iPhonie**, bo Safari jej nie obsługuje. Dźwięk i obraz działają normalnie.
- Strzałki **← →** na klawiaturze obracają „urządzenie” na komputerze. Przydatne do prób bez telefonu.


---

## 5. Gdy coś nie działa

| Objaw | Co zrobić |
|---|---|
| Telefon nie otwiera strony | Sprawdź, czy telefon i komputer są w tym samym Wi-Fi, czy adres zgadza się z terminalem i czy serwer nadal działa |
| Ostrzeżenie o certyfikacie | Zaakceptuj je (patrz punkt 2) |
| Czerwona kropka się nie rusza | Dotknij ekranu i zgódź się na dostęp do czujników. Na iPhonie: Ustawienia → Safari → „Ruch i orientacja” |
| Brak dźwięku | Dotknij ekranu, podgłośnij, wyłącz tryb cichy |
| „npm” nie jest rozpoznawane | Zainstaluj Node.js ze strony nodejs.org i otwórz terminal na nowo |

---
