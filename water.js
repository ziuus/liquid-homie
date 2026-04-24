import * as THREE from './three.js?v=1';

/**
 * liquid.js - True WebGL Fluid Ripple Effect
 * Using Three.js to create a high-performance interactive displacement map.
 */

class LiquidEngine {
    constructor() {
        this.canvas = document.getElementById("water-ripples");
        if (!this.canvas) return;

        this.scene = new THREE.Scene();
        this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            alpha: true,
            antialias: true
        });

        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Shader for the ripple simulation
        this.initShader();
        this.initEvents();
        this.animate();
    }

    initShader() {
        const geometry = new THREE.PlaneGeometry(2, 2);
        
        this.uniforms = {
            uTime: { value: 0 },
            uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
            uMouse: { value: new THREE.Vector2(0.5, 0.5) },
            uRippleCenter: { value: new THREE.Vector2(0, 0) },
            uRippleStrength: { value: 0.0 },
        };

        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            uniform float uTime;
            uniform vec2 uResolution;
            uniform vec2 uMouse;
            uniform vec2 uRippleCenter;
            uniform float uRippleStrength;
            varying vec2 vUv;

            void main() {
                vec2 uv = vUv;
                vec2 mouse = uRippleCenter;
                
                // Calculate distance from ripple center
                float dist = distance(uv * uResolution / uResolution.y, mouse * uResolution / uResolution.y);
                
                // Create ripple wave
                float ripple = sin(dist * 20.0 - uTime * 5.0) * exp(-dist * 4.0) * uRippleStrength;
                
                // Output displacement as color (for debugging or direct use)
                // For a true displacement, we'd use this as a texture, 
                // but here we just want a visual "liquid" feel.
                
                vec3 color = vec3(0.5 + 0.5 * ripple);
                gl_FragColor = vec4(color, ripple * 0.5);
            }
        `;

        this.material = new THREE.ShaderMaterial({
            uniforms: this.uniforms,
            vertexShader,
            fragmentShader,
            transparent: true,
            blending: THREE.AdditiveBlending
        });

        const mesh = new THREE.Mesh(geometry, this.material);
        this.scene.add(mesh);
    }

    initEvents() {
        window.addEventListener('resize', () => {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
        });

        let rippleAnim = null;
        window.addEventListener('mousemove', (e) => {
            const x = e.clientX / window.innerWidth;
            const y = 1.0 - (e.clientY / window.innerHeight);
            
            this.uniforms.uRippleCenter.value.set(x, y);
            this.uniforms.uRippleStrength.value = 0.8;
            
            if (rippleAnim) rippleAnim.kill();
            rippleAnim = gsap.to(this.uniforms.uRippleStrength, {
                value: 0,
                duration: 2,
                ease: "power2.out"
            });
        });
    }

    animate() {
        if (!document.hidden) {
            this.uniforms.uTime.value += 0.05;
            this.renderer.render(this.scene, this.camera);
        }
        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Check settings for ripples
    const savedSettings = localStorage.getItem("liquid-homie-settings");
    const settings = savedSettings ? JSON.parse(savedSettings) : { waterRipples: "enabled" };
    
    if (settings.waterRipples !== "disabled") {
        new LiquidEngine();
    }
});
