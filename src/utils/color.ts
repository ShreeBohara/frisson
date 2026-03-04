import * as THREE from 'three'

/**
 * Interpolate between two hex color strings in OKLAB color space
 * for perceptually uniform transitions (no muddy intermediates).
 */
/**
 * Interpolate between two hex colors in OKLAB space and return as hex string.
 */
export function lerpColorOklabHex(hexA: string, hexB: string, t: number): string {
  return `#${lerpColorOklab(hexA, hexB, t).getHexString()}`
}

export function lerpColorOklab(hexA: string, hexB: string, t: number): THREE.Color {
  const a = new THREE.Color(hexA)
  const b = new THREE.Color(hexB)

  // Convert to linear RGB
  const aLin = { r: srgbToLinear(a.r), g: srgbToLinear(a.g), b: srgbToLinear(a.b) }
  const bLin = { r: srgbToLinear(b.r), g: srgbToLinear(b.g), b: srgbToLinear(b.b) }

  // Convert to OKLAB
  const aLab = linearRgbToOklab(aLin.r, aLin.g, aLin.b)
  const bLab = linearRgbToOklab(bLin.r, bLin.g, bLin.b)

  // Interpolate in OKLAB space
  const L = aLab.L + (bLab.L - aLab.L) * t
  const A = aLab.a + (bLab.a - aLab.a) * t
  const B = aLab.b + (bLab.b - aLab.b) * t

  // Convert back to linear RGB
  const rgb = oklabToLinearRgb(L, A, B)

  // Convert to sRGB
  const result = new THREE.Color()
  result.r = linearToSrgb(rgb.r)
  result.g = linearToSrgb(rgb.g)
  result.b = linearToSrgb(rgb.b)

  return result
}

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

function linearToSrgb(c: number): number {
  c = Math.max(0, Math.min(1, c))
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055
}

function linearRgbToOklab(r: number, g: number, b: number) {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b

  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)

  return {
    L: 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_,
  }
}

function oklabToLinearRgb(L: number, a: number, b: number) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b

  const l = l_ * l_ * l_
  const m = m_ * m_ * m_
  const s = s_ * s_ * s_

  return {
    r: +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g: -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b: -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s,
  }
}
