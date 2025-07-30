let fonts = [];
let currentFont = 0;

function preload() {
  // Load different fonts for p5.js
  fonts[0] = loadFont('https://fonts.gstatic.com/s/roboto/v30/KFOmCnqEu92Fr1Mu4mxK.woff2');
  fonts[1] = loadFont('https://fonts.gstatic.com/s/opensans/v40/memSYaGs126MiZpBA-UvWbX2vVnXBbObj2OVZyOOSr4dVJWUgsjZ0B4gaVI.woff2');
  fonts[2] = loadFont('https://fonts.gstatic.com/s/playfairdisplay/v30/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvXDXbtXK-F2qC0s.woff2');
  fonts[3] = loadFont('https://fonts.gstatic.com/s/dancingscript/v24/If2cXTr6YS-zF4S-kcSwsWi_sxjsohD9F50Ruu7BMSo3Rep8ltA.woff2');
  fonts[4] = loadFont('https://fonts.gstatic.com/s/orbitron/v25/yMJMMIlzdpvViQ1ZDDQ4.woff2');
}

function setup() {
  createCanvas(800, 600);
  textAlign(CENTER, CENTER);
}

function draw() {
  background(240);
  
  // Display text in different fonts
  displayTextInFonts();
  
  // Instructions
  fill(100);
  textSize(16);
  textFont('Roboto');
  text('Click to cycle through fonts', width/2, height - 30);
}

function displayTextInFonts() {
  let yPos = 80;
  let fontSize = 24;
  
  // Roboto font
  textFont('Roboto');
  textSize(fontSize);
  fill(50, 100, 200);
  text('This is Roboto Font', width/2, yPos);
  
  // Open Sans font
  yPos += 60;
  textFont('Open Sans');
  textSize(fontSize);
  fill(200, 100, 50);
  text('This is Open Sans Font', width/2, yPos);
  
  // Playfair Display font
  yPos += 60;
  textFont('Playfair Display');
  textSize(fontSize);
  fill(100, 200, 100);
  text('This is Playfair Display Font', width/2, yPos);
  
  // Dancing Script font
  yPos += 60;
  textFont('Dancing Script');
  textSize(fontSize + 4);
  fill(200, 50, 150);
  text('This is Dancing Script Font', width/2, yPos);
  
  // Orbitron font
  yPos += 60;
  textFont('Orbitron');
  textSize(fontSize);
  fill(150, 100, 200);
  text('This is Orbitron Font', width/2, yPos);
  
  // Current font display
  yPos += 80;
  textFont('Roboto');
  textSize(18);
  fill(0);
  text('Current Font: ' + getCurrentFontName(), width/2, yPos);
}

function getCurrentFontName() {
  const fontNames = ['Roboto', 'Open Sans', 'Playfair Display', 'Dancing Script', 'Orbitron'];
  return fontNames[currentFont];
}

function mousePressed() {
  // Cycle through fonts on click
  currentFont = (currentFont + 1) % 5;
}
