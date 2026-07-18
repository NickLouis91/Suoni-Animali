const sfondo = document.getElementById("sfondo"); // immagine di sfondo, riduco opacità dopo poco tempo di intro
const introContainer = document.getElementById("intro-container"); // menu iniziale
const startButton = document.getElementById("start-button"); // pulsante INIZIA nel menu iniziale introContainer
const giocoContainer = document.getElementById("gioco-container"); // container per counter delle domande, audio e risposte
const domandaCounter = document.getElementById("domanda-counter"); // span per il counter delle domande in giocoContainer
const domandaCounterMobile = document.getElementById("domanda-counter-mobile"); // span per il counter delle domande in giocoContainer - versione mobile
const domandaContainer = document.getElementById("domanda-container"); // container per audio e risposte in giocoContainer
const audioElement = document.getElementById("audio"); // elemento HTML audio dell'animale in domandaContainer in giocoContainer
const playAudioButton = document.getElementById("play-audio-button"); // pulsante per riprodurre l'audio in domandaContainer in giocoContainer
const opzioniRisposta = document.querySelectorAll(".icona-risposta"); // icone per le risposte (immagini) in opzioni-risposta-container in domandaContainer
const finaleContainer = document.getElementById("finale-container"); // container per la schermata finale
const restartButton = document.getElementById("restart-button"); // pulsante per ricominciare il gioco in finale-buttons-container in finaleContainer
// const menuButton = document.getElementById("menu-button"); // pulsante per tornare al menu iniziale in finale-buttons-container in finaleContainer - inutile, magari aggiungere in seguito
const wrapperRispostaEsatta = document.getElementById("wrapper-risposta-esatta"); // sfondo opaco per immagine a tutto schermo
const immagineEsatta = document.getElementById("immagine-esatta"); // immagine da mostrare grande dopo risposta esatta
const nomeAnimaleEsatto = document.getElementById("nome-animale-esatto"); // nome animale da mostrare grande dopo risposta esatta
const prossimaDomandaButton = document.getElementById("prossima-domanda-button"); // pulsante nella schermata con immagine grande per prossima domanda



// VARIABILI GLOBALI

// costruisco array degli animali con nome, audio, icona e immagine (troppa sbatta metterli a mano)
const animaliArray = ["ape", "asino", "balena", "cane", "cavallo", "corvo", "delfino", "elefante", "gallo", "gatto", "grillo", "lupo", "maiale", "mucca", "oca", "pecora", "rana", "scimmia", "tigre", "uccellini"];
class Animale {
    constructor(nome, audio, icona, immagine) {
        this.nome = nome;
        this.audio = audio;
        this.icona = icona;
        this.immagine = immagine;
    }
}
const animali = [];
for (let animale of animaliArray) {
    let nuovoAnimale = new Animale(animale, `Animali/Audio/${animale}.mp3`, `Animali/Icone/${animale}_i.jpg`, `Animali/Immagini/${animale}.jpg`);
    animali.push(nuovoAnimale);
}

const rispostaEsattaAudio = new Audio("Generici/esatto.wav");
const rispostaErrataAudio = new Audio("Generici/errore.wav");
let risposte = preparaRisposte(); // array di 8 animali random per le 8 risposte esatte alle 8 domande
let domandaCorrente = 1;
// FINE VARIABILI GLOBALI



// FUNZIONI ATTIVATE SUBITO

// scegli 8 animali random senza ripetizioni, saranno le 8 risposte esatte per tutta la partita, salvate in variabile globale "risposte"
function preparaRisposte() {
    // const risposteSet = new Set();
    // while (risposteSet.size < 8) {
    //     const randomIndex = Math.floor(Math.random() * animali.length);
    //     risposteSet.add(animali[randomIndex]);
    // }
    // const risposteArray = Array.from(risposteSet);
    // return risposteArray;
    const randomSet = new Set(); // invece di fare un set di objects direttamente come in mostraDomanda, faccio un set semplice di numeri corrispondenti ad 8 index random e poi pusho uno ad uno (meglio? boh)
    while (randomSet.size < 8) {
        const randomIndex = Math.floor(Math.random() * animali.length);
        randomSet.add(randomIndex);
    }
    const risposteArray = [];
    for (let i of randomSet) {
        risposteArray.push(animali[i]);
    }    
    return risposteArray;
}

