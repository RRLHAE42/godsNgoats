import UIKit

/// How the player steers on the TV: arrows or a joystick, under the left or the right thumb. Kept between launches.
/// AI assumption: arrows on the left until the player picks.
struct Controls: Equatable {
    enum Kind: String { case arrows, joystick }
    enum Side: String { case left, right }
    var kind = Kind.arrows, side = Side.left

    static let all = [Controls(kind: .arrows, side: .left), Controls(kind: .arrows, side: .right), Controls(kind: .joystick, side: .left), Controls(kind: .joystick, side: .right)]
    var name: String { (kind == .arrows ? "Arrows" : "Joystick") + " on the " + side.rawValue }
    static var now: Controls {
        get { let d = UserDefaults.standard
            return Controls(kind: Kind(rawValue: d.string(forKey: "controls.kind") ?? "") ?? .arrows, side: Side(rawValue: d.string(forKey: "controls.side") ?? "") ?? .left) }
        set { UserDefaults.standard.set(newValue.kind.rawValue, forKey: "controls.kind"); UserDefaults.standard.set(newValue.side.rawValue, forKey: "controls.side") }
    }
    static var asked: Bool {
        get { UserDefaults.standard.bool(forKey: "controls.asked") }
        set { UserDefaults.standard.set(newValue, forKey: "controls.asked") }
    }
}

/// The phone as a game controller, held sideways in both hands while the maze is on the TV.
/// One thumb steers: four arrows on a round pad, or a joystick that comes to the thumb (the first version's).
/// The other has two round buttons. In the middle: two small ones.
/// It has its own look (the game's greens and golds, a round pad with leaf-shaped arrows).
/// AI assumptions: which button does what, every size, and that a direction walks while the big button held down runs.
/// (This file keeps its first name, so that a new version can be dropped into a project that is already signed.)
final class ControllerView: UIView {
    enum Key: Int, CaseIterable { case main, second, menu, pause }

    /// The pad's direction: -1, 0 or 1 each way.
    struct Way: Equatable { var x = 0, y = 0; static let none = Way() }

    var wayChanged: ((Way) -> Void)?
    var keyChanged: ((Key, Bool) -> Void)?
    var pushChanged: (() -> Void)?
    /// How hard and which way, -1 to 1 each way; a length of 1 runs.
    private(set) var push = CGVector.zero
    private(set) var controls = Controls.now
    private(set) var way = Way.none
    private(set) var held = Set<Key>()

    private let pad = CAShapeLayer(), hub = CAShapeLayer()
    private var arrows: [(Way, CAShapeLayer)] = []
    private var keys: [Key: (disc: CAShapeLayer, label: UILabel)] = [:]
    let status = Look.label(17, .semibold)

    private enum Job { case pad, key(Key) }
    private var jobs: [ObjectIdentifier: Job] = [:]
    private var padAt = CGPoint.zero, padR: CGFloat = 90
    private var places: [Key: CGRect] = [:]
    // the joystick: the ring lands under the thumb; pushing past the ring runs
    private let ring = CAShapeLayer(), knob = CAShapeLayer()
    private var stickAt = CGPoint.zero, ringR: CGFloat = 80, hurrying = false
    private static let runAt: CGFloat = 1.18, trail: CGFloat = 1.45, still: CGFloat = 0.14
    private let bump = UIImpactFeedbackGenerator(style: .light)

