const bgcanvas=document.getElementById("bgCanvas");
const bgctx=bgcanvas.getContext("2d");

bgcanvas.width=window.innerWidth;
bgcanvas.height=window.innerHeight;

window.addEventListener("resize",function(event){
    bgcanvas.width=window.innerWidth;
    bgcanvas.height=window.innerHeight;
});

const particles=[];
let hue=0;

const bgmouse={
    x:undefined,
    y:undefined,
};
window.addEventListener("pointermove",function(event){
    bgmouse.x=event.x;
    bgmouse.y=event.y;
    drawParticles(2);
});
window.addEventListener("pointerup",function(event){
    bgmouse.x=event.x;
    bgmouse.y=event.y;
    drawParticles(12);
});
window.addEventListener("pointerdown",function(event){
    bgmouse.x=event.x;
    bgmouse.y=event.y;
    drawParticles(15);
});

class Particle{
    constructor(){
        this.x=bgmouse.x;
        this.y=bgmouse.y;
        this.size=Math.random() *10+1;
        this.speedX=Math.random()* 3 - 1.5;
        this.speedY=Math.random()* 3 - 1.5;
        this.color='hsl('+ hue +',100%,50%)';
    }
    update(){
        this.x+=this.speedX;
        this.y+=this.speedY;
        if(this.size>0.2) {this.size-=0.1;}
    }
    draw(){
        bgctx.fillStyle=this.color;
        bgctx.beginPath();
        bgctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        bgctx.fill();
    }
}

function drawParticles(n){
    for(let i=0;i<n;i++){
        particles.push(new Particle());
    }
}

function animateParticles(){
    bgctx.globalCompositeOperation = 'destination-out';
    bgctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    bgctx.fillRect(0, 0, bgcanvas.width, bgcanvas.height);
    bgctx.globalCompositeOperation = 'source-over';
    for(let i=0;i<particles.length;i++){
        particles[i].update();
        particles[i].draw();
        if(particles[i].size<=0.3){
            particles.splice(i,1);
        i--;}
    }
    hue+=2;
    requestAnimationFrame(animateParticles);
}
animateParticles();