import AppKit
let args = CommandLine.arguments
let src = NSImage(contentsOfFile: args[1])!
let rep = src.representations[0]
let W = CGFloat(rep.pixelsWide), H = CGFloat(rep.pixelsHigh)
// Lingkaran logo: kotak persegi di sisi kiri gambar
let cx = CGFloat(Double(args[3])!), cy = CGFloat(Double(args[4])!), side = CGFloat(Double(args[5])!)
let out = 1024, art = 832 // margin transparan ala ikon macOS
let bmp = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: out, pixelsHigh: out, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: bmp)
NSGraphicsContext.current?.imageInterpolation = .high
let k = src.size.width / W
let from = NSRect(x: (cx - side/2)*k, y: (H - cy - side/2)*k, width: side*k, height: side*k)
src.draw(in: NSRect(x: (out-art)/2, y: (out-art)/2, width: art, height: art), from: from, operation: .sourceOver, fraction: 1)
NSGraphicsContext.restoreGraphicsState()
try! bmp.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: args[2]))
print("ok", W, H)