    override init(frame: CGRect) {
        super.init(frame: frame)
        isMultipleTouchEnabled = true
        for l in [pad, hub] { l.lineWidth = 4; l.strokeColor = Look.line.cgColor; layer.addSublayer(l) }
        pad.fillColor = Look.deep.cgColor
        hub.fillColor = Look.green.cgColor
        for w in [Way(x: 0, y: -1), Way(x: 1, y: 0), Way(x: 0, y: 1), Way(x: -1, y: 0)] {
            let a = CAShapeLayer(); a.lineWidth = 3; a.strokeColor = Look.line.cgColor; layer.addSublayer(a); arrows.append((w, a))
        }
        ring.fillColor = UIColor.black.withAlphaComponent(0.22).cgColor; ring.lineWidth = 5
        knob.fillColor = Look.gold.cgColor; knob.strokeColor = Look.line.cgColor; knob.lineWidth = 4
        layer.addSublayer(ring); layer.addSublayer(knob)
        for k in Key.allCases {
            let disc = CAShapeLayer(); disc.lineWidth = 4; disc.strokeColor = Look.line.cgColor; layer.addSublayer(disc)
            let small = k == .menu || k == .pause, label = Look.label(small ? 14 : 19, .bold)
            label.textColor = Look.line; label.numberOfLines = 2; label.adjustsFontSizeToFitWidth = true; label.minimumScaleFactor = 0.6
            addSubview(label); keys[k] = (disc, label)
        }
        name(.menu, "Menu"); name(.pause, "Pause")
        status.numberOfLines = 3; status.adjustsFontSizeToFitWidth = true; status.minimumScaleFactor = 0.6
        addSubview(status)
        isAccessibilityElement = true
        accessibilityLabel = "Game controller"
        accessibilityHint = "Direction pad on the left, two buttons on the right, Menu and Pause in the middle."
        accessibilityTraits = .allowsDirectInteraction
        paint()
    }
    required init?(coder: NSCoder) { fatalError() }

    /// What a button says now. An empty name dims it.
    func name(_ k: Key, _ text: String) {
        guard keys[k]?.label.text != text else { return }
        keys[k]?.label.text = text; paint()
    }

    func use(_ c: Controls) { letGo(); controls = c; setNeedsLayout(); paint() }

    // MARK: Layout: clear of the camera side and the home bar, the same on both ends so either hand reaches the same

    override func layoutSubviews() {
        super.layoutSubviews()
        let side = max(safeAreaInsets.left, safeAreaInsets.right, 16) + 14, low = max(safeAreaInsets.bottom, 12)
        let w = bounds.width, h = bounds.height - low, tall = min(h, 420)
        padR = min(tall * 0.31, w * 0.17)
        let flip = controls.side == .right      // the steering thumb's side; the buttons take the other one
        func x(_ v: CGFloat) -> CGFloat { flip ? w - v : v }
        padAt = CGPoint(x: x(side + padR), y: h * 0.56); ringR = min(84, padR * 0.9)
        let big = min(tall * 0.30, w * 0.13), next = big * 0.9
        let mainAt = CGPoint(x: x(w - side - big / 2), y: h * 0.44), secondAt = CGPoint(x: x(w - side - big * 1.48), y: h * 0.44 + big * 0.62)
        places[.main] = CGRect(x: mainAt.x - big / 2, y: mainAt.y - big / 2, width: big, height: big)
        places[.second] = CGRect(x: secondAt.x - next / 2, y: secondAt.y - next / 2, width: next, height: next)
        let sw: CGFloat = min(84, w * 0.11), sh: CGFloat = 36, y = h * 0.74
        places[.menu] = CGRect(x: w / 2 - sw - 8, y: y, width: sw, height: sh)
        places[.pause] = CGRect(x: w / 2 + 8, y: y, width: sw, height: sh)
        let left = side + 2 * padR + 12, right = w - side - big * 1.48 - next / 2 - 12       // the middle, counted from the steering side
        status.frame = CGRect(x: flip ? w - right : left, y: h * 0.18, width: max(0, right - left), height: h * 0.42)

        CATransaction.begin(); CATransaction.setDisableActions(true)
        pad.path = UIBezierPath(ovalIn: CGRect(x: padAt.x - padR, y: padAt.y - padR, width: 2 * padR, height: 2 * padR)).cgPath
        let hr = padR * 0.2
        hub.path = UIBezierPath(ovalIn: CGRect(x: padAt.x - hr, y: padAt.y - hr, width: 2 * hr, height: 2 * hr)).cgPath
        ring.path = UIBezierPath(ovalIn: CGRect(x: -ringR, y: -ringR, width: 2 * ringR, height: 2 * ringR)).cgPath
        knob.path = UIBezierPath(ovalIn: CGRect(x: -36, y: -36, width: 72, height: 72)).cgPath
        if way == .none && push == .zero { stickAt = padAt; ring.position = padAt; knob.position = padAt }
        for (d, a) in arrows { a.path = leaf(CGFloat(d.x), CGFloat(d.y)) }
        for (k, v) in keys { guard let r = places[k] else { continue }
            v.disc.path = UIBezierPath(roundedRect: r, cornerRadius: r.height / 2).cgPath
            v.label.frame = r.insetBy(dx: 8, dy: 4)
        }
        CATransaction.commit()
    }
    private func leaf(_ dx: CGFloat, _ dy: CGFloat) -> CGPath {     // pointed at both ends, along its direction
        let a = padR * 0.32, b = padR * 0.88, m = (a + b) / 2, fat = padR * 0.36
        func p(_ along: CGFloat, _ across: CGFloat) -> CGPoint { CGPoint(x: padAt.x + dx * along - dy * across, y: padAt.y + dy * along + dx * across) }
        let path = UIBezierPath(); path.move(to: p(b, 0))
        path.addQuadCurve(to: p(a, 0), controlPoint: p(m, fat)); path.addQuadCurve(to: p(b, 0), controlPoint: p(m, -fat)); path.close()
        return path.cgPath
    }
    private func paint() {
        CATransaction.begin(); CATransaction.setDisableActions(true)
        let stick = controls.kind == .joystick
        for l in [pad, hub] + arrows.map(\.1) { l.isHidden = stick }
        ring.isHidden = !stick; knob.isHidden = !stick
        ring.strokeColor = (hurrying ? UIColor(red: 0.91, green: 0.2, blue: 0.37, alpha: 1) : Look.cream).cgColor
        for (d, a) in arrows { a.fillColor = ((d.x != 0 && d.x == way.x) || (d.y != 0 && d.y == way.y) ? Look.gold : Look.cream).cgColor }
        for (k, v) in keys {
            let off = (v.label.text ?? "").isEmpty, down = held.contains(k)
            let color = k == .main ? Look.gold : k == .second ? Look.cream : Look.cream.withAlphaComponent(0.85)
            v.disc.fillColor = (down ? UIColor.white : color).withAlphaComponent(off ? 0.25 : 1).cgColor
            v.disc.lineWidth = down ? 7 : 4
        }
        CATransaction.commit()
    }

