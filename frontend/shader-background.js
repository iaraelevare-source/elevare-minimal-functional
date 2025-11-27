// Shader Background para Elevare - Clean e Adaptado
class ShaderBackground {
    constructor() {
        this.canvas = null;
        this.gl = null;
        this.shaderProgram = null;
        this.animationId = null;
        this.startTime = Date.now();
        
        this.init();
    }

    init() {
        this.createCanvas();
        this.setupWebGL();
        this.createShaderProgram();
        this.setupBuffers();
        this.startAnimation();
        this.bindEvents();
    }

    createCanvas() {
        this.canvas = document.createElement('canvas');
        this.canvas.className = 'fixed top-0 left-0 w-full h-full -z-10 pointer-events-none';
        this.canvas.style.opacity = '0.3'; // Mais sutil para não competir com o conteúdo
        document.body.appendChild(this.canvas);
    }

    setupWebGL() {
        this.gl = this.canvas.getContext('webgl') || this.canvas.getContext('experimental-webgl');
        
        if (!this.gl) {
            console.warn('WebGL não suportado, usando fallback CSS');
            this.setupFallback();
            return false;
        }
        
        return true;
    }

    setupFallback() {
        // Fallback CSS gradient caso WebGL não seja suportado
        document.body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        document.body.style.minHeight = '100vh';
    }

    createShaderProgram() {
        if (!this.gl) return;

        const vertexShaderSource = `
            attribute vec4 aVertexPosition;
            void main() {
                gl_Position = aVertexPosition;
            }
        `;

        const fragmentShaderSource = `
            precision highp float;
            uniform vec2 iResolution;
            uniform float iTime;

            // Cores do Elevare adaptadas
            const vec4 colorPrimary = vec4(0.4, 0.5, 0.9, 1.0);    // #667eea
            const vec4 colorSecondary = vec4(0.46, 0.3, 0.64, 1.0); // #764ba2
            const vec4 colorLavender = vec4(0.78, 0.82, 1.0, 1.0);  // #C7D2FF
            const vec4 colorMint = vec4(0.88, 0.97, 0.94, 1.0);     // #dff7ef

            // Parâmetros do shader suaves
            const float speed = 0.1;
            const float waveFrequency = 0.3;
            const float waveAmplitude = 0.5;

            // Função para criar ondas suaves
            float wave(vec2 uv, float time) {
                float wave1 = sin(uv.x * waveFrequency + time * speed) * waveAmplitude;
                float wave2 = cos(uv.y * waveFrequency * 0.7 + time * speed * 1.3) * waveAmplitude * 0.5;
                return wave1 + wave2;
            }

            // Função de ruído suave
            float noise(vec2 uv) {
                return fract(sin(dot(uv, vec2(12.9898, 78.233))) * 43758.5453);
            }

            // Gradiente suave entre cores
            vec4 gradient(vec2 uv) {
                float t = uv.x * 0.5 + 0.5;
                t += wave(uv, iTime) * 0.1;
                t = smoothstep(0.0, 1.0, t);
                
                vec4 color1 = mix(colorPrimary, colorLavender, sin(iTime * 0.05) * 0.3 + 0.7);
                vec4 color2 = mix(colorSecondary, colorMint, cos(iTime * 0.03) * 0.2 + 0.8);
                
                return mix(color1, color2, t);
            }

            void main() {
                vec2 uv = gl_FragCoord.xy / iResolution.xy;
                
                // Aplicar distorção sutil
                vec2 distortedUV = uv;
                distortedUV.x += wave(uv, iTime) * 0.02;
                distortedUV.y += wave(uv * 0.8, iTime * 1.2) * 0.01;
                
                // Criar padrão orgânico
                float pattern = noise(distortedUV * 3.0 + iTime * 0.01);
                pattern = smoothstep(0.3, 0.7, pattern);
                
                // Aplicar gradiente base
                vec4 color = gradient(distortedUV);
                
                // Adicionar variações sutis
                color.rgb += pattern * 0.1;
                color.rgb += wave(distortedUV, iTime * 0.5) * 0.05;
                
                // Suavizar bordas
                float vignette = 1.0 - smoothstep(0.0, 0.8, length(uv - 0.5) * 1.5);
                color.rgb *= vignette;
                
                // Manter opacidade baixa para não competir com conteúdo
                color.a = 0.4;
                
                gl_FragColor = color;
            }
        `;

        const vertexShader = this.createShader(this.gl.VERTEX_SHADER, vertexShaderSource);
        const fragmentShader = this.createShader(this.gl.FRAGMENT_SHADER, fragmentShaderSource);

        if (!vertexShader || !fragmentShader) {
            this.setupFallback();
            return;
        }

        this.shaderProgram = this.gl.createProgram();
        this.gl.attachShader(this.shaderProgram, vertexShader);
        this.gl.attachShader(this.shaderProgram, fragmentShader);
        this.gl.linkProgram(this.shaderProgram);

        if (!this.gl.getProgramParameter(this.shaderProgram, this.gl.LINK_STATUS)) {
            console.error('Erro ao linkar shader program:', this.gl.getProgramInfoLog(this.shaderProgram));
            this.setupFallback();
            return;
        }

        // Get attribute and uniform locations
        this.programInfo = {
            attribLocations: {
                vertexPosition: this.gl.getAttribLocation(this.shaderProgram, 'aVertexPosition'),
            },
            uniformLocations: {
                resolution: this.gl.getUniformLocation(this.shaderProgram, 'iResolution'),
                time: this.gl.getUniformLocation(this.shaderProgram, 'iTime'),
            },
        };
    }

