import coverFrag from '../shaders/coverTactical.frag'
import { hashInt } from '../utils/math'

interface CoverColors {
  bg: [number, number, number]
  red: [number, number, number]
  orange: [number, number, number]
  gold: [number, number, number]
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

function hexToRgb01(hex: string, fallback: [number, number, number]): [number, number, number] {
  const clean = hex.trim().replace('#', '')
  if (clean.length !== 6) return fallback
  const n = Number.parseInt(clean, 16)
  if (Number.isNaN(n)) return fallback
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function getThemeColors(isLight: boolean): CoverColors {
  if (isLight) {
    return {
      bg: hexToRgb01('#f3efea', [0.95, 0.94, 0.92]),
      red: hexToRgb01('#c91f25', [0.79, 0.12, 0.15]),
      orange: hexToRgb01('#d94e07', [0.85, 0.31, 0.03]),
      gold: hexToRgb01('#b57000', [0.71, 0.44, 0.0]),
    }
  }
  return {
    bg: hexToRgb01('#110d13', [0.067, 0.05, 0.075]),
    red: hexToRgb01('#e62e2d', [0.9, 0.18, 0.18]),
    orange: hexToRgb01('#ff6b1a', [1.0, 0.42, 0.1]),
    gold: hexToRgb01('#ffb020', [1.0, 0.69, 0.125]),
  }
}

class TacticalCoverRenderer {
  private canvas: HTMLCanvasElement | null = null
  private gl: WebGLRenderingContext | null = null
  private program: WebGLProgram | null = null
  private failed = false
  private cache = new Map<string, string>()

  private ensureInit(): boolean {
    if (this.failed || typeof document === 'undefined') return false
    if (this.gl && this.program) return true

    try {
      const canvas = document.createElement('canvas')
      canvas.width = 640
      canvas.height = 360
      const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false })
      if (!gl) {
        this.failed = true
        return false
      }

      const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, coverFrag)
      if (!vs || !fs) {
        this.failed = true
        return false
      }

      const program = gl.createProgram()
      if (!program) {
        this.failed = true
        return false
      }
      gl.attachShader(program, vs)
      gl.attachShader(program, fs)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        this.failed = true
        return false
      }

      const buffer = gl.createBuffer()
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      )

      const loc = gl.getAttribLocation(program, 'aPos')
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

      this.canvas = canvas
      this.gl = gl
      this.program = program
      return true
    } catch {
      this.failed = true
      return false
    }
  }

  private compileShader(
    gl: WebGLRenderingContext,
    type: number,
    src: string,
  ): WebGLShader | null {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      return null
    }
    return shader
  }

  render(seed: number, topicId: number, isLight: boolean): string | null {
    const key = `${seed}-${topicId}-${isLight ? 'L' : 'D'}`
    const cached = this.cache.get(key)
    if (cached) return cached

    if (!this.ensureInit() || !this.gl || !this.program || !this.canvas) {
      return null
    }

    const gl = this.gl
    const program = this.program
    const colors = getThemeColors(isLight)

    gl.viewport(0, 0, this.canvas.width, this.canvas.height)
    gl.useProgram(program)

    gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), this.canvas.width, this.canvas.height)
    gl.uniform1f(gl.getUniformLocation(program, 'uSeed'), (hashInt(seed) % 10000) / 100)
    gl.uniform1f(gl.getUniformLocation(program, 'uTopic'), (hashInt(topicId + 17) % 10000) / 100)
    gl.uniform1f(gl.getUniformLocation(program, 'uThemeMix'), isLight ? 1.0 : 0.0)
    gl.uniform3fv(gl.getUniformLocation(program, 'uColorBg'), colors.bg)
    gl.uniform3fv(gl.getUniformLocation(program, 'uColorRed'), colors.red)
    gl.uniform3fv(gl.getUniformLocation(program, 'uColorOrange'), colors.orange)
    gl.uniform3fv(gl.getUniformLocation(program, 'uColorGold'), colors.gold)

    gl.drawArrays(gl.TRIANGLES, 0, 6)

    const url = this.canvas.toDataURL('image/webp', 0.86)
    if (this.cache.size > 160) {
      const oldest = this.cache.keys().next().value
      if (oldest) this.cache.delete(oldest)
    }
    this.cache.set(key, url)
    return url
  }
}

export const tacticalCoverRenderer = new TacticalCoverRenderer()
