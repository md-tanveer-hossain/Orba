let audioCtx = null;
let sliderx=0;
window.addEventListener("pointermove",(e) => {
    sliderx=(e.clientX/window.innerWidth)*2-1;
});
let slidery=0;
window.addEventListener("pointermove",(e) => {
    slidery=(e.clientY/window.innerHeight)*2-1;
});

const canvas = document.getElementById("orbacanvas");
const ctx = canvas.getContext("2d");

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();


const scene=new THREE.Scene();
const bgCanvas = document.createElement("canvas");
bgCanvas.width = 512;
bgCanvas.height = 512;
const bgCtx = bgCanvas.getContext("2d");
const bgGrad = bgCtx.createRadialGradient(256, 256, 30, 256, 256, 260);
bgGrad.addColorStop(0, "#232946");
bgGrad.addColorStop(1, "#0b0d17");
bgCtx.fillStyle = bgGrad;
bgCtx.fillRect(0, 0, 512, 512);
scene.background = new THREE.CanvasTexture(bgCanvas);

const camera=new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);   
camera.position.z=5;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);
renderer.domElement.style.touchAction = "none";
const faceTexture = new THREE.CanvasTexture(canvas);
faceTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
const geometry = new THREE.SphereGeometry(1.5, 64, 64);
const material = new THREE.MeshStandardMaterial({ map: faceTexture, roughness: 0.65, metalness: 0.05 });
const orbi = new THREE.Mesh(geometry, material);
orbi.rotation.order = 'YXZ';

scene.add(orbi);
const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(3, 4, 5);
scene.add(dirLight);

let pokeState = 0;
let pokeTime = 0;
let outsideState = 0;
let outsideTime = 0;
let startX = 0;
let startY = 0;

function playPoke() {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    osc.type = "triangle";
    const gain = audioCtx.createGain();
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.15);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.setValueAtTime(0.25, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
}
function playIrritated() {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.linearRampToValueAtTime(220, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(185, now + 0.5);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.05);
    gain.gain.setValueAtTime(0.35, now + 0.32);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 0.5);
}

window.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    startY = e.clientY;
    sliderx = (e.clientX / window.innerWidth) * 2 - 1;
    slidery = (e.clientY / window.innerHeight) * 2 - 1;
});

window.addEventListener("pointerup", (e) => {
    if (!audioCtx) audioCtx = new AudioContext({ latencyHint: "interactive" });
    if (audioCtx.state === "suspended") audioCtx.resume();

    const dragDistance = Math.hypot(e.clientX - startX, e.clientY - startY);
    if (dragDistance < 25) {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(mouse, camera);
        const hits = raycaster.intersectObject(orbi);

        if (hits.length > 0) {
            pokeTime = performance.now();
            pokeState = THREE.MathUtils.randInt(1, 2);
            outsideState = 0;
            playPoke();
        } else {
            outsideTime = performance.now();
            outsideState = 1;
            pokeState = 0;
            playIrritated();
        }
    }
});

let lastBlinkTime = performance.now();
let isBlink=false;
let blink=1;

const baseZ = camera.position.z; // keeps your exact desktop zoom

