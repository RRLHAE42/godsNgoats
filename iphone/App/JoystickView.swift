import UIKit

/// The phone as a game controller, held sideways in both hands while the maze is on the TV.
/// Left thumb: a round direction pad. Right thumb: two round buttons. In the middle: two small ones.
/// It has its own look (the game's greens and golds, a round pad with leaf-shaped arrows).
/// AI assumptions: which button does what, every size, and that a direction walks while the big button held down runs.
/// (This file keeps its first name, so that a new version can be dropped into a project that is already signed.)
final class ControllerView: UIView {
    enum Key: Int, CaseIterable { case main, second, menu, pause }

    /// The pad's direction: -1, 0 or 1 each way.
    struct Way: Equatable { var x = 0, y = 0; static let none = Way() }

    var wayChanged: ((Way) -> Void)?
    var keyChanged: ((Key, Bool) -> Void)?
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

    // MARK: Layout: clear of the camera side and the home bar, the same on both ends so either hand reaches the same

    override func layoutSubviews() {
        super.layoutSubviews()
        let side = max(safeAreaInsets.left, safeAreaInsets.right, 16) + 14, low = max(safeAreaInsets.bottom, 12)
        let w = bounds.width, h = bounds.height - low, tall = min(h, 420)
        padR = min(tall * 0.31, w * 0.17)
        padAt = CGPoint(x: side + padR, y: h * 0.56)
        let big = min(tall * 0.30, w * 0.13), next = big * 0.9
        let mainAt = CGPoint(x: w - side - big / 2, y: h * 0.44), secondAt = CGPoint(x: mainAt.x - big * 0.98, y: h * 0.44 + big * 0.62)
        places[.main] = CGRect(x: mainAt.x - big / 2, y: mainAt.y - big / 2, width: big, height: big)
        places[.second] = CGRect(x: secondAt.x - next / 2, y: secondAt.y - next / 2, width: next, height: next)
        let sw: CGFloat = min(84, w * 0.11), sh: CGFloat = 36, y = h * 0.74
        places[.menu] = CGRect(x: w / 2 - sw - 8, y: y, width: sw, height: sh)
        places[.pause] = CGRect(x: w / 2 + 8, y: y, width: sw, height: sh)
        let left = padAt.x + padR + 12, right = (places[.second]?.minX ?? w) - 12
        status.frame = CGRect(x: left, y: h * 0.18, width: max(0, right - left), height: h * 0.42)

        CATransaction.begin(); CATransaction.setDisableActions(true)
        pad.path = UIBezierPath(ovalIn: CGRect(x: padAt.x - padR, y: padAt.y - padR, width: 2 * padR, height: 2 * padR)).cgPath
        let hr = padR * 0.2
        hub.path = UIBezierPath(ovalIn: CGRect(x: padAt.x - hr, y: padAt.y - hr, width: 2 * hr, height: 2 * hr)).cgPath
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
            switch job { case .pad: steer(p); case .key(let k): press(k) }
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
            case .pad: if !jobs.values.contains(where: { if case .pad = $0 { return true } else { return false } }) { set(.none) }
            case .key(let k): if !jobs.values.contains(where: { if case .key(k) = $0 { return true } else { return false } }) { lift(k) }
            }
        }
    }
    private func job(at p: CGPoint) -> Job? {       // generous: you look at the TV, not at your thumbs
        for k in [Key.menu, .pause] { if let r = places[k], r.insetBy(dx: -7, dy: -16).contains(p) { return .key(k) } }
        if p.x < max(bounds.width * 0.36, padAt.x + padR + 8) { return .pad }
        guard let a = places[.main], let b = places[.second], p.x > b.minX - 24 else { return nil }
        return hypot(p.x - a.midX, p.y - a.midY) <= hypot(p.x - b.midX, p.y - b.midY) ? .key(.main) : .key(.second)
    }

    /// Eight ways, with the four straight ones the easiest to hit.
    func steer(_ p: CGPoint) {
        let dx = p.x - padAt.x, dy = p.y - padAt.y
        guard hypot(dx, dy) > padR * 0.2 else { return set(.none) }
        let ax = abs(dx), ay = abs(dy), slant = min(ax, ay) > max(ax, ay) * 0.6
        set(Way(x: slant || ax >= ay ? (dx < 0 ? -1 : 1) : 0, y: slant || ay > ax ? (dy < 0 ? -1 : 1) : 0))
    }
    func set(_ new: Way) {
        guard new != way else { return }
        way = new; if new != .none { bump.impactOccurred(intensity: 0.6); bump.prepare() }
        paint(); wayChanged?(new)
    }
    func press(_ k: Key) {
        guard !held.contains(k) else { return }
        held.insert(k); if !(keys[k]?.label.text ?? "").isEmpty { bump.impactOccurred(); bump.prepare() }
        paint(); keyChanged?(k, true)
    }
    func lift(_ k: Key) { guard held.remove(k) != nil else { return }; paint(); keyChanged?(k, false) }
    func letGo() { jobs = [:]; set(.none); Key.allCases.forEach(lift) }

    /// Where the pad and the buttons are, for the automatic check.
    var spots: [String: CGPoint] { ["pad": padAt].merging(places.map { ("\($0.key)", CGPoint(x: $0.value.midX, y: $0.value.midY)) }) { a, _ in a } }
}
