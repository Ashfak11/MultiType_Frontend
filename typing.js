// For random words(split is used to assign it as an array maybe and split it in ' ' this format)
const words = 'The quick brown fox jumps over the lazy dog Coding every day makes you better at problem solving Java and JavaScript are two very different languages Typing faster comes with practice and patience Monkeys love bananas while humans love coffee The server sends data and the client receives it Mountains are tall but rivers keep flowing endlessly A strong mind learns quickly and remembers clearly Spring Boot makes building Java backends much easier Clouds drift slowly across the bright blue sky'.split(' ');

// amount of words(total of words maybe)
const wordsCount = words.length;

// defining the timer func (how long it would be nd all)
const gameTime = 30 * 1000; //add this feature in future that would include things like selecting the timer like for how much time it would run etc the player would be able to select the timer
window.timer = null; //initial timer value (also storing it inside windwo obj referring timer here)
window.gameStart = null;
window.started = false; // NEW: track whether the game has actually started (timer started) — prevents timer firing on reset/click

//creating a function for queryselector(that is super imp basically it creates a class for every word that is out there )
function addClass(el,name) {
    el.className += ' '+name
}
function removeClass(el,name){
    el.className = el.className.replace(name,'');
}
// function which will return random word from words
function randomWord(){
    const randomIndex = Math.ceil(Math.random() * wordsCount);
    return words[randomIndex - 1]; //-1 cause therandom index can be the length of the number of the words
}

// putting each word in a separate divs and then will put it all inside the words div
function formatWord(word) {
  return `<div class="word"><span class="letter">${word.split('').join('</span><span class="letter">')}</span></div>`;
} //a param sort of? $ also use (backticks ``) and not single quotes


// helper to position cursor on a given element (letter or word)
// NEW: centralised so we use baseline (rect.bottom) and account for cursor height
function positionCursorOn(el) {
    if (!el) return;
    const cursor = document.getElementById('cursor');
    const rect = el.getBoundingClientRect();
    const gameRect = document.getElementById('game').getBoundingClientRect();

    // detect if the element is a letter node (has class 'letter')
    const isLetterEl = el.className && el.className.includes('letter');

    // x: align to the left of letter or right edge when no letter (word end)
    const x = rect[isLetterEl ? 'left' : 'right'] - gameRect.left;

    // y: use baseline (rect.bottom) minus cursor height so the top of the cursor sits on the baseline
    // small offset +2 to visually align with text (adjustable)
    const y = rect.bottom - gameRect.top - (cursor.offsetHeight || 0) + 2;

    cursor.style.transform = `translate(${x}px, ${y}px)`;
}

// startTimer helper — NEW: ensures timer only starts when called explicitly
function startTimer() {
    if (window.started) return; // already started
    window.started = true;
    window.gameStart = Date.now();

    // show the full time immediately (so UI shows 30,29,...)
    document.getElementById('info').innerHTML = Math.ceil(gameTime / 1000) + '';

    window.timer = setInterval(() => {
        const currentTime = Date.now();
        const msPassed = currentTime - window.gameStart;
        const sPassed = Math.floor(msPassed / 1000);
        const sLeft = Math.max(0, Math.ceil((gameTime / 1000) - sPassed));
        document.getElementById('info').innerHTML = sLeft + '';
        if (sLeft <= 0) {
            gameOver();
        }
    }, 1000);
}

// booting up random words
function newGame() {
    // .innerHTML = ''resets it to empty div so there is nothing at start
    document.getElementById('words').innerHTML = '';
    for (let i = 0; i < 200; i++) {
    // appending html (<div id ="words"></div> it will be shown inside this)
    document.getElementById('words').innerHTML += formatWord(randomWord()) ;
  }
    //comparing key with the next letter
    addClass(document.querySelector('.word'), 'current');
    addClass(document.querySelector('.letter'), 'current');//selects the first word
    // wpm counter
    document.getElementById('info').innerHTML = (gameTime / 1000) + '';

    // FIX: fully reset timer/start state on restart
    if (window.timer) {
        clearInterval(window.timer);
    }
    window.timer = null;
    window.gameStart = null;
    window.started = false; // NEW: require fresh typing to start timer

    // FIX: reset scroll (so words don't stay shifted after restart)
    document.getElementById('words').style.marginTop = "0px";

    // FIX: reset "over" state so you can type again
    removeClass(document.getElementById('game'), 'over');

    // FIX: cursor should be visible (like Monkeytype). Position it properly at the first letter.
    const cursor = document.getElementById('cursor');
    cursor.style.display = "block";

    // position cursor on the very first letter (so it's at correct place from start)
    const firstLetter = document.querySelector('.letter.current');
    positionCursorOn(firstLetter);
}
// WPM function
function getWpm() {
    const words = [...document.querySelectorAll('.word')];//accessing the array of all the words
    const lastTypedWord = document.querySelector('.word.current')
    // to check basically start and an end (barrier)
    const lastTypedWordIndex = words.indexOf(lastTypedWord);
    const typedWords = words.slice(0, lastTypedWordIndex);
    // to check what is correct and incorrect inside the barrier
    const correctWords = typedWords.filter(word => {
        const letters = [...word.children];
        const incorrectLetters = letters.filter(letter => letter.className.includes('incorrect'));
        const correctLetters  = letters.filter(letter => letter.className.includes('correct'));
        return incorrectLetters.length === 0 && correctLetters.length === letters.length;
    });
    // actualy WPM logic
    return correctWords.length / gameTime * 60000;
}

