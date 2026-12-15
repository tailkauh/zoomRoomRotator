// ==UserScript==
// @name         ZoomRoomRotator
// @namespace    http://tampermonkey.net/
// @version      2026-03-25
// @description  Rotate breakoutrooms in Zoom webclient
// @author       tailkauh
// @match        https://app.zoom.us/*ref_from=launch&fromPWA=1*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=mozilla.org
// @grant        none
// ==/UserScript==
'use strict';
console.log("hello", document.URL);

// Viite pääikkunaan ja välitetään asioita pääikkunan konsolin kautta käytettäväksi
const Wi = document.defaultView;
Wi.firstRoom;
Wi.lastRoom;
Wi.roomInterval = 10;
Wi.pause = false;
Wi.intervalId;
Wi.excludeRooms = [];

Wi.start = start;
Wi.joinRoom = joinRoom;


// pausen käyttäminen painamalla Alt+k
addEventListener("keyup", (keyEv)=> {
    if (keyEv.altKey && keyEv.key === "k") {
        Wi.pause = !Wi.pause;
    }
})


// seuraavaan huoneeseen siirtyminen välittömästi
document.getElementById("webclient").contentWindow.addEventListener("keyup", (keyEv)=> {
    if (keyEv.altKey && keyEv.key === "ArrowRight") {
        W.counter = W.roomInterval;
    }
})



/**
 * Aloittaa huoneissa kiertämisen
 * @param {Number} firstRoom huone, josta aloitetaan
 * @param {Number} lastRoom last kierroksen viimeinen huone
 * @param {Array} exclude poisjätettävien huoneiden numerot
 */
function start(firstRoom, lastRoom, exclude = []) {
    // Alustetaan kiertämiseen liittyvät tiedot
    let counter = 0;
    let roomSequence = generateSequence(firstRoom, lastRoom, exclude);
    let currentRoom = roomSequence.shift();
    Wi.firstRoom = firstRoom;
    Wi.lastRoom = lastRoom;
    Wi.pause = false;
    Wi.excludeRooms = exclude;

    // sekunnin välein suoritettava funktio, joka tutkii onko aika vaihtaa huonetta
    const countdown = () => {
        if (Wi.pause) {
            Wi.console.log("timer: paused at " + (Wi.roomInterval-counter) + " s");
            return;
        }

        counter++;
        console.log("timer: " + (Wi.roomInterval - counter) + "s");
        if (counter >= Wi.roomInterval) {

            if (roomSequence.length === 0) {
                roomSequence = generateSequence(firstRoom, lastRoom, Wi.excludeRooms);
            }
            currentRoom = roomSequence.shift();
            joinRoom(currentRoom);
            counter = 0;
        }
    }

    // ajastetun kiertämisen aloitus
    clearInterval(Wi.intervalId);
    Wi.intervalId = setInterval(countdown, 1000);
    joinRoom(firstRoom);
}


/**
 * Liittyy Breakout-huoneeseen
 * @param {Number} roomNumber huoneen numero
 */
function joinRoom(roomNumber) {
    const timeout = 10;
    const wcDoc = Wi.document;
    const clickSequence = [
        ".more-button button",
        "button[aria-label=\"Breakout Rooms\"]",
        "div[aria-label^=\"Room "+ roomNumber + ":\"] button",
        "div.confirm-tip button"
    ]

    const clicker = () => {
        if (clickSequence.length == 0) return;
        const nextBtn = clickSequence.shift();
        try {
            
            wcDoc.querySelector(nextBtn).click();
        } catch (error) {
            console.error(error);
            console.log(nextBtn);
        }
        setTimeout(clicker, timeout);
    }

    clicker();
}


/**
 * Kokonaislukujen jono
 * @param {Number} a alku
 * @param {Number} b loppu
 * @param {Array} exclude poisjätettävät luvut
 * @returns lukujono taulukkona
 */
function generateSequence(a, b, exclude) {
    const sequence = [];
    for (let i = a; i <= b; i++) {
        if (exclude && exclude.includes(i)) continue;

        sequence.push(i);
    }
    return sequence;
}
