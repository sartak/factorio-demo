// Utility functions

export const TILE_SIZE = 32;
export const CHUNK_SIZE = 16;
export const CHUNK_PIXELS = CHUNK_SIZE * TILE_SIZE;

// Direction constants
export const Direction = {
    NORTH: 0,
    EAST: 1,
    SOUTH: 2,
    WEST: 3
};

export const DirectionVectors = {
    [Direction.NORTH]: { x: 0, y: -1 },
    [Direction.EAST]: { x: 1, y: 0 },
    [Direction.SOUTH]: { x: 0, y: 1 },
    [Direction.WEST]: { x: -1, y: 0 }
};

export function rotateDirection(dir, times = 1) {
    return (dir + times) % 4;
}

export function oppositeDirection(dir) {
    return (dir + 2) % 4;
}

// Coordinate helpers
export function worldToTile(worldX, worldY) {
    return {
        x: Math.floor(worldX / TILE_SIZE),
        y: Math.floor(worldY / TILE_SIZE)
    };
}

export function tileToWorld(tileX, tileY) {
    return {
        x: tileX * TILE_SIZE,
        y: tileY * TILE_SIZE
    };
}

export function tileToChunk(tileX, tileY) {
    return {
        x: Math.floor(tileX / CHUNK_SIZE),
        y: Math.floor(tileY / CHUNK_SIZE)
    };
}

export function chunkToTile(chunkX, chunkY) {
    return {
        x: chunkX * CHUNK_SIZE,
        y: chunkY * CHUNK_SIZE
    };
}

export function localTileInChunk(tileX, tileY) {
    return {
        x: ((tileX % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE,
        y: ((tileY % CHUNK_SIZE) + CHUNK_SIZE) % CHUNK_SIZE
    };
}

// Noise functions for terrain generation
export class SimplexNoise {
    constructor(seed = Math.random()) {
        this.seed = seed;
        this.perm = new Uint8Array(512);
        this.gradP = new Array(512);

        const grad3 = [
            [1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],
            [1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],
            [0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]
        ];

        const p = new Uint8Array(256);
        for (let i = 0; i < 256; i++) p[i] = i;

        // Shuffle with seed
        let n = seed * 65536;
        for (let i = 255; i > 0; i--) {
            n = (n * 1103515245 + 12345) & 0x7fffffff;
            const j = n % (i + 1);
            [p[i], p[j]] = [p[j], p[i]];
        }

        for (let i = 0; i < 512; i++) {
            this.perm[i] = p[i & 255];
            this.gradP[i] = grad3[this.perm[i] % 12];
        }
    }

    noise2D(x, y) {
        const F2 = 0.5 * (Math.sqrt(3) - 1);
        const G2 = (3 - Math.sqrt(3)) / 6;

        let s = (x + y) * F2;
        let i = Math.floor(x + s);
        let j = Math.floor(y + s);
        let t = (i + j) * G2;
        let X0 = i - t;
        let Y0 = j - t;
        let x0 = x - X0;
        let y0 = y - Y0;

        let i1, j1;
        if (x0 > y0) { i1 = 1; j1 = 0; }
        else { i1 = 0; j1 = 1; }

        let x1 = x0 - i1 + G2;
        let y1 = y0 - j1 + G2;
        let x2 = x0 - 1 + 2 * G2;
        let y2 = y0 - 1 + 2 * G2;

        i &= 255;
        j &= 255;

        let gi0 = this.gradP[i + this.perm[j]];
        let gi1 = this.gradP[i + i1 + this.perm[j + j1]];
        let gi2 = this.gradP[i + 1 + this.perm[j + 1]];

        let n0 = 0, n1 = 0, n2 = 0;

        let t0 = 0.5 - x0*x0 - y0*y0;
        if (t0 >= 0) {
            t0 *= t0;
            n0 = t0 * t0 * (gi0[0] * x0 + gi0[1] * y0);
        }

        let t1 = 0.5 - x1*x1 - y1*y1;
        if (t1 >= 0) {
            t1 *= t1;
            n1 = t1 * t1 * (gi1[0] * x1 + gi1[1] * y1);
        }

        let t2 = 0.5 - x2*x2 - y2*y2;
        if (t2 >= 0) {
            t2 *= t2;
            n2 = t2 * t2 * (gi2[0] * x2 + gi2[1] * y2);
        }

        return 70 * (n0 + n1 + n2);
    }

    octaveNoise2D(x, y, octaves, persistence = 0.5) {
        let total = 0;
        let frequency = 1;
        let amplitude = 1;
        let maxValue = 0;

        for (let i = 0; i < octaves; i++) {
            total += this.noise2D(x * frequency, y * frequency) * amplitude;
            maxValue += amplitude;
            amplitude *= persistence;
            frequency *= 2;
        }

        return total / maxValue;
    }
}

// Random with seed
export class SeededRandom {
    constructor(seed) {
        this.seed = seed;
    }

    next() {
        this.seed = (this.seed * 1103515245 + 12345) & 0x7fffffff;
        return this.seed / 0x7fffffff;
    }

    nextInt(min, max) {
        return Math.floor(this.next() * (max - min + 1)) + min;
    }

    nextFloat(min, max) {
        return this.next() * (max - min) + min;
    }
}

// Distance functions
export function manhattanDistance(x1, y1, x2, y2) {
    return Math.abs(x2 - x1) + Math.abs(y2 - y1);
}

export function euclideanDistance(x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    return Math.sqrt(dx * dx + dy * dy);
}

// Unique ID generator
let nextId = 1;
export function generateId() {
    return nextId++;
}

// Clamp value between min and max
export function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// Linear interpolation
export function lerp(a, b, t) {
    return a + (b - a) * t;
}

// Check if rectangles overlap
export function rectsOverlap(r1, r2) {
    return r1.x < r2.x + r2.width &&
           r1.x + r1.width > r2.x &&
           r1.y < r2.y + r2.height &&
           r1.y + r1.height > r2.y;
}

// Color helpers
export function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

export function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = Math.round(x).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

export function lerpColor(color1, color2, t) {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);
    return rgbToHex(
        lerp(c1.r, c2.r, t),
        lerp(c1.g, c2.g, t),
        lerp(c1.b, c2.b, t)
    );
}
