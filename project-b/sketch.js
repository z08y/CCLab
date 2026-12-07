
let speech;
let typedText = "";
let displayText = "";
let particles = [];
let pretraces = [];
let traces = [];
let showCode = false;
let showCursor = true;
let enableType = true;
let fade = false;
let topacity = 255;


function setup() {

  createCanvas(windowWidth, windowHeight);
  //background(255, 96, 2);
  noCursor();
  speech = new p5.Speech();
  textFont("monospace");

  textSize(80);
}

function draw() {

  // 1.fake cursor
  if (showCursor) {
    background(0);

    // 1.1 my own text renderer
    let lineHeight = textAscent(typedText) + textDescent(typedText) + 10;
    let maxWidth = windowWidth - 30;
    let shake = map(typedText.length, 0, 128, 0, 1);
    // let shakeX = map(noise(frameCount * 0.05), 0, 1, -shake, shake);
    let shakeY = map(noise(frameCount * 0.5), 0, 1, -shake, shake);
    let x = 30;
    let y = 80;
    if (fade) {
      topacity -= 3;
    }
    fill(240, topacity);
    for (let i = 0; i < typedText.length; i++) {
      let typed = displayText[i];
      let w = textWidth(typed) + 3;
      if (x + w > maxWidth) {
        x = 30;
        y += lineHeight;
      }
      //text(typed, x, y);

      text(typed, x, y + shakeY);
      x += w;
    }
    //1.2 fake type cursor
    let opacity = 255 * sin(frameCount * 0.085);
    fill(240, opacity);
    noStroke();
    rect(x + 8, y - 55, 3, 60);


    if (typedText.length > 20) {

      //1.3 fake two cursors
      let opacity1 = 255 * sin(frameCount * 0.05);
      fill(240, opacity1);
      //textSize(20);
      text(('↵'), mouseX, mouseY);
      let opacity2 = 255 * cos(frameCount * 0.05);
      fill(240, opacity2);
      text(('⌫'), mouseX, mouseY);
    }
  }

  //hold backspace n see part of the original
  if (keyIsDown(BACKSPACE) && enableType === false) {
    speech.cancel();
    // mute osc
    for (let i = 0; i < traces.length; i++) {
      let trace = traces[i];
      trace.osc.amp(0, 0.01);
    }
  } else {
    // unmute osc
    for (let i = 0; i < traces.length; i++) {
      let trace = traces[i];
      trace.osc.amp(trace.oscAmpValue, 0.1);
    }
    // mute particle osc
    for (let i = 0; i < particles.length; i++) {
      let particle = particles[i];
      particle.osc.amp(0, 0.01);
    }
  }

  for (let i = 0; i < particles.length; i++) {
    let particle = particles[i];
    if (keyIsDown(BACKSPACE) && enableType === false) {
      particle.return();
    } else {
      particle.move();
    }
    particle.display();
  }
  for (let i = 0; i < traces.length; i++) {
    let trace = traces[i];
    if (keyIsDown(BACKSPACE) && enableType === false) {
      trace.return();
    } else {
      trace.melt();
    }
    trace.display();
  }

  for (let i = 0; i < pretraces.length; i++) {
    let pretrace = pretraces[i];
    pretrace.display();
  }

  //final stage
  let done = true;
  for (let i = 0; i < traces.length; i++) {
    if (traces[i].h >= windowHeight - 1 && done) {
      reset();
    } else {
      done = false;
    }
  }

}

function keyTyped() {

  //prevent displaying "enter"
  if (key.length === 1 && enableType) {
    enableType = true;
    typedText += key;
    //shuffle text
    let charArray = typedText.split("");
    displayText = shuffle(charArray).join("");

    let plus = constrain(typedText.length * 0.02, 0, 1.5);
    speech.setPitch(0.5 + plus);
    speech.setRate(1.0 + plus);
    speech.setVolume(0.1 + plus);
    speech.speak(typedText);

    //glitch when typing
    let lineHeight = textAscent(displayText) + textDescent(displayText) + 10;
    let w = textWidth("A") + 3;
    let n = floor(random(1, windowWidth / w));
    let m = floor(random(1, windowHeight / lineHeight));
    let x = 30 + (n - 1) * w;
    let y = 90 + (m - 1) * lineHeight;
    if (pretraces.length <= floor(typedText.length * 0.3) && enableType) {
      pretraces.push(new Pretrace(x, y, w, lineHeight - 10));
    }
  }
  console.log("here");
}