// Riduci l'opacità dello sfondo dopo 1 secondo all'avvio
document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        sfondo.style.animation = "menoOpacity 1s ease-in-out forwards";
        introContainer.classList.remove("hidden");
        introContainer.style.animation = "menuIn 1s ease-in-out forwards";
    }, 1000);
});

// FINE FUNZIONI ATTIVATE SUBITO



// nascondi Menu con animazione - funzione a parte per poter usare l'await per aspettare l'animazione prima di proseguire
function menuOutAnimation(menu) {
    return new Promise((resolve) => {
        menu.style.animation = "menuOut 0.7s ease-in-out forwards";
        menu.addEventListener("animationend", resolve, { once: true });
    });
}

// mostra Menu con animazione - funzione a parte per poter usare l'await per aspettare l'animazione prima di proseguire
function menuInAnimation(menu) {
    return new Promise((resolve) => {
        menu.style.animation = "none";
        void menu.offsetHeight;
        menu.style.animation = "menuIn 0.7s ease-in forwards";
        menu.addEventListener("animationend", resolve, { once: true });
    });
}



// pulsante INIZIA! nel menu iniziale
startButton.addEventListener("click", iniziaGioco);

async function iniziaGioco() {
    // nascondi introContainer e mostra giocoContainer e domandaContainer con animazioni
    await menuOutAnimation(introContainer);
    introContainer.classList.add("hidden");
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        giocoContainer.classList.remove("hidden");
    }
    domandaCounter.textContent = domandaCorrente; // span per "Domanda n." - lo metto in più punti per immediatezza di aggiornamento nei vari casi
    domandaCounterMobile.textContent = domandaCorrente; // span per numero della domanda in versione mobile
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        await menuInAnimation(giocoContainer); // ATTENZIONE - aggiunta verifica del width perchè dà problemi su mobile per sovrascrizione dello stile display in css
    }
    domandaContainer.classList.remove("hidden");
    menuInAnimation(domandaContainer);
    // mostra la prima domanda
    mostraDomanda();
}


