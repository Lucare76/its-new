// Il mare della foto iniziale: si increspa dove passa il mouse o il dito, poi torna calmo.
// A riposo non disegna nulla: si vede la foto originale e il telefono non lavora.
(() => {
    const hero = document.getElementById('hero');
    const media = hero && hero.querySelector('.hero-media');
    let image = media && media.querySelector('img');
    const saver = navigator.connection && navigator.connection.saveData;
    if (!image || saver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const RINGS = 10;
    const LIFE = 2.8;
    const vertex = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    // "top" e "low" sono la riva del Castello e gli scogli, misurati sulla foto (0-1 da sinistra e dall'alto).
    const fragment = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec4 crop;uniform vec3 r[${RINGS}];uniform float time,swell;
float seg(float x,vec2 a,vec2 b){return mix(a.y,b.y,clamp((x-a.x)/(b.x-a.x),0.,1.));}
float top(float x){return x<.1?seg(x,vec2(0.,.536),vec2(.1,.522)):x<.2?seg(x,vec2(.1,.522),vec2(.2,.506)):x<.64?seg(x,vec2(.2,.506),vec2(.64,.496)):seg(x,vec2(.64,.496),vec2(.66,.483));}
float low(float x){return x<.16?seg(x,vec2(0.,.71),vec2(.07,.70)):x<.3?seg(x,vec2(.16,.72),vec2(.3,.80)):x<.4?seg(x,vec2(.31,.745),vec2(.39,.78)):x<.5?seg(x,vec2(.4,.78),vec2(.5,.89)):x<.6?.89:x<.74?.88:seg(x,vec2(.74,.86),vec2(.8,1.05));}
void main(){vec2 u=crop.xy+v*crop.zw;float a=top(u.x),b=low(u.x);
float mask=smoothstep(a+.002,a+.016,u.y)*(1.-smoothstep(b-.05,b-.012,u.y));if(mask<=0.){gl_FragColor=vec4(0.);return;}
float near=clamp((u.y-a)/.45,.06,1.);float slope=0.,live=swell;
slope+=swell*(sin(u.y*210./(.35+near)+time*2.1+sin(u.x*17.)*1.6)*.5+sin(u.x*46.+u.y*120.-time*1.7)*.35);
for(int i=0;i<${RINGS};i++){float age=time-r[i].z;if(age<0.||age>${LIFE.toFixed(1)})continue;
float d=length((u-r[i].xy)*vec2(1.5,3.6/(.45+near)));float front=age*.17;float fade=pow(1.-age/${LIFE.toFixed(1)},1.6);
float band=exp(-pow((d-front)/(.022+age*.022),2.))*fade;slope+=sin((d-front)*150.)*band*2.2;live=max(live,band+fade*.25*exp(-d*7.));}
vec2 q=u+vec2(slope*.0034,slope*.0078)*(.35+near);q.y=clamp(q.y,a+.004,b);
vec3 c=texture2D(t,q).rgb;c+=vec3(.62,.80,.90)*pow(max(slope,0.),2.)*.13*(.5+near);c-=max(-slope,0.)*.06;
float k=mask*clamp(live*5.,0.,1.);gl_FragColor=vec4(c*k,k);}`;

    let gl;
    let uniform;
    let canvas;
    let frame = 0;
    let next = 0;
    let swellFrom = -99;
    let lastX = 0;
    let lastY = 0;
    let visible = true;
    let crop = [0, 0, 1, 1];
    const rings = new Float32Array(RINGS * 3).fill(-99);
    const now = () => performance.now() / 1000;

    const fit = () => {
        const { clientWidth: w, clientHeight: h } = media;
        const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
        const [px, py] = getComputedStyle(image).objectPosition.split(' ').map((part) => parseFloat(part) / 100);
        const cw = w / (image.naturalWidth * scale);
        const ch = h / (image.naturalHeight * scale);
        crop = [(1 - cw) * px, (1 - ch) * py, cw, ch];
        const density = Math.min(window.devicePixelRatio || 1, 1.5, 1800 / w);
        canvas.width = Math.round(w * density);
        canvas.height = Math.round(h * density);
        gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const start = () => {
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
        if (!gl) return false;
        const program = gl.createProgram();
        [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        });
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.bindAttribLocation(program, 0, 'p');
        gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        try {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        } catch (error) {
            return false;
        }
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
        uniform = Object.fromEntries(['crop', 'r', 'time', 'swell'].map((name) => [name, gl.getUniformLocation(program, name)]));
        canvas.addEventListener('webglcontextlost', () => {
            gl = null;
            canvas.remove();
        });
        media.append(canvas);
        fit();
        return true;
    };
    const draw = () => {
        frame = 0;
        if (!gl) return;
        const time = now();
        const since = time - swellFrom;
        const swell = since < 4 ? Math.sin((since / 4) * Math.PI) * 0.8 : 0;
        let alive = swell > 0;
        for (let i = 2; i < rings.length; i += 3) alive = alive || time - rings[i] < LIFE;
        // L'orologio riparte dal primo cerchio, cosi' i numeri restano piccoli e precisi anche sul telefono.
        const base = Math.floor(time / 60) * 60;
        gl.uniform4fv(uniform.crop, crop);
        gl.uniform3fv(uniform.r, rings.map((value, index) => (index % 3 === 2 ? value - base : value)));
        gl.uniform1f(uniform.time, time - base);
        gl.uniform1f(uniform.swell, swell);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (alive && visible) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
        if (!frame && gl && visible) frame = requestAnimationFrame(draw);
    };
    const touch = (event, gap) => {
        if (!gl || Math.hypot(event.clientX - lastX, event.clientY - lastY) < gap) return;
        const box = media.getBoundingClientRect();
        const x = crop[0] + ((event.clientX - box.left) / box.width) * crop[2];
        const y = crop[1] + ((event.clientY - box.top) / box.height) * crop[3];
        if (y < 0.48 || y > 1) return;
        lastX = event.clientX;
        lastY = event.clientY;
        rings.set([x, y, now()], next * 3);
        next = (next + 1) % RINGS;
        wake();
    };
    const begin = () => {
        if (!start()) {
            gl = null;
            return;
        }
        swellFrom = now();
        wake();
        hero.addEventListener('pointermove', (event) => touch(event, 48), { passive: true });
        hero.addEventListener('pointerdown', (event) => touch(event, 0), { passive: true });
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            wake();
        }).observe(media);
        new ResizeObserver(() => {
            if (!gl) return;
            fit();
            draw();
        }).observe(media);
    };
    const ready = () => (window.requestIdleCallback || ((run) => setTimeout(run, 300)))(async () => {
        // Di sera la foto cambia (light.js): le onde usano quella che si vede.
        image = (await window.itsLight) || image;
        image.decode().then(begin).catch(() => {});
    });
    if (document.readyState === 'complete') ready();
    else window.addEventListener('load', ready, { once: true });
})();