function keyPressed() {
  //delete text when pressing backspace!
  if (keyCode === 8 && enableType) {

    typedText = typedText.slice(0, -1);
    let plus = constrain(typedText.length * 0.02, 0, 1.0);
    speech.setPitch(1 + plus);
    speech.setRate(1 + plus);
    speech.setVolume(plus);
    if (typedText.length > 0) {
      speech.speak(typedText);
    } else if (typedText.length === 0) {
      //showCode = true;
      window.location.href = 'message.html';
      speech.cancel();
    }
  }
  //melt animation
  if ((keyCode === 13 && enableType && typedText.length > 0)) {
    // background(200)
    speech.cancel();
    pretraces = [];
    fade = true;
    showCursor = false;
    enableType = false;

    let x = 30;
    let lineHeight = textAscent(typedText) + textDescent(typedText) + 10;
    let y = 0;
    for (let i = 0; i < typedText.length; i++) {
      let typed = typedText[i];
      let w = textWidth(typed) + 8;
      let maxWidth = windowWidth - 30;
      particles.push(new Particle(typed, x, y));
      traces.push(new Trace(x, y, w,));
      x += w;
    }
  }
}

function reset() {
  for (let i = 0; i < traces.length; i++) {
    let trace = traces[i];
    trace.osc.amp(0, 0.01);
    trace.osc.stop();
  }
  for (let i = 0; i < particles.length; i++) {
    let particle = particles[i];
    particle.osc.amp(0, 0.01);
    particle.osc.stop();
  }
  speech.cancel();
  particles = [];
  pretraces = [];
  traces = [];
  typedText = "";
  displayText = "";
  enableType = true;
  showCursor = true;
  fade = false;
  topacity = 255;
  background(0);
}

//glitch when typing
class Pretrace {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }
  display() {
    let plus = constrain(typedText.length * 0.001, 0, 1.0);
    this.h = this.h + plus;
    let opacity = random([0, 255]);
    noStroke();
    fill(0, opacity);
    rect(this.x, this.y, this.w, this.h);
  }
}
//characters fall
class Particle {
  constructor(typed, x, y) {
    this.typed = typed;
    this.x = x;
    this.y = y;
    this.ySpeed = random(2.8, 4.5);
    this.opacity = 255;
    this.color = color(240);
    //melt sound effect
    this.osc = new p5.Oscillator("triangle");
    this.oscFreqValue = 400;
    this.oscAmpValue = 0;
    this.osc.freq(this.oscFreqValue);
    this.osc.amp(0);
    this.osc.start();
  }
  move() {
    this.y += this.ySpeed;
    this.opacity = map(this.y, 0, windowHeight, 150, 0);
  }
  return() {
    this.y -= this.ySpeed;
    this.y = max(this.y, 30);
    this.opacity = map(this.y, windowHeight, 0, 0, 150);
    this.oscFreqValue = map(this.y, windowHeight, 0, 10, 400, true);
    this.oscAmpValue = map(this.y, windowHeight, 0, 0.0, 1.0, true);
    this.osc.freq(this.oscFreqValue, 0.03);
    this.osc.amp(this.oscAmpValue, 0.03);
  }
  display() {
    //stroke(255)
    fill(this.color, this.opacity);
    textSize(80);
    text(this.typed, this.x, this.y);
  }
}
//fake trace with rects
class Trace {
  constructor(x, y, w, particleSpeed) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = 0;
    this.targetH = windowHeight;
    this.speed = random(0.005, 0.01);
    this.opacity = 255;
    this.color = 0;
    //melt sound effect
    this.osc = new p5.Oscillator("triangle");
    this.oscFreqValue = 400;
    this.oscAmpValue = 0;
    this.osc.freq(this.oscFreqValue);
    this.osc.amp(0);
    this.osc.start();
  }
  melt() {
    this.h = lerp(this.h, this.targetH, this.speed);
    // this.opacity = lerp(this.opacity, 20, 0.02);
    //sound
    this.oscFreqValue = map(this.h, 0, windowHeight, 400, 10, true);
    this.oscAmpValue = map(this.h, 0, windowHeight, 1.0, 0.0, true);
    this.osc.freq(this.oscFreqValue, 0.03);
    this.osc.amp(this.oscAmpValue, 0.03);
  }
  return() {
    this.h = max(this.h - 5, 0);

  }
  display() {
    noStroke();
    //strokeWeight(5);
    //stroke(200)
    fill(this.color);
    rect(this.x, this.y, this.w, this.h);
  }
}