//Timer gameover func
function gameOver(){
    if (window.timer) {
        clearInterval(window.timer);
    }
    window.timer = null;
    window.started = false; // NEW: allow restart after game over

    addClass(document.getElementById('game'), 'over');
    // WPM display (its location basically where it would show the wpm result)
    document.getElementById('info').innerHTML = `WPM: ${getWpm()}`;
}

// Event listeners
// FIX: changed from keyup → keydown for faster input (so Shift+letter works instantly)
document.getElementById('game').addEventListener('keydown',ev => {
    const key = ev.key;
    //gets current word
    const currentWord = document.querySelector('.word.current');
    //gets the current letter
    const currentLetter = document.querySelector('.letter.current');
    const expected = currentLetter?.innerHTML; //idk why ? was needed
    // logic to check if what entered is a letter
    const isLetter = key.length === 1 && key !== ' ';
    const isSpace = key === ' ';
    //Backspace
    const isBackspace = key === 'Backspace';
    const isFirstLetter = currentLetter === currentWord.firstChild;

    //gameover logic not allowed to type further
    if(document.querySelector('#game.over')) {
       return; //returns nothing script would stop here 
    }

    // START TIMER: only when the user actually types a printable character and game not started
    // FIX: use window.started flag so restart/newGame does NOT auto-start timer
    if (!window.started && isLetter) {
        startTimer();
    }

    // comparison if correct it would be white or else red
    if(isLetter) {
        if(currentLetter) {
            addClass(currentLetter, key === expected ? 'correct' : 'incorrect');
            // going to the next word
            removeClass(currentLetter, 'current');
            if (currentLetter.nextSibling) {
                addClass(currentLetter.nextSibling, 'current');
            }            
        }
        // for extra things if a letter is incorrect
        else{
            const incorrectLetter = document.createElement('span');
            incorrectLetter.innerHTML = key;
            incorrectLetter.className = 'letter incorrect extra';
            currentWord.appendChild(incorrectLetter);
        }
    }
    
    // Spacebar logic
    if(isSpace) {
        if(expected !== ' ') {
            const lettersToInvalidate = [...document.querySelectorAll('.word.current .letter:not(.correct)')]
            lettersToInvalidate.forEach(letter =>{
                addClass(letter,'incorrect');
            })
        }
        removeClass(currentWord, 'current');
        addClass(currentWord.nextSibling, 'current');
        if(currentLetter) {
            removeClass(currentLetter, 'current');
        }
        addClass(currentWord.nextSibling.firstChild, 'current');
    }

    //Backspace logic
    if (isBackspace) {
        if (currentLetter && isFirstLetter) {
            removeClass(currentWord,'current');
            addClass(currentWord.previousSibling,'current');
            removeClass(currentLetter,'current');
            addClass(currentWord.previousSibling.lastChild,'current');
            //for the colors as well
            removeClass(currentWord.previousSibling.lastChild,'incorrect');
            removeClass(currentWord.previousSibling.lastChild,'correct');
        }
        if (currentLetter && !isFirstLetter) {
            // move back one letter, invalidate letter
            removeClass(currentLetter, 'current');
            addClass(currentLetter.previousSibling, 'current');
            removeClass(currentLetter.previousSibling, 'incorrect');
            removeClass(currentLetter.previousSibling, 'correct');
        }
        if (!currentLetter) {
            addClass(currentWord.lastChild, 'current');
            removeClass(currentWord.lastChild, 'incorrect');
            removeClass(currentWord.lastChild, 'correct');
        }
    }

    // Moving the random words/upwards
    if (currentWord.getBoundingClientRect().top>250) {
        const words = document.getElementById('words');
        const margin = parseInt(words.style.marginTop || '0px');
        words.style.marginTop = (margin - 35) + 'px';
    }

    // moving the cursor
    const nextLetter = document.querySelector('.letter.current');
    const nextWord = document.querySelector('.word.current');

    // FIX: lock cursor to baseline (use bottom instead of top to avoid bouncing)
    // use centralized function so calculation is consistent and accounts for cursor height
    positionCursorOn(nextLetter || nextWord);
});

document.getElementById('newGameBtn').addEventListener('click', () => {
  newGame(); // FIX: newGame fully resets state (no need to call gameOver() separately)
});

newGame();
