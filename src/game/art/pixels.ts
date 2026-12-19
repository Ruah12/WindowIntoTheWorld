// All coordinates are in art pixels. Each is a 2×2 square on the game canvas.
export class Pixels {
  constructor(readonly ctx: CanvasRenderingContext2D) {}

  rect(x: number, y: number, w: number, h: number, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }

  line(x: number, y: number, x2: number, y2: number, color: string) {
    const dx = x2 - x
    const dy = y2 - y
    const steps = Math.max(1, Math.abs(dx), Math.abs(dy))
    for (let i = 0; i <= steps; i++) {
      this.rect(x + dx * i / steps, y + dy * i / steps, 1, 1, color)
    }
  }

  oval(x: number, y: number, w: number, h: number, color: string) {
    for (let i = 0; i < h; i++) {
      const t = (2 * i + 1) / h - 1
      const left = Math.round((1 - Math.sqrt(1 - t * t)) * w / 2)
      this.rect(x + left, y + i, w - 2 * left, 1, color)
    }
  }

  stamp(x: number, y: number, palette: Record<string, string>, rows: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const color = palette[row.charAt(i)]
        if (color) this.rect(x + i, y + j, 1, 1, color)
      }
    })
  }
}