function mostraDomanda() {
    // risposte[domandaCorrente-1] è la risposta esatta
    // la schermata ha già avuto l'animazione di entrata - qui carico audio e icone e faccio partire l'audio
    domandaCounter.textContent = domandaCorrente; // span per "Domanda n." - lo metto in più punti per immediatezza di aggiornamento nei vari casi
    domandaCounterMobile.textContent = domandaCorrente; // span per numero della domanda in versione mobile
    audioElement.src = risposte[domandaCorrente-1].audio;
    

    /* INIZIO SEZIONE PROBABILMENTE BUGGATA
    
        // creo le 7 risposte errate - uso un set per evitare ripetizioni
        // creo un index a caso da 1 a 8 per la risposta esatta, aggiungo risposte a caso nel set finchè non raggiungo quell'index
        // inserisco l'index della risposta esatta alla stessa posizione del numero che è (tanto è random), in tal caso salto il resto del ciclo per evitare di andare oltre length 8

    
    // const opzioniSet = new Set();
    // const randomIndexEsatto = Math.floor(Math.random() * risposte.length); // numero random da 0 a 7 compresi
    // while (opzioniSet.size < risposte.length) {
    //     if (opzioniSet.size === randomIndexEsatto) {
    //         opzioniSet.add(risposte[domandaCorrente - 1]);
    //         continue;
    //     }
    //     const randomIndex = Math.floor(Math.random() * animali.length);
    //     // escludo il caso in cui randomIndex sia uguale a randomIndexEsatto perchè darebbe problemi, dovendo randomIndexEsatto entrare in una posizione specifica
    //     if (randomIndex === randomIndexEsatto) {
    //         continue;
    //     }
    //     opzioniSet.add(animali[randomIndex]);
    // }
    // // converto il set in Array per manovrare meglio, e associo l'icona del relativo animale ad ognuna delle 8 possibili risposte con animazione a comparsa
    // const opzioniArray = Array.from(opzioniSet);
    // opzioniRisposta.forEach((opzione, i) => {
    //     opzione.src = opzioniArray[i].icona;
    //     opzione.style.animation = "appaiono-icone 0.2s linear forwards";
    // });

        FINE SEZIONE PROBABILMENTE BUGGATA */

        
        // INIZIO SEZIONE PROBABILMENTE CORRETTA
    // creo un set (per evitare ripetizioni) con 8 numeri a caso per creare un array di indici random per pescare le 8 possibili risposte ad ogni domanda
    const indiciRandomSet = new Set();
    while (indiciRandomSet.size < risposte.length) {
        const randomIndex = Math.floor(Math.random() * animali.length);
        // mi assicuro che non finisca dentro per coincidenza l'index della risposta esatta fra le opzioni random
        if (animali[randomIndex] === risposte[domandaCorrente - 1]) {
            continue;
        }
        indiciRandomSet.add(randomIndex);
    }
    // passo su array per migliore gestione del set
    const indiciRandomArray = Array.from(indiciRandomSet);
    const randomIndexEsatto = Math.floor(Math.random() * indiciRandomArray.length); // questo è un index a caso nell'array di numeri random, a cui abbino nel ciclo successivo la risposta esatta
    opzioniRisposta.forEach((opzione, i) => {
        if (i === randomIndexEsatto) {
            opzione.src = risposte[domandaCorrente-1].icona;
        } else {
            opzione.src = animali[indiciRandomArray[i]].icona;
        }
    });
    opzioniRisposta.forEach(opzione => opzione.style.animation = "appaiono-icone 0.2s linear forwards");
        // FINE SEZIONE PROBABILMENTE CORRETTA


    // faccio partire in automatico la prima volta l'audio del verso dell'animale
    if (domandaCorrente === 1) {
        setTimeout(() => audioElement.play(), 400);
    } else {
        setTimeout(() => audioElement.play(), 200);
    }
    // aggiungo eventlisteners per i nuovi elementi (ho rimosso gli eventlisteners per gli elementi precedenti dopo la precedente risposta esatta)
    playAudioButton.addEventListener("click", playAudio);
    opzioniRisposta.forEach(opzione => {
        opzione.addEventListener("click", convalidaRisposta);
    });
}

// riproduce manualmente il verso dell'animale con il button apposito, eventlistener aggiunto in mostraDomanda e rimosso in convalidaRisposta su risposta esatta di volta in volta
function playAudio() {
    audioElement.currentTime = 0;
    audioElement.play();
}

// funzione richiamata al click su un'icona per rispondere
function convalidaRisposta(event) {
    // reinizializzo classi esatta-sbagliata sulle icone
    event.target.classList.remove("sbagliata");
    event.target.classList.remove("esatta");
    event.target.style.animation = "";
    // forzo ricalcolo dell'elemento con una roba a caso per poter ritriggerare l'animazione se si riclicca la stessa icona già sbagliata (c'è modo migliore?)
    void event.target.offsetWidth;
    // se il src dell'icona cliccata include il nome dell'animale corrispondente alla risposta esatta
    if (event.target.src.includes(risposte[domandaCorrente-1].nome)) {
    // risposta esatta
        // variabile da passare per mostrare l'immagine a schermo intero (subito prima dell'else)
        const animaleEsatto = risposte[domandaCorrente-1];
        event.target.classList.add("esatta");
        event.target.style.outline = "3px solid green";
        rispostaEsattaAudio.currentTime = 0;
        rispostaEsattaAudio.play();
        // elimino gli eventlistener alle icone degli animali sulla risposta esatta per bloccare il gioco in attesa della prossima schermata
        opzioniRisposta.forEach(opzione => {
            opzione.removeEventListener("click", convalidaRisposta);
        });
        playAudioButton.removeEventListener("click", playAudio);
        // lascio un paio di secondi per l'animazione e per realizzare di aver indovinato, poi resetto tutto e mostro l'immagine esatta a schermo intero
        setTimeout(() => resetDomanda(animaleEsatto), 2000);
    // risposta sbagliata
    } else {
        event.target.classList.add("sbagliata");
        event.target.style.opacity = 0.5;
        event.target.style.outline = "3px solid red";
        rispostaErrataAudio.currentTime = 0;
        rispostaErrataAudio.play();
    }
}

