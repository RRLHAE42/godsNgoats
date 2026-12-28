import UIKit

/// The whole phone as one stick: it appears under the thumb wherever the thumb lands.
/// AI assumptions: every size here, and that running needs a push past the ring, since running scares the goats.
final class JoystickView: UIView {
    var steer: ((CGVector) -> Void)?

    static let ring: CGFloat = 84          // walking: up to the ring
    static let runAt: CGFloat = 1.18       // running: this far past it
    static let trail: CGFloat = 1.45       // further than this, the stick follows the thumb, so turning back is quick
    static let still: CGFloat = 0.14       // a thumb resting near the middle stands still

    private let base = CAShapeLayer(), knob = CALayer(), knobRim = CAShapeLayer(), art = CALayer()

    /// The shepherd on the stick, from the level's own art. A god without that picture gets a plain gold stick.
    var god: God? { didSet {
        guard god != oldValue else { return }
        art.contents = god.flatMap { $0.knob.isEmpty ? nil : UIImage(contentsOfFile: God.folder.appendingPathComponent($0.knob).path)?.cgImage }
    } }
    private var thumb: UITouch?, middle = CGPoint.zero, running = false
    private let tick = UIImpactFeedbackGenerator(style: .light)

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = .clear
        isMultipleTouchEnabled = false
        let r = Self.ring
        base.path = UIBezierPath(ovalIn: CGRect(x: -r, y: -r, width: 2 * r, height: 2 * r)).cgPath
        base.fillColor = UIColor.black.withAlphaComponent(0.22).cgColor
        base.lineWidth = 4
        knobRim.path = UIBezierPath(ovalIn: CGRect(x: -38, y: -38, width: 76, height: 76)).cgPath
        knobRim.fillColor = Look.gold.cgColor
        knobRim.strokeColor = Look.line.cgColor
        knobRim.lineWidth = 4
        knob.addSublayer(knobRim)
        art.contentsGravity = .resizeAspect
        art.frame = CGRect(x: -26, y: -30, width: 52, height: 60)
        knob.addSublayer(art)
        layer.addSublayer(base); layer.addSublayer(knob)
        isAccessibilityElement = true
        accessibilityLabel = "Joystick"
        accessibilityHint = "Slide your thumb anywhere to walk. Push further to run."
        accessibilityTraits = .allowsDirectInteraction
    }
    required init?(coder: NSCoder) { fatalError() }

    override func layoutSubviews() { super.layoutSubviews(); if thumb == nil { rest() } }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard thumb == nil, let t = touches.first else { return }
        thumb = t; press(at: t.location(in: self))
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let t = thumb, touches.contains(t) else { return }
        slide(to: t.location(in: self))
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { if let t = thumb, touches.contains(t) { release() } }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { release() }

    func press(at p: CGPoint) { middle = p; tick.prepare(); draw(knobAt: p, held: true) }

    func slide(to p: CGPoint) {
        var dx = p.x - middle.x, dy = p.y - middle.y, d = hypot(dx, dy)
        let most = Self.ring * Self.trail
        if d > most {                      // the stick comes along behind the thumb
            middle.x += dx * (1 - most / d); middle.y += dy * (1 - most / d)
            dx = p.x - middle.x; dy = p.y - middle.y; d = most
        }
        let push = d / Self.ring, run = push >= (running ? 1.05 : Self.runAt)
        if run != running { running = run; tick.impactOccurred(intensity: run ? 1 : 0.5); tick.prepare() }
        let k = d > 0 ? min(1, Self.ring * Self.runAt / d) : 0
        draw(knobAt: CGPoint(x: middle.x + dx * k, y: middle.y + dy * k), held: true)
        steer?(Self.vector(dx, dy, running: running))
    }

    func release() { thumb = nil; running = false; steer?(.zero); rest() }

    /// Still near the middle, then from a slow walk up to a full walk at the ring; 1 is a run.
    static func vector(_ dx: CGFloat, _ dy: CGFloat, running: Bool) -> CGVector {
        let d = hypot(dx, dy), push = d / ring
        guard push > still else { return .zero }
        let size = running ? 1 : 0.35 + 0.5 * min(1, (push - still) / (1 - still))
        return CGVector(dx: dx / d * size, dy: dy / d * size)
    }

    private func rest() { middle = CGPoint(x: bounds.midX, y: bounds.midY + min(40, bounds.height * 0.06)); draw(knobAt: middle, held: false) }
    private func draw(knobAt p: CGPoint, held: Bool) {
        CATransaction.begin(); CATransaction.setDisableActions(true)
        base.position = middle; knob.position = p
        base.strokeColor = (running ? UIColor(red: 0.91, green: 0.2, blue: 0.37, alpha: 1) : Look.cream.withAlphaComponent(held ? 0.9 : 0.45)).cgColor
        CATransaction.commit()
    }
}