    // MARK: Thumbs. Each one keeps the job it landed on, so both hands work at once and a sliding thumb keeps steering.

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches {
            let p = t.location(in: self)
            guard let job = job(at: p) else { continue }
            jobs[ObjectIdentifier(t)] = job
            switch job { case .pad: land(p); case .key(let k): press(k) }
        }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches { if case .pad? = jobs[ObjectIdentifier(t)] { steer(t.location(in: self)) } }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { end(touches) }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { end(touches) }
    private func end(_ touches: Set<UITouch>) {
        for t in touches {
            guard let job = jobs.removeValue(forKey: ObjectIdentifier(t)) else { continue }
            switch job {
            case .pad: if !jobs.values.contains(where: { if case .pad = $0 { return true } else { return false } }) { rest() }
            case .key(let k): if !jobs.values.contains(where: { if case .key(k) = $0 { return true } else { return false } }) { lift(k) }
            }
        }
    }
    private func job(at p: CGPoint) -> Job? {       // generous: you look at the TV, not at your thumbs
        for k in [Key.menu, .pause] { if let r = places[k], r.insetBy(dx: -7, dy: -16).contains(p) { return .key(k) } }
        let flip = controls.side == .right, near = flip ? bounds.width - p.x : p.x, padNear = flip ? bounds.width - padAt.x : padAt.x
        if near < max(bounds.width * 0.36, padNear + padR + 8) { return .pad }
        guard let a = places[.main], let b = places[.second], flip ? p.x < b.maxX + 24 : p.x > b.minX - 24 else { return nil }
        return hypot(p.x - a.midX, p.y - a.midY) <= hypot(p.x - b.midX, p.y - b.midY) ? .key(.main) : .key(.second)
    }

