import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export async function mount(stage: HTMLElement, weeks: { total: number; prs: number }[], active: number) {
	const metal = await new T.TextureLoader().loadAsync('/titanium.jpg');
	metal.colorSpace = T.SRGBColorSpace;
	const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
	renderer.setPixelRatio(Math.min(2, devicePixelRatio));
	const scene = new T.Scene(),
		camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2000);
	camera.position.z = 900;
	const motion = matchMedia('(prefers-reduced-motion: reduce)');
	const peak = Math.max(1, ...weeks.map(w => w.total));
	const studioHeight = { value: 1 };
	const bars = weeks.map(w => {
		const material = new T.MeshMatcapMaterial({ matcap: metal, transparent: true });
		const mesh = new T.Mesh(new RoundedBoxGeometry(), material);
		// Keep the long edges vertical at every aspect ratio.
		mesh.rotation.order = 'XYZ';
		material.onBeforeCompile = program => {
			program.uniforms.studioHeight = studioHeight;
			program.fragmentShader =
				'uniform float studioHeight;\n' +
				program.fragmentShader.replace(
					'#include <opaque_fragment>',
					`
float height = vViewPosition.y / studioHeight;
float grain = fract(sin(dot(floor(gl_FragCoord.xy * vec2(.04,1.)),vec2(12.9898,78.233))) * 43758.5453);
float brushed = .95 + grain*.10;
outgoingLight *= brushed * (.12+1.22*smoothstep(.0,.86,-height));
#include <opaque_fragment>
`,
				);
		};
		mesh.rotation.set(0.16, -0.29, 0);
		scene.add(mesh);
		return { mesh, lift: 0, height: 0, ratio: w.total / peak };
	});
	let seed = 173;
	const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
	const stars = weeks.flatMap((w, i) =>
		Array.from({ length: w.prs }, () => {
			const angle = random() * Math.PI * 2,
				r = random() ** 1.55;
			return {
				i,
				x: r * Math.cos(angle),
				y: r * Math.sin(angle),
				z: random() - 0.5,
				u: random() - 0.5,
				v: random(),
				speed: 0.15 + random() * 0.38,
			};
		}),
	);
	const geometry = new T.BufferGeometry();
	const positions = new T.BufferAttribute(new Float32Array(stars.length * 3), 3);
	const intensity = new T.BufferAttribute(new Float32Array(stars.length), 1);
	geometry.setAttribute('position', positions);
	geometry.setAttribute('light', intensity);
	const shader = new T.ShaderMaterial({
		transparent: true,
		depthWrite: false,
		depthTest: false,
		blending: T.AdditiveBlending,
		uniforms: { scale: { value: renderer.getPixelRatio() }, fade: { value: 1 } },
		vertexShader: `attribute float light;
uniform float scale;
varying float brightness;
void main(){
brightness=light;
gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
gl_PointSize=(5.+light*10.)*scale;
}`,
		fragmentShader: `varying float brightness;
uniform float fade;
void main(){
float r=length(gl_PointCoord-.5);
float energy=exp(-r*r*480.)+.19*exp(-r*r*20.);
gl_FragColor=vec4(mix(vec3(.3,.68,1.),vec3(1.),exp(-r*r*350.)),energy*brightness*fade);
}`,
	});
	const cloud = new T.Points(geometry, shader);
	cloud.frustumCulled = false;
	cloud.renderOrder = 2;
	scene.add(cloud);
	let step = 0,
		h = 0,
		visible = false,
		frame = 0,
		last = 0,
		driftTime = 0;
	function schedule() {
		if (visible && !frame && !renderer.domElement.hidden) frame = requestAnimationFrame(draw);
	}
	function draw(now: number) {
		frame = 0;
		const dt = Math.min(0.05, (now - last) / 1000);
		last = now;
		// Assemble as the centre of the scene travels from the bottom to mid-screen.
		const centre = stage.getBoundingClientRect().top + h / 2;
		const t = motion.matches ? 1 : T.MathUtils.clamp((0.9 - centre / window.innerHeight) / 0.4, 0, 1);
		const phase = t * 6;
		const drifting = t < 1 && stars.length > 0;
		if (drifting) driftTime += dt;
		const radius = Math.min(5, step * 0.22);
		let moving = false;
		bars.forEach(({ mesh, height }, i) => {
			const target = Number(i === active),
				bar = bars[i];
			bar.lift += (target - bar.lift) * (motion.matches ? 1 : 1 - Math.exp(-dt * 13));
			if (Math.abs(target - bar.lift) > 0.002) moving = true;
			mesh.position.set(step * (i + 0.5), h * 0.08 + height * 0.5 + bar.lift * 15, 0);
			mesh.material.opacity = T.MathUtils.smoothstep(t, 0.48 + (0.17 * i) / bars.length, 0.99);
			mesh.material.color.set('#aeb9c8').lerp(blue, bar.lift);
			mesh.rotation.y = -0.29 - 0.09 * bar.lift;
			mesh.visible = height > 0 && mesh.material.opacity > 0;
		});
		stars.forEach(({ i, x, y, z, u, v, speed }, k) => {
			const bar = bars[i],
				center = bar.mesh.position;
			const a = phase * speed,
				r = Math.min(75, step * 1.9) * Math.sqrt(weeks[i].prs / 160);
			const f = T.MathUtils.smoothstep(t, v * 0.36, 0.63 + 0.37 * v);
			// Move only the free end of the interpolation so each star settles in place.
			const orbit = driftTime * (0.42 + speed) + k;
			const gx = center.x + r * (x * Math.cos(a) + z * Math.sin(a)) + radius * Math.cos(orbit);
			const gy = h * (0.5 + 0.14 * Math.sin(i * 1.23)) + r * (y + z * 0.45) + radius * 1.3 * Math.sin(orbit * 0.81);
			positions.setXYZ(
				k,
				T.MathUtils.lerp(gx, center.x + step * u * 0.72, f),
				T.MathUtils.lerp(gy, center.y + (v - 0.5) * bar.height, f),
				z * 50,
			);
			intensity.setX(k, (0.34 + speed + 0.35 * bar.lift) * (0.83 + 0.17 * Math.sin(phase * 3 + k)));
		});
		positions.needsUpdate = intensity.needsUpdate = true;
		shader.uniforms.fade.value = 1 - 0.84 * T.MathUtils.smoothstep(t, 0.74, 1);
		halo.position.set(step * (active + 0.5), h * 0.08 + 14, 0);
		halo.scale.set(step * 4, h * 0.6, 1);
		halo.material.uniforms.power.value = bars[active].mesh.visible ? bars[active].mesh.material.opacity * 0.82 : 0;
		renderer.render(scene, camera);
		if (moving || drifting) schedule();
	}
	const halo = new T.Mesh(
		new T.PlaneGeometry(),
		new T.ShaderMaterial({
			transparent: true,
			blending: T.AdditiveBlending,
			depthWrite: false,
			depthTest: false,
			uniforms: { power: { value: 0 } },
			vertexShader: `varying vec2 coord;void main(){coord=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
			fragmentShader: `varying vec2 coord;uniform float power;void main(){
float glow=exp(-dot(coord,coord)*17.)+.9*exp(-coord.x*coord.x*45.-coord.y*coord.y*1200.);
gl_FragColor=vec4(.08,.46,1.,power*glow);}`,
		}),
	);
	halo.renderOrder = 1;
	scene.add(halo);
	const blue = new T.Color(0.06, 1.05, 3.8);
	function resize() {
		const width = stage.clientWidth;
		h = stage.clientHeight;
		studioHeight.value = h;
		step = width / weeks.length;
		renderer.setSize(width, h);
		camera.right = width;
		camera.top = h;
		camera.updateProjectionMatrix();
		bars.forEach(bar => {
			bar.height = bar.ratio ? Math.max(5, h * 0.77 * bar.ratio) : 0;
			bar.mesh.geometry.dispose();
			bar.mesh.geometry = new RoundedBoxGeometry(step * 0.72, Math.max(5, bar.height), step * 0.58, 3, Math.min(1.7, step * 0.09));
		});
		schedule();
	}
	resize();
	new ResizeObserver(resize).observe(stage);
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	motion.addEventListener('change', schedule);
	const fallback = stage.firstElementChild as HTMLElement;
	renderer.domElement.addEventListener('webglcontextlost', () => {
		fallback.hidden = false;
		renderer.domElement.hidden = true;
	});
	stage.append(renderer.domElement);
	fallback.hidden = true;
	new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		schedule();
	}).observe(stage);
	return (i: number) => {
		active = i;
		schedule();
	};
}
