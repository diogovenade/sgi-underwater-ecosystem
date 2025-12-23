const fishSkinVertexShader = `
    #include <skinning_pars_vertex>
    
    varying vec3 vLocalPos;

    void main() {
        vLocalPos = position;

        vec3 transformed = vec3( position );
        #include <skinbase_vertex>

        #include <skinning_vertex>

        vec4 mvPosition = modelViewMatrix * vec4( transformed, 1.0 );
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const fishSkinFragmentShader = `
    uniform vec3 skinTone;
    uniform vec3 accentColor;
    uniform float patternScale;
    uniform int perm[256];

    varying vec3 vLocalPos;

    // Gradient hash function
    vec3 grad3(int hash) {
        int h = hash & 15;
        vec3 grad = vec3(
            (h < 8) ? 1.0 : 0.0,
            (h < 4) ? 1.0 : ((h == 12 || h == 14) ? 1.0 : 0.0),
            (h == 0 || h == 2 || h == 4 || h == 6 || h == 8 || h == 10 || h == 12 || h == 14) ? 1.0 : 0.0
        );
        return grad * 2.0 - 1.0;
    }

    int permute(int x) {
        return perm[x & 255];
    }

    float perlinNoise(vec3 p) {
        vec3 Pi = floor(p);
        vec3 Pf = fract(p);

        int xi = int(Pi.x) & 255;
        int yi = int(Pi.y) & 255;
        int zi = int(Pi.z) & 255;

        int aaa = permute(xi + permute(yi + permute(zi)));
        int aba = permute(xi + permute(yi + 1 + permute(zi)));
        int aab = permute(xi + permute(yi + permute(zi + 1)));
        int abb = permute(xi + permute(yi + 1 + permute(zi + 1)));
        int baa = permute(xi + 1 + permute(yi + permute(zi)));
        int bba = permute(xi + 1 + permute(yi + 1 + permute(zi)));
        int bab = permute(xi + 1 + permute(yi + permute(zi + 1)));
        int bbb = permute(xi + 1 + permute(yi + 1 + permute(zi + 1)));

        float n000 = dot(grad3(aaa), Pf);
        float n100 = dot(grad3(baa), Pf - vec3(1.0, 0.0, 0.0));
        float n010 = dot(grad3(aba), Pf - vec3(0.0, 1.0, 0.0));
        float n110 = dot(grad3(bba), Pf - vec3(1.0, 1.0, 0.0));
        float n001 = dot(grad3(aab), Pf - vec3(0.0, 0.0, 1.0));
        float n101 = dot(grad3(bab), Pf - vec3(1.0, 0.0, 1.0));
        float n011 = dot(grad3(abb), Pf - vec3(0.0, 1.0, 1.0));
        float n111 = dot(grad3(bbb), Pf - vec3(1.0, 1.0, 1.0));

        vec3 fade_xyz = Pf * Pf * Pf * (Pf * (Pf * 6.0 - 15.0) + 10.0);

        float nxy0 = mix(mix(n000, n100, fade_xyz.x), mix(n010, n110, fade_xyz.x), fade_xyz.y);
        float nxy1 = mix(mix(n001, n101, fade_xyz.x), mix(n011, n111, fade_xyz.x), fade_xyz.y);
        float nxyz = mix(nxy0, nxy1, fade_xyz.z);

        return 0.5 + 0.5 * nxyz; // Normalize to [0,1]
    }

    void main() {
        float noise = perlinNoise(vLocalPos * patternScale);
        vec3 color = mix(skinTone, accentColor, noise);
        gl_FragColor = vec4(color, 1.0);
    }
`;

export { fishSkinVertexShader, fishSkinFragmentShader };