// richiamata dopo una risposta esatta, resetto classi e stili su tutte le 8 risposte prima di cambiare domanda
function resetDomanda(animaleEsatto) {
    opzioniRisposta.forEach(opzione => {
        opzione.classList.remove("sbagliata");
        opzione.classList.remove("esatta");
        opzione.style.outline = "none";
        opzione.style.opacity = 1;
        void opzione.offsetWidth; // forzo ricalcolo dell'elemento con una roba a caso per poter ritriggerare animazioni, altrimenti vanno una volta sola (?)
    });
    domandaCorrente++;
    mostraImmagine(animaleEsatto);
}

// richiamata da resetDomanda dopo una risposta esatta, mostro l'immagine dell'animale in grande di nuovo col suo suono e il nome
function mostraImmagine(animale) {
    immagineEsatta.src = animale.immagine;
    nomeAnimaleEsatto.textContent = animale.nome.toUpperCase();
    audioElement.pause();
    wrapperRispostaEsatta.classList.remove("hidden");
    wrapperRispostaEsatta.style.animation = "appare-immagine 0.3s linear forwards";
    // audio ritardato di 0.3 secondi per poter iniziare alla fine dell'animazione di comparsa dell'immagine
    setTimeout(() => {
        audioElement.currentTime = 0;
        audioElement.play();
    }, 300);
}

// pulsante con freccia a destra nella schermata con l'immagine dell'animale in grande per andare avanti
prossimaDomandaButton.addEventListener("click", prossimaDomanda);

async function prossimaDomanda() {
    await nascondiImmagine();
    wrapperRispostaEsatta.classList.add("hidden");
    await nascondiIcone();
    if (domandaCorrente > risposte.length) {
        mostraSchermataFinale();
    } else {
    mostraDomanda();
    }
}

// toglie l'immagine in grande
function nascondiImmagine() {
    return new Promise((resolve) => {
        wrapperRispostaEsatta.style.animation = "scompare-immagine 0.4s linear forwards";
        wrapperRispostaEsatta.addEventListener("animationend", resolve, { once: true });
    });
}

// toglie le 8 icone della domanda appena passata
function nascondiIcone() {
    return new Promise((resolve) => {
        opzioniRisposta.forEach(opzione => opzione.style.animation = "scompaiono-icone 0.2s linear forwards");
        setTimeout(resolve, 250);
    });
}


async function mostraSchermataFinale() {
    // immagine a schermo intero e icone sono già state nascoste
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        menuOutAnimation(giocoContainer); // non metto l'await per far coincidere le due animazioni menuOut su giocoContainer e domandaContainer
    }
    await menuOutAnimation(domandaContainer);
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        giocoContainer.classList.add("hidden");
    }
    domandaContainer.classList.add("hidden");
    finaleContainer.classList.remove("hidden");
    await menuInAnimation(finaleContainer);
}

// pulsante finale per ricominciare
restartButton.addEventListener("click", async () => {
    // preparo nuove 8 risposte e reinizializzo
    risposte.length = 0;
    risposte = preparaRisposte();
    domandaCorrente = 1;
    await menuOutAnimation(finaleContainer);
    finaleContainer.classList.add("hidden");
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        giocoContainer.classList.remove("hidden");
    }
    domandaCounter.textContent = domandaCorrente; // span per "Domanda n." - lo metto in più punti per immediatezza di aggiornamento nei vari casi
    domandaCounterMobile.textContent = domandaCorrente; // span per numero della domanda in versione mobile
    if (window.innerWidth > 720 && window.innerHeight > 720) {
        await menuInAnimation(giocoContainer); // ATTENZIONE - aggiunta verifica del width perchè dà problemi su mobile per sovrascrizione dello stile display in css
    }
    domandaContainer.classList.remove("hidden");
    menuInAnimation(domandaContainer);
    mostraDomanda();
});

