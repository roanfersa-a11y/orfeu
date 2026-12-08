import AppKit
import Foundation

let width = 960
let height = 540

let paper = color(0x101010)
let panel = color(0x181818)
let surface = color(0x232323)
let ink = color(0xF5F4F2)
let muted = color(0xA4A39F)
let line = color(0x333331)
let accent = color(0xFB5729)

let titleFont = NSFont.systemFont(ofSize: 22, weight: .semibold)
let bodyFont = NSFont.systemFont(ofSize: 15, weight: .regular)
let smallFont = NSFont.systemFont(ofSize: 13, weight: .medium)
let monoFont = NSFont.monospacedSystemFont(ofSize: 13, weight: .regular)

struct Note { let grau: String; let duracao: String }
struct Bar { let indice: Int; let acorde: String; let melodia: [Note] }

let bars = [
  Bar(indice: 1, acorde: "C", melodia: [Note(grau: "C4", duracao: "semínima"), Note(grau: "E4", duracao: "semínima"), Note(grau: "G4", duracao: "mínima")]),
  Bar(indice: 2, acorde: "Am", melodia: [Note(grau: "A4", duracao: "semínima"), Note(grau: "G4", duracao: "semínima"), Note(grau: "E4", duracao: "mínima")]),
  Bar(indice: 3, acorde: "F", melodia: [Note(grau: "F4", duracao: "mínima"), Note(grau: "G4", duracao: "semínima"), Note(grau: "A4", duracao: "semínima")]),
  Bar(indice: 4, acorde: "G", melodia: [Note(grau: "B4", duracao: "semínima"), Note(grau: "G4", duracao: "semínima"), Note(grau: "C5", duracao: "mínima")]),
]

func color(_ hex: UInt32, _ alpha: CGFloat = 1) -> NSColor {
  NSColor(srgbRed: CGFloat((hex >> 16) & 0xff) / 255, green: CGFloat((hex >> 8) & 0xff) / 255, blue: CGFloat(hex & 0xff) / 255, alpha: alpha)
}

func clamp(_ value: CGFloat) -> CGFloat { min(1, max(0, value)) }