function updateCameraDistance() {
  camera.aspect = window.innerWidth / window.innerHeight;
  // Pull back proportionally on portrait screens so the full sphere fits horizontally
  camera.position.z = camera.aspect < 1 ? baseZ / camera.aspect : baseZ;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

updateCameraDistance();
window.addEventListener("resize", updateCameraDistance);


function draw(){
    let lastTime = performance.now();
    if(lastTime-lastBlinkTime>=3000 && !isBlink){
        isBlink=!isBlink;
        lastBlinkTime=lastTime;
        blink=0.01;
    }
    else if(lastTime-lastBlinkTime>=150 && isBlink){
        isBlink=!isBlink;
        lastBlinkTime=lastTime;
        blink=1;
    }

    if(pokeState !== 0 && performance.now()-pokeTime >= 800){
        pokeState=0;

    }
    if(outsideState !== 0 && performance.now()-outsideTime >= 800){
        outsideState=0;

    }

    ctx.fillStyle="gold";
    ctx.fillRect(0, 0, 1200, 600);
    ctx.lineWidth=7;
    ctx.lineCap="round";

    //blank state--0
        if(pokeState===0 && outsideState === 0){
        ctx.save();

        //left eye
        ctx.beginPath();
        ctx.ellipse(530, 270, 36, 36 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //left pupil
        ctx.beginPath();
        ctx.arc(530+ sliderx * 12, 270+ slidery * 10, 18, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        ctx.save();

        //right eye
        ctx.beginPath();
        ctx.ellipse(670, 270, 36, 36 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //right pupil
        ctx.beginPath();
        ctx.arc(670+ sliderx * 12, 270+ slidery * 10, 18, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        //smile
        ctx.beginPath();
        ctx.ellipse(600, 345, 24, 15, 0, 0, Math.PI);
        ctx.strokeStyle = "black";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#181818';

        // Left eyebrow (overlaps top of left eyeball)
        ctx.moveTo(498, 240);
        ctx.lineTo(562, 240);

        // Right eyebrow (overlaps top of right eyeball)
        ctx.moveTo(638, 240);
        ctx.lineTo(702, 240);

        ctx.stroke();
    }

    //happy squint--1
        if(pokeState===1){
        ctx.save();

        //left squint ^^
        ctx.beginPath();
        ctx.arc(530,275,22,Math.PI,Math.PI*2);
        ctx.lineWidth=13;
        ctx.stroke();
        //right squint ^^
        ctx.beginPath();
        ctx.arc(670,275,22,Math.PI,Math.PI*2);
        ctx.lineWidth=13
        ctx.stroke();

        //smile
        ctx.beginPath();
        ctx.ellipse(600, 345,32,5, 0, 0, Math.PI);
        ctx.strokeStyle = "black";
        ctx.lineWidth =12;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#181818';

        // Left eyebrow (overlaps top of left eyeball)
        ctx.moveTo(498, 240);
        ctx.lineTo(562, 240);

        // Right eyebrow (overlaps top of right eyeball)
        ctx.moveTo(638, 240);
        ctx.lineTo(702, 240);

        ctx.stroke();
    }

    //startled state--2
        if(pokeState===2){
        ctx.save();

        //left eye
        ctx.beginPath();
        ctx.ellipse(530, 270, 42, 42 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //left pupil
        ctx.beginPath();
        ctx.arc(530+ sliderx * 12, 270+ slidery * 10, 10, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        ctx.save();

        //right eye
        ctx.beginPath();
        ctx.ellipse(670, 270, 42, 42 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //right pupil
        ctx.beginPath();
        ctx.arc(670+ sliderx * 12, 270+ slidery * 10, 10, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        //smile
        ctx.beginPath();
        ctx.ellipse(600, 350, 30, 25, 0, 0, Math.PI*2);
        ctx.strokeStyle = "black";
        ctx.fillStyle="black";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#181818';

        // Left eyebrow (overlaps top of left eyeball)
        ctx.moveTo(498, 235);
        ctx.lineTo(562, 235);

        // Right eyebrow (overlaps top of right eyeball)
        ctx.moveTo(638, 235);
        ctx.lineTo(702, 235);

        ctx.stroke();
    }

    //outise taps

    //outside click annoyed/irritated--1
        if(outsideState === 1){
        ctx.save();

        //left eye
        ctx.beginPath();
        ctx.ellipse(530, 270, 36, 36 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //left pupil
        ctx.beginPath();
        ctx.arc(530+ sliderx * 12, 270+ slidery * 10, 18, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        ctx.save();

        //right eye
        ctx.beginPath();
        ctx.ellipse(670, 270, 36, 36 * blink, 0, 0, Math.PI * 2);
        ctx.fillStyle="white";
        ctx.fill();
        ctx.clip();

        //right pupil
        ctx.beginPath();
        ctx.arc(670+ sliderx * 12, 270+ slidery * 10, 18, 0, Math.PI * 2);
        ctx.fillStyle="black";
        ctx.fill();

        ctx.restore();

        //smile
        ctx.beginPath();
        ctx.ellipse(600, 358, 24, 13, 0, Math.PI, Math.PI * 2);
        ctx.strokeStyle = "black";
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.beginPath();
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#181818';

        // Left eyebrow (overlaps top of left eyeball)
        ctx.moveTo(498, 226);
        ctx.lineTo(562, 250);

        // Right eyebrow (overlaps top of right eyeball)
        ctx.moveTo(638, 250);
        ctx.lineTo(702, 226);

        ctx.stroke();
    }

    orbi.rotation.y = -Math.PI / 2 + sliderx * 0.15;
    orbi.rotation.x = slidery * 0.13;

    if (outsideState === 1) {
        const elapsed = performance.now() - outsideTime;
        const decay = Math.max(0, 1 - elapsed / 600);
        orbi.rotation.y += Math.sin(elapsed * 0.035) * 0.13 * decay;
        }

    faceTexture.needsUpdate = true;
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
}
draw();