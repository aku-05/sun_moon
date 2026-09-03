// stars

for(let i = 0; i < 100; i++){
    const s = document.createElement('div')
    s.className = 'star'

    const size = Math.random() * 2 + 0.5;
    s.style.cssText = `width:${size}px; height:${size}px;
    top:${Math.random() * 100}%; left:${Math.random() * 100}%;
    --o:${(Math.random() * 0.6 + 0.2).toFixed(2)};
    --d:${(Math.random() * 3 + 0.2).toFixed(1)}s;
    animation-delay:${(Math.random() * 4).toFixed(1)}s`;
    document.body.appendChild(s)
}

//shooting stars

document.addEventListener('click', (e)=>{
    const el = document.createElement('div');
    el.className = 'shoot'

    const angle = Math.random() * 30 + 20;
    el.style.cssText = `
    left: ${e.clientX}px;
    top: ${e.clientY}px;
    --angle: ${angle}deg;
    `

    document.body.appendChild(el);

    el.addEventListener('animationend', ()=>el.remove())
})
