const fileInput = document.getElementById('rom-input');
const canvas    = document.getElementById('screen');
const ctx       = canvas.getContext('2d');

const nes = new jsnes.NES({
  onFrame: frameBuffer => {
    const imageData = ctx.getImageData(0, 0, 256, 240);
    for (let i = 0; i < frameBuffer.length; i++) {
      imageData.data[i * 4 + 0] = frameBuffer[i][0];
      imageData.data[i * 4 + 1] = frameBuffer[i][1];
      imageData.data[i * 4 + 2] = frameBuffer[i][2];
      imageData.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
  },
  onStatusUpdate: console.log,
  onAudioSample: () => {}
});

const KEYMAP = {
  37: 'LEFT', 38: 'UP', 39: 'RIGHT', 40: 'DOWN',
  90: 'A',    88: 'B',    13: 'START', 16: 'SELECT'
};

window.addEventListener('keydown', e => {
  if (KEYMAP[e.keyCode]) {
    nes.buttonDown(1, jsnes.Controller[KEYMAP[e.keyCode]]);
    e.preventDefault();
  }
});

window.addEventListener('keyup', e => {
  if (KEYMAP[e.keyCode]) {
    nes.buttonUp(1, jsnes.Controller[KEYMAP[e.keyCode]]);
    e.preventDefault();
  }
});

fileInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const romData = new Uint8Array(reader.result);
    nes.loadROM(romData);
    nes.frame();
    requestAnimationFrame(tick);
  };
  reader.readAsArrayBuffer(file);
});

function tick() {
  nes.frame();
  requestAnimationFrame(tick);
}