    createShader(type, source) {
        const shader = this.gl.createShader(type);
        this.gl.shaderSource(shader, source);
        this.gl.compileShader(shader);

        if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
            console.error('Erro ao compilar shader:', this.gl.getShaderInfoLog(shader));
            this.gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    setupBuffers() {
        if (!this.gl) return;

        // Create a buffer for the square vertices
        const positionBuffer = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, positionBuffer);

        // Define a square that covers the entire canvas
        const positions = [
            -1.0, -1.0,
             1.0, -1.0,
            -1.0,  1.0,
             1.0,  1.0,
        ];

        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(positions), this.gl.STATIC_DRAW);
        this.positionBuffer = positionBuffer;
    }

    startAnimation() {
        if (!this.gl) return;

        const render = () => {
            const currentTime = (Date.now() - this.startTime) / 1000;

            // Clear the canvas
            this.gl.clearColor(0.0, 0.0, 0.0, 0.0);
            this.gl.clear(this.gl.COLOR_BUFFER_BIT);

            // Use the shader program
            this.gl.useProgram(this.shaderProgram);

            // Set uniforms
            this.gl.uniform2f(this.programInfo.uniformLocations.resolution, this.canvas.width, this.canvas.height);
            this.gl.uniform1f(this.programInfo.uniformLocations.time, currentTime);

            // Bind the position buffer
            this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.positionBuffer);
            this.gl.vertexAttribPointer(
                this.programInfo.attribLocations.vertexPosition,
                2, // 2 components per vertex
                this.gl.FLOAT,
                false,
                0,
                0
            );
            this.gl.enableVertexAttribArray(this.programInfo.attribLocations.vertexPosition);

            // Draw the square
            this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4);

            this.animationId = requestAnimationFrame(render);
        };

        this.animationId = requestAnimationFrame(render);
    }

    bindEvents() {
        // Handle window resize
        const handleResize = () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
            if (this.gl) {
                this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
            }
        };

        window.addEventListener('resize', handleResize);
        handleResize(); // Initial sizing

        // Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            this.destroy();
        });
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        if (this.canvas && this.canvas.parentNode) {
            this.canvas.parentNode.removeChild(this.canvas);
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit to ensure the page is fully loaded
    setTimeout(() => {
        new ShaderBackground();
    }, 500);
});