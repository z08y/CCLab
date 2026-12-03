let speech;
let typedText = "";
let displayText = "";
let particles = [];
let traces = [];
let newtraces = [];
let showCursor = true;
let enableType = true;
let muted = false;
let fade = false;
let topacity = 255;

function setup() {
  createCanvas(windowWidth, windowHeight);
  //background(255, 96, 2);
  speech = new p5.Speech();
  textSize(50);
  //textWrap(CHAR); //wrap overflow text
}

function draw() {
  // 1.fake cursor
  if (showCursor) {
    background(200);

    // 1.1 my own text renderer
    let lineHeight = textAscent(typedText) + textDescent(typedText) + 10;
    let maxWidth = windowWidth - 30;
    let shake = map(typedText.length, 0, 128, 0, 1);
    let shakeX = random(-shake, shake);
    let shakeY = random(-shake, shake);
    let x = 30;
    let y = 60;
    if (fade) {
      topacity -= 3;
    }
    fill(0, topacity);
    for (let i = 0; i < typedText.length; i++) {
      let typed = displayText[i];
      let w = textWidth(typed) + 3;
      if (x + w > maxWidth) {
        x = 30;
        y += lineHeight;
      }
      text(typed, x + shakeX, y + shakeY);
      x += w;
    }

    //1.2 fake cursor
    let opacity = 255 * sin(frameCount * 0.085);
    fill(0, opacity);
    noStroke();
    rect(x + 4, y - 40, 3, 50);
  }
  //hold backspace n see part of the original
  if (keyIsDown(BACKSPACE) && enableType === false) {
    background(200);
    newtraces.push(new Newtrace());
    // mute osc
    for (let i = 0; i < traces.length; i++) {
      let t = traces[i];
      t.osc.amp(0, 0.01);
    }
  } else {
    newtraces = [];
    // unmute osc
    for (let i = 0; i < traces.length; i++) {
      let t = traces[i];
      t.osc.amp(t.oscAmpValue, 0.1);
    }
  }

  for (let i = 0; i < particles.length; i++) {
    let p = particles[i];
    p.move();
    p.display();
  }
  for (let i = 0; i < traces.length; i++) {
    let t = traces[i];
    t.melt();
    t.display();
  }

  for (let i = 0; i < newtraces.length; i++) {
    let n = newtraces[i];
    n.display();
  }
}
function keyTyped() {
  //prevent displaying "enter"
  if (key.length === 1 && enableType) {
    typedText += key;
    let charArray = typedText.split('');
    displayText = shuffle(charArray).join('');

    let plus = constrain(typedText.length * 0.05, 0, 1.0);
    speech.setPitch(1.0 + plus);
    speech.setRate(1.0 + plus);
    speech.setVolume(0.1 + plus);
    speech.speak(typedText);
  }
}

function keyPressed() {
  //delete when press backspace
  if (keyCode === 8) {
    typedText = typedText.slice(0, -1);
  }
  //melt animation
  if (keyCode === 13 & enableType) {
    background(200);
    fade = true;
    showCursor = false;
    enableType = false;
    let plus = constrain(typedText.length * 0.02, 0, 1.0);
    speech.setPitch(2.0 - plus);
    speech.setRate(2.0 - plus);
    speech.setVolume(1 - plus);
    speech.speak(typedText);

    let x = 30;
    let y = 90;
    for (let i = 0; i < typedText.length; i++) {
      let typed = typedText[i];
      let w = textWidth(typed) + 5;
      particles.push(new Particle(typed, x, y));
      traces.push(new Trace(x, w));
      x += w;
    }
  }
}
class Particle {
  constructor(typed, x, y) {
    this.typed = typed;
    this.x = x;
    this.y = y;
    this.ySpeed = random(1, 4);
    this.opacity = 255;
  }

  move() {
    this.y += this.ySpeed;
    this.opacity = map(this.y, 0, windowHeight, 255, 10);
  }

  display() {
    //stroke(255)
    fill(0, this.opacity);
    textSize(random(50, 63));
    text(this.typed, this.x, this.y);
  }
}
class Trace {
  constructor(x, w) {
    this.x = x;
    this.y = random(20, 60);
    this.w = w;
    this.h = 0;
    this.targetH = random(windowHeight / 4, windowHeight);
    this.opacity = 255;
    //melt sound effect
    this.osc = new p5.Oscillator("triangle");
    this.oscFreqValue = 400;
    this.oscAmpValue = 0;
    this.osc.freq(this.oscFreqValue);
    this.osc.amp(0);
    this.osc.start();
  }
  melt() {
    this.h = lerp(this.h, this.targetH, 0.005);
    this.opacity = lerp(this.opacity, 200, 0.02);
    //sound
    this.oscFreqValue = map(this.h, 0, windowHeight, 400, 10, true);
    this.oscAmpValue = map(this.h, 0, windowHeight, 1.0, 0.0, true);
    this.osc.freq(this.oscFreqValue, 0.1);
    this.osc.amp(this.oscAmpValue, 0.1);
  }
  display() {
    noStroke();
    fill(0, this.opacity);
    rect(this.x, this.y, this.w, this.h);
  }
}

class Newtrace {
  constructor(x, y, w, h, opacity) {
    this.x = random(windowWidth);
    this.y = random(20, 60);
    this.w = random(windowWidth);
    this.h = random(windowHeight);
  }
  display() {
    let opacity = random([0, 255]);
    noStroke();
    fill(200, opacity);
    rect(this.x, this.y, this.w, this.h);
  }
}
// ?fake cursor follows text position since i wrapped overflow text
// ?rect trace follows particle y
//? typed text longer than trace
// ?not enough interaction

// text renderer
//change font
//shuffle positiion
//white canvas reappearing
//sound at first?