    /// A thumb came down on the steering side.
    func land(_ p: CGPoint) {
        guard controls.kind == .joystick else { return steer(p) }
        stickAt = p; place(p); bump.prepare()
    }
    func steer(_ p: CGPoint) { if controls.kind == .joystick { slide(p) } else { arrow(p) } }
    func rest() {
        hurrying = false; set(.none)
        if controls.kind == .joystick { push = .zero; stickAt = padAt; place(padAt); paint(); pushChanged?() }
    }

    /// The joystick: any direction, and how far you push is how fast you go.
    private func slide(_ p: CGPoint) {
        var dx = p.x - stickAt.x, dy = p.y - stickAt.y, d = hypot(dx, dy)
        let most = ringR * Self.trail
        if d > most {                      // the stick comes along behind the thumb, so turning back is quick
            stickAt.x += dx * (1 - most / d); stickAt.y += dy * (1 - most / d)
            dx = p.x - stickAt.x; dy = p.y - stickAt.y; d = most
        }
        let far = d / ringR, run = far >= (hurrying ? 1.05 : Self.runAt)
        if run != hurrying { hurrying = run; bump.impactOccurred(intensity: run ? 1 : 0.5); bump.prepare(); paint() }
        let k = d > 0 ? min(1, ringR * Self.runAt / d) : 0
        place(CGPoint(x: stickAt.x + dx * k, y: stickAt.y + dy * k))
        let size: CGFloat = far <= Self.still ? 0 : run ? 1 : 0.35 + 0.5 * min(1, (far - Self.still) / (1 - Self.still))
        push = size == 0 ? .zero : CGVector(dx: dx / d * size, dy: dy / d * size)
        // in a list, a clear push is one step
        let ax = abs(dx), ay = abs(dy)
        way = far < 0.35 ? .none : way
        if far > 0.6 { let w = ax >= ay ? Way(x: dx < 0 ? -1 : 1) : Way(y: dy < 0 ? -1 : 1); if w != way { way = w; wayChanged?(w) } }
        pushChanged?()
    }
    private func place(_ p: CGPoint) {
        CATransaction.begin(); CATransaction.setDisableActions(true); ring.position = stickAt; knob.position = p; CATransaction.commit()
    }

    /// The arrows: eight ways, with the four straight ones the easiest to hit. One speed: a walk.
    private func arrow(_ p: CGPoint) {
        let dx = p.x - padAt.x, dy = p.y - padAt.y
        guard hypot(dx, dy) > padR * 0.2 else { return set(.none) }
        let ax = abs(dx), ay = abs(dy), slant = min(ax, ay) > max(ax, ay) * 0.6
        set(Way(x: slant || ax >= ay ? (dx < 0 ? -1 : 1) : 0, y: slant || ay > ax ? (dy < 0 ? -1 : 1) : 0))
    }
    func set(_ new: Way) {
        guard new != way else { return }
        way = new; if new != .none && controls.kind == .arrows { bump.impactOccurred(intensity: 0.6); bump.prepare() }
        let d = hypot(CGFloat(new.x), CGFloat(new.y))
        push = d == 0 ? .zero : CGVector(dx: CGFloat(new.x) / d * 0.85, dy: CGFloat(new.y) / d * 0.85)
        paint(); wayChanged?(new); pushChanged?()
    }
    func press(_ k: Key) {
        guard !held.contains(k) else { return }
        held.insert(k); if !(keys[k]?.label.text ?? "").isEmpty { bump.impactOccurred(); bump.prepare() }
        paint(); keyChanged?(k, true)
    }
    func lift(_ k: Key) { guard held.remove(k) != nil else { return }; paint(); keyChanged?(k, false) }
    func letGo() { jobs = [:]; rest(); Key.allCases.forEach(lift) }

    /// Where the pad and the buttons are, for the automatic check.
    var spots: [String: CGPoint] { ["pad": padAt].merging(places.map { ("\($0.key)", CGPoint(x: $0.value.midX, y: $0.value.midY)) }) { a, _ in a } }
}