func rect(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> NSRect {
  NSRect(x: x, y: CGFloat(height) - y - h, width: w, height: h)
}

func roundRect(_ r: NSRect, _ radius: CGFloat, _ fill: NSColor, _ stroke: NSColor? = nil) {
  let path = NSBezierPath(roundedRect: r, xRadius: radius, yRadius: radius)
  fill.setFill()
  path.fill()
  if let stroke {
    stroke.setStroke()
    path.lineWidth = 1
    path.stroke()
  }
}

func text(_ value: String, _ r: NSRect, _ font: NSFont, _ fill: NSColor, _ align: NSTextAlignment = .left) {
  let style = NSMutableParagraphStyle()
  style.alignment = align
  style.lineBreakMode = .byTruncatingTail
  value.draw(in: r, withAttributes: [.font: font, .foregroundColor: fill, .paragraphStyle: style])
}

func button(_ label: String, _ r: NSRect, _ on: Bool) {
  roundRect(r, 16, on ? accent : surface, on ? nil : line)
  text(label, r.insetBy(dx: 0, dy: 7), smallFont, on ? .white : ink, .center)
}

func frameImage(_ draw: () -> Void) -> NSBitmapImageRep {
  let space = CGColorSpaceCreateDeviceRGB()
  guard let ctx = CGContext(
    data: nil,
    width: width,
    height: height,
    bitsPerComponent: 8,
    bytesPerRow: 0,
    space: space,
    bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue
  ) else {
    fputs("sem contexto\n", stderr)
    exit(1)
  }
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
  paper.setFill()
  NSRect(x: 0, y: 0, width: width, height: height).fill()
  draw()
  NSGraphicsContext.restoreGraphicsState()
  guard let image = ctx.makeImage() else {
    fputs("sem imagem\n", stderr)
    exit(1)
  }
  return NSBitmapImageRep(cgImage: image)
}

func savePNG(_ rep: NSBitmapImageRep, _ path: String) {
  guard let png = rep.representation(using: .png, properties: [:]) else {
    fputs("falha ao gravar \(path)\n", stderr)
    exit(1)
  }
  try! png.write(to: URL(fileURLWithPath: path))
}

func shell(_ arguments: [String]) {
  let task = Process()
  task.executableURL = URL(fileURLWithPath: "/usr/bin/env")
  task.arguments = arguments
  try! task.run()
  task.waitUntilExit()
  if task.terminationStatus != 0 { exit(task.terminationStatus) }
}

func oficina(frame: Int) -> NSBitmapImageRep {
  let highlighted = min(3, max(0, (frame - 8) / 9))
  let showHighlight = frame >= 8
  let recording = clamp(CGFloat(frame - 42) / 12)
  let gain = frame < 58 ? 0 : min(8, (frame - 58) / 2)
  return frameImage {
    paper.setFill()
    NSRect(x: 0, y: 0, width: width, height: height).fill()
    text("Peças", rect(28, 18, 80, 18), smallFont, muted)
    text("Manhã na oficina", rect(28, 36, 360, 30), titleFont, ink)
    text("4/4  ·  92", rect(760, 40, 172, 22), bodyFont, muted, .right)

    let divider = rect(0, 78, CGFloat(width), 1)
    line.setFill()
    divider.fill()

    for (index, bar) in bars.enumerated() {
      let y = 96 + CGFloat(index) * 78
      let active = showHighlight && index == highlighted
      let card = rect(28, y, 620, 70)
      roundRect(card, 10, active ? color(0x2A1814) : panel, active ? accent : line)
      text("Compasso \(bar.indice)", rect(44, y + 10, 180, 18), smallFont, ink)
      text("Dó  ·  \(bar.acorde)", rect(430, y + 10, 200, 18), smallFont, muted, .right)
      let melody = bar.melodia.map { "\($0.grau) \($0.duracao)" }.joined(separator: "   ·   ")
      text(melody, rect(44, y + 36, 580, 22), monoFont, active ? ink : muted)
    }

    text("Tomadas", rect(672, 96, 250, 18), smallFont, ink)
    let first = rect(672, 122, 260, 64)
    roundRect(first, 10, panel, line)
    text("Piano de exemplo", rect(686, 132, 230, 20), bodyFont, ink)
    text("importação  ·  compassos 1–4", rect(686, 156, 230, 18), smallFont, muted)

    if recording > 0 {
      let second = rect(672, 196, 260, 64)
      roundRect(second, 10, panel, color(0xFB5729, recording))
      text("Gravação", rect(686, 206, 230, 20), bodyFont, color(0xF5F4F2, recording))
      text("gravação  ·  compassos 1–4", rect(686, 230, 230, 18), smallFont, color(0xA4A39F, recording))
    }

    let actionsY: CGFloat = recording > 0.4 ? 276 : 204
    button("Gerar", rect(672, actionsY, 80, 32), false)
    button("Transcrever", rect(760, actionsY, 100, 32), false)
    button("Separar", rect(868, actionsY, 64, 32), false)

    let mixTop = rect(0, 456, CGFloat(width), 1)
    line.setFill()
    mixTop.fill()
    text("Mixagem", rect(28, 468, 120, 18), smallFont, ink)
    text("Piano de exemplo", rect(28, 498, 180, 20), bodyFont, ink)
    let track = rect(230, 506, 520, 6)
    roundRect(track, 3, surface)
    let traveled = 520 * (CGFloat(12 + gain) / 36)
    roundRect(rect(230, 506, traveled, 6), 3, accent)
    let knob = rect(222 + traveled, 498, 18, 18)
    roundRect(knob, 9, accent)
    text(gain == 0 ? "0 dB" : "−\(gain) dB", rect(770, 496, 80, 22), bodyFont, muted)

    if recording > 0.2 {
      text("Gravação", rect(28, 522, 180, 16), smallFont, color(0xA4A39F, recording))
    }
  }
}

func fila(frame: Int) -> NSBitmapImageRep {
  let steps = ["Gerar", "Transcrever", "Separar"]
  let takes = ["Piano de exemplo", "Geração", "Melodia e acordes", "Voz isolada"]
  let origins = ["importação", "geração", "importação", "stem"]
  let phase = min(3, frame / 16)
  return frameImage {
    paper.setFill()
    NSRect(x: 0, y: 0, width: width, height: height).fill()
    text("Oficina", rect(28, 22, 200, 18), smallFont, muted)
    text("Uma ação, uma tomada", rect(28, 42, 500, 30), titleFont, ink)
    text("A fila não mostra endereço de motor.", rect(560, 48, 372, 22), bodyFont, muted, .right)

    for (index, label) in steps.enumerated() {
      let on = index < phase
      let pressed = index == phase - 1 && frame % 16 < 10
      button(label, rect(28 + CGFloat(index) * 150, 100, 136, 40), on || pressed)
    }

    text("Tomadas da peça", rect(28, 168, 300, 20), smallFont, muted)
    for index in 0...phase {
      let y = 198 + CGFloat(index) * 72
      let appear = index < phase ? 1 : clamp(CGFloat(frame % 16) / 8)
      let card = rect(28, y, 904, 62)
      roundRect(card, 10, panel, index == phase ? color(0xFB5729, appear) : line)
      text(takes[index], rect(46, y + 10, 500, 22), bodyFont, color(0xF5F4F2, appear))
      text("\(origins[index])  ·  compassos 1–4", rect(46, y + 34, 400, 18), smallFont, color(0xA4A39F, appear))
      text(index == 0 ? "já estava na peça" : "entrou pela fila", rect(700, y + 20, 210, 22), smallFont, color(0xA4A39F, appear), .right)
    }
  }
}

let root = URL(fileURLWithPath: CommandLine.arguments[1])
let frames = root.appendingPathComponent("frames")
try? FileManager.default.removeItem(at: frames)
try! FileManager.default.createDirectory(at: frames, withIntermediateDirectories: true)

func render(_ name: String, _ count: Int, _ draw: (Int) -> NSBitmapImageRep) {
  let dir = frames.appendingPathComponent(name)
  try! FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
  for index in 0..<count {
    savePNG(draw(index), dir.appendingPathComponent(String(format: "%03d.png", index)).path)
  }
  let gif = root.appendingPathComponent("\(name).gif")
  let palette = dir.appendingPathComponent("palette.png")
  let pattern = dir.appendingPathComponent("%03d.png").path
  shell(["ffmpeg", "-y", "-framerate", "12", "-i", pattern, "-vf", "palettegen=max_colors=48:stats_mode=diff", "-update", "1", palette.path])
  shell(["ffmpeg", "-y", "-framerate", "12", "-i", pattern, "-i", palette.path, "-lavfi", "paletteuse=dither=bayer:bayer_scale=2", gif.path])
}

render("oficina", 78, oficina)
render("fila", 64, fila)
try? FileManager.default.removeItem(at: frames)
print("pronto")
