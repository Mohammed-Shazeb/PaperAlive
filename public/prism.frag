
          precision highp float;
          uniform vec2 uResolution;
          uniform float uTime;
          uniform vec2 uPointer;

          float hash12(vec2 p) {
            vec3 p3 = fract(vec3(p.xyx) * 0.1031);
            p3 += dot(p3, p3.yzx + 33.33);
            return fract((p3.x + p3.y) * p3.z);
          }

          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            float a = hash12(i);
            float b = hash12(i + vec2(1.0, 0.0));
            float c = hash12(i + vec2(0.0, 1.0));
            float d = hash12(i + vec2(1.0, 1.0));
            return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
          }

          void main() {
            // Normalized coordinates: x in [0,1] left->right, y in [0,1] top->bottom
            vec2 uv = vec2(gl_FragCoord.x / uResolution.x, 1.0 - (gl_FragCoord.y / uResolution.y));
            float aspect = uResolution.x / max(1.0, uResolution.y);

            // Silky, low-frequency multi-harmonic domain warping so the light leaks breathe and flow smoothly
            float t = uTime * 0.19;
            vec2 p = uv + uPointer * 0.018;

            float n1 = vnoise(uv * 1.85 + vec2(t * 0.38, -t * 0.29)) - 0.5;
            float n2 = vnoise(uv * 1.75 + vec2(-t * 0.31, t * 0.36)) - 0.5;

            float flowX = 0.068 * sin(uv.y * 2.8 - t * 1.05)
                        + 0.044 * cos(uv.x * 2.1 + t * 0.78)
                        + 0.036 * n1;
            float flowY = 0.052 * cos(uv.x * 2.5 - t * 0.88)
                        + 0.038 * sin(uv.y * 2.1 + t * 0.72)
                        + 0.032 * n2;

            p += vec2(flowX, flowY);

            // 1. Deep velvety obsidian-black background (#030406)
            vec3 col = vec3(0.012, 0.015, 0.022);

            // 2. Upper-left soft prism aura: royal indigo-violet (#282176) -> dark petrol-teal (#13394A)
            vec2 ulIndigoCenter = vec2(0.11 + 0.024 * sin(t * 0.85), 0.22 + 0.032 * cos(t * 0.72));
            float dULIndigo = length((p - ulIndigoCenter) * vec2(aspect * 1.22, 0.72));
            col += vec3(0.157, 0.129, 0.463) * exp(-dULIndigo * dULIndigo * 13.5) * 0.88;

            vec2 ulTealCenter = vec2(0.19 + 0.022 * cos(t * 0.78), 0.28 + 0.030 * sin(t * 0.82));
            float dULTeal = length((p - ulTealCenter) * vec2(aspect * 1.32, 0.68));
            col += vec3(0.075, 0.224, 0.290) * exp(-dULTeal * dULTeal * 15.0) * 0.86;

            // Subtle whisper of violet-blue near the bottom-left edge
            vec2 blVioletCenter = vec2(0.025 + 0.016 * sin(t * 0.68), 0.94 + 0.018 * cos(t * 0.84));
            float dBL = length((p - blVioletCenter) * vec2(aspect, 0.88));
            col += vec3(0.220, 0.227, 0.478) * exp(-dBL * dBL * 15.5) * 0.82;

            // 3. Sweeping upper-center curved light-leak plume
            // Curves from upper-center-right (~0.62 at y=0) leftward through (~0.43 at y=0.45) to (~0.47 at y=0.88)
            float spineX = 0.62 - 0.39 * p.y + 0.25 * p.y * p.y
                         + 0.048 * sin(p.y * 3.9 - t * 1.12)
                         + 0.028 * cos(t * 0.84);
            float dx = (p.x - spineX) * min(aspect, 1.55);

            // Plume swells softly in the upper-mid apricot/rose bloom and tapers toward the sapphire base
            float width = mix(0.215, 0.112, smoothstep(0.14, 0.88, p.y));
            float envY = smoothstep(-0.08, 0.11, p.y) * (1.0 - smoothstep(0.68, 0.96, p.y));
            float coreGauss = exp(-(dx * dx) / (2.0 * width * width)) * envY;

            // Warm apricot-peach (#E8A994 / #ECBA9F) -> dusty rose-mauve (#C87E99) -> deep sapphire-indigo (#1A2968)
            vec3 cApricot  = vec3(0.918, 0.695, 0.602);
            vec3 cRose     = vec3(0.784, 0.494, 0.600);
            vec3 cSapphire = vec3(0.102, 0.161, 0.408);

            vec3 plumeColor = mix(cApricot, cRose, smoothstep(0.16, 0.56, p.y));
            plumeColor = mix(plumeColor, cSapphire, smoothstep(0.55, 0.87, p.y));

            // Left curved boundary: vivid cerulean-cobalt spectral band (#3E80C6 -> #223B89)
            float leftRimOffset = dx + width * 0.82;
            float leftRimMask = exp(-(leftRimOffset * leftRimOffset) / (2.0 * 0.048 * 0.048))
                              * smoothstep(0.10, 0.25, p.y)
                              * (1.0 - smoothstep(0.65, 0.88, p.y));
            vec3 cCerulean = mix(vec3(0.243, 0.502, 0.776), vec3(0.133, 0.231, 0.537), smoothstep(0.26, 0.74, p.y));

            // Upper-right shoulder: soft icy teal-mint dispersion rim (#84B8BC)
            float rightRimOffset = dx - width * 0.92;
            float rightRimMask = exp(-(rightRimOffset * rightRimOffset) / (2.0 * 0.036 * 0.036))
                               * smoothstep(-0.04, 0.08, p.y)
                               * (1.0 - smoothstep(0.26, 0.45, p.y));
            vec3 cMintCyan = vec3(0.518, 0.722, 0.737);

            col += plumeColor * coreGauss * 0.97;
            col += cCerulean * leftRimMask * 0.74;
            col += cMintCyan * rightRimMask * 0.66;

            // 4. Bottom-right curved light-leak lobe separated by the dark diagonal obsidian valley
            float brEdge = 1.18 - 0.54 * p.y + 0.040 * sin(p.y * 3.6 + t * 0.96);
            float dBR = (p.x - brEdge) * min(aspect, 1.45);
            float brEnvY = smoothstep(0.28, 0.54, p.y);

            // Soft lavender-orchid upper rim (#9E6EB9)
            float lavenderRim = exp(-(dBR * dBR) / (2.0 * 0.054 * 0.054)) * brEnvY;
            vec3 cLavender = vec3(0.620, 0.431, 0.725);

            // Muted periwinkle-blue mid-band (#5A73AC) warming into peach-sand (#E7B79E) toward bottom-right
            float brInterior = smoothstep(-0.04, 0.26, dBR) * brEnvY;
            float cornerWarmth = smoothstep(0.60, 0.95, p.y) * smoothstep(0.70, 0.98, p.x);
            vec3 cPeriwinkle = vec3(0.353, 0.451, 0.675);
            vec3 cPeachSand  = vec3(0.906, 0.718, 0.620);
            vec3 brBodyColor = mix(cPeriwinkle, cPeachSand, cornerWarmth);

            col += cLavender * lavenderRim * 0.78;
            col += brBodyColor * brInterior * 0.92;

            // Smooth diagonal obsidian shadow canyon between upper-center plume and bottom-right lobe
            float valleyDist = abs((p.x - (0.80 - 0.34 * p.y + 0.025 * sin(t * 0.8))) * min(aspect, 1.4));
            float valleyCarve = mix(0.20, 1.0, smoothstep(0.02, 0.14, valleyDist));
            col *= valleyCarve;

            // Soft outer-edge obsidian framing
            float edgeDark = smoothstep(0.0, 0.08, uv.x) * (1.0 - smoothstep(0.94, 1.0, uv.y) * 0.20);
            col *= mix(0.65, 1.0, edgeDark);

            // 5. Authentic 35mm photographic film grain modulated by local light-leak luminance
            float luma = dot(col, vec3(0.299, 0.587, 0.114));
            float grainTick = floor(uTime * 18.0);
            float fineGrain = hash12(gl_FragCoord.xy + fract(grainTick * 0.137) * 251.0) - 0.5;
            float medGrain  = vnoise(gl_FragCoord.xy * 0.52 + fract(grainTick * 0.091) * 173.0) - 0.5;
            float grainStrength = 0.022 + 0.165 * smoothstep(0.015, 0.36, luma);
            col += vec3((fineGrain * 0.74 + medGrain * 0.26) * grainStrength);

            col = clamp(col, 0.0, 1.0);
            gl_FragColor = vec4(col, 1.0);
          }
        
