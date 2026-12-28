import UIKit

/// The phone's screen. With a TV: the game controller, held sideways. Without one: the maze itself.
/// AI assumptions: every word on this screen, the buzzes, and pausing whenever the maze moves to or from the TV.
final class PhoneViewController: UIViewController {
    private let game = Game.shared
    private let mazeHome = UIView(), pad = ControllerView()
    private let panel = UIStackView(), scroll = UIScrollView(), shade = UIView()
    private let bottom = UIStackView()
    private lazy var tvButton = Look.button("Play on a TV", main: true) { [weak self] in self?.explainTV() }
    private lazy var godsButton = Look.button("Another god", main: false) { [weak self] in self?.game.choose(nil) }
    private var held: UIInterfaceOrientationMask?
    private var justMoved = false, listAll = true
    // what the controller can choose from right now: the gods, a card's buttons, or the pause menu
    private var rows: [(name: String, go: () -> Void)] = [], at = 0, rowsKey = "", rowsSince = Date.distantPast
    private var tvRegistration: AnyObject?

    private let soft = UIImpactFeedbackGenerator(style: .soft), heavy = UIImpactFeedbackGenerator(style: .heavy), notice = UINotificationFeedbackGenerator()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Look.green
        for v in [mazeHome, pad, shade, scroll, bottom] {
            v.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(v)
        }
        let safe = view.safeAreaLayoutGuide
        func fill(_ v: UIView, _ g: UILayoutGuide? = nil) {
            NSLayoutConstraint.activate([
                v.topAnchor.constraint(equalTo: g?.topAnchor ?? view.topAnchor), v.bottomAnchor.constraint(equalTo: g?.bottomAnchor ?? view.bottomAnchor),
                v.leadingAnchor.constraint(equalTo: g?.leadingAnchor ?? view.leadingAnchor), v.trailingAnchor.constraint(equalTo: g?.trailingAnchor ?? view.trailingAnchor)])
        }
        fill(mazeHome, safe); fill(pad); fill(shade); fill(scroll, safe)
        shade.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        pad.wayChanged = { [weak self] in self?.padMoved($0) }
        pad.keyChanged = { [weak self] in self?.pressed($0, $1) }

        panel.axis = .vertical; panel.spacing = 14; panel.alignment = .fill
        panel.translatesAutoresizingMaskIntoConstraints = false
        scroll.addSubview(panel)
        let wide = panel.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, constant: -48); wide.priority = .defaultHigh
        NSLayoutConstraint.activate([
            wide, panel.widthAnchor.constraint(lessThanOrEqualToConstant: 420),
            panel.centerXAnchor.constraint(equalTo: scroll.frameLayoutGuide.centerXAnchor),
            panel.topAnchor.constraint(greaterThanOrEqualTo: scroll.contentLayoutGuide.topAnchor, constant: 20),
            panel.bottomAnchor.constraint(lessThanOrEqualTo: scroll.contentLayoutGuide.bottomAnchor, constant: -20),
            panel.centerYAnchor.constraint(equalTo: scroll.contentLayoutGuide.centerYAnchor),
            scroll.contentLayoutGuide.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor),
            scroll.contentLayoutGuide.heightAnchor.constraint(greaterThanOrEqualTo: scroll.frameLayoutGuide.heightAnchor),
            bottom.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -10), bottom.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            bottom.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -16)])
        bottom.spacing = 10; bottom.addArrangedSubview(godsButton); bottom.addArrangedSubview(tvButton)

        game.changed = { [weak self] old, new in self?.feel(old, new); self?.refresh()
            if new.mode == .play && old.mode != .play { self?.drive(again: true) } }
        game.moved = { [weak self] in self?.justMoved = true; self?.listAll = true; self?.refresh() }
        game.show(in: mazeHome, place: .phone)
        askForTV()
        refresh()
        #if DEBUG
        SelfTest.startIfAsked(pad)
        #endif
    }

    /// Since iOS 27, an app built with Xcode 27 has to ask for the TV; before that, iOS offers it by itself (AppDelegate).
    private func askForTV() {
        #if compiler(>=6.4)
        if #available(iOS 27.0, *) {
            let config = UISceneConfiguration()
            config.delegateClass = TVScene.self
            tvRegistration = registerSceneAccessory(UISceneAccessory.externalNonInteractive(sceneConfiguration: config))
        }
        #endif
    }

    // MARK: What to show

    private func refresh() {
        let m = game.moment, tv = game.place == .tv, noGod = game.god == nil
        mazeHome.isHidden = tv || noGod
        if !tv && !pad.isHidden { pad.letGo() }
        pad.isHidden = !tv
        tvButton.isHidden = tv || !(noGod || m.mode == .card)
        godsButton.isHidden = tv || noGod || God.all.count < 2 || m.mode != .card
        mazeHomeBottom(tvButton.isHidden ? 0 : 70)
        if m.mode == .play { justMoved = false }
        fillPanel(m, tv)
        controller(m, tv, noGod)
        UIApplication.shared.isIdleTimerDisabled = tv || m.mode == .play       // the phone doesn't dim while you look at the TV
        sideways(tv, still: tv && !noGod && m.mode != .card && m.mode != .wait)
        setNeedsUpdateOfHomeIndicatorAutoHidden(); setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
    }

    // MARK: The controller, while the maze is on the TV

    private func controller(_ m: Moment, _ tv: Bool, _ noGod: Bool) {
        var key = "", title = "", text = "", start = 0
        rows = []
        if tv && noGod {
            key = "gods"; title = "Gods N Goats"; text = "Pick a god.   \(God.version)"
            rows = God.all.map { g in (name: g.name, go: { [weak self] in self?.game.choose(g) }) }
        } else if tv && m.mode == .card {
            key = "card" + m.title + m.choices.map(\.label).joined(separator: "|"); start = m.choices.firstIndex { $0.on } ?? 0
            rows = m.choices.enumerated().map { i, c in (name: c.label, go: { [weak self] in self?.game.press(i) }) }
        } else if tv && m.mode == .paused {
            key = "paused\(listAll)\(justMoved)"
            title = justMoved ? "The maze is on the TV" : "Paused"
            text = justMoved ? "Your phone is the controller now. Hold it sideways." : listAll ? "" : "Press Pause to keep playing."
            rows = [(name: "Keep playing", go: { [weak self] in self?.game.pause(false) })]
            if listAll {
                rows.append((name: "Start this map over", go: { [weak self] in self?.game.restart() }))
                rows.append((name: "Pick another map", go: { [weak self] in self?.game.load() }))
                if God.all.count > 1 { rows.append((name: "Another god", go: { [weak self] in self?.game.choose(nil) })) }
            }
        }
        if key != rowsKey { rowsKey = key; at = start; rowsSince = Date() }
        at = min(at, max(0, rows.count - 1))
        game.tvMenu = title.isEmpty ? nil : TVMenu(title: title, text: text, rows: rows.map(\.name), at: at)
        if tv && m.mode == .card && !noGod { game.point(at: at) }

        let choosing = !rows.isEmpty
        switch m.mode {
        case _ where choosing: pad.name(.main, "Choose"); pad.name(.second, m.mode == .paused && !noGod ? "Back" : "")
        case .play: pad.name(.main, "Run"); pad.name(.second, "Skip")
        case .open, .note: pad.name(.main, "Keep going"); pad.name(.second, "Skip")
        default: pad.name(.main, ""); pad.name(.second, "")
        }
        switch m.mode {
        case _ where choosing: pad.status.text = rows[at].name
        case .play: pad.status.text = "\(m.saved) of \(m.total) in the pen" + (m.follow > 0 ? "\n\(m.follow) following you" : "")
        case .open: pad.status.text = "The pad walks.\nHold Run to hurry.\nRunning scares the goats."
        case .note: pad.status.text = "Look at the TV."
        default: pad.status.text = "The maze is loading on the TV."
        }
    }

    private func padMoved(_ way: ControllerView.Way) {
        guard !rows.isEmpty else { return drive() }
        guard way != .none, rows.count > 1 else { return }
        let across = game.tvMenu.map { $0.columns } ?? 1       // a card's buttons sit in a row: any direction goes to the next one
        let next = at + way.x + way.y * across
        if rows.indices.contains(next) { at = next; refresh() }
    }

    /// The pad walks; with the big button held it runs. Skip finishes a line of talking.
    private func drive(again: Bool = false) {
        guard rows.isEmpty, game.moment.mode == .play, game.place == .tv else { return game.steer(.zero) }
        let w = pad.way, d = hypot(CGFloat(w.x), CGFloat(w.y)), size: CGFloat = pad.held.contains(.main) ? 1 : 0.85
        game.steer(d == 0 ? .zero : CGVector(dx: CGFloat(w.x) / d * size, dy: CGFloat(w.y) / d * size), again: again)
    }

    private func pressed(_ key: ControllerView.Key, _ down: Bool) {
        let mode = game.moment.mode, noGod = game.god == nil
        if key == .main && rows.isEmpty && mode == .play { return drive() }
        guard down else { return }
        switch key {
        case .main where !rows.isEmpty:
            if Date().timeIntervalSince(rowsSince) > 0.4 { rows[at].go() }     // a button already on its way down doesn't choose by accident
        case .second where !rows.isEmpty:
            if mode == .paused && !noGod { game.pause(false) }
        case .main, .second:
            if mode == .open || mode == .note || mode == .play { game.next() }
        case .menu, .pause:
            if noGod { return }
            if mode == .card { if key == .menu && God.all.count > 1 { game.choose(nil) } }
            else if mode == .paused {
                if key == .menu && !listAll { listAll = true; refresh() } else { game.pause(false) }
            } else if mode != .wait { listAll = key == .menu; game.pause(true) }
        }
    }

    private func mazeHomeBottom(_ inset: CGFloat) {       // the level's card scrolls clear of the TV button
        if game.place == .phone { game.web.scrollView.contentInset.bottom = inset }
    }

    private var panelNow = ""
    private func fillPanel(_ m: Moment, _ tv: Bool) {
        let noGod = game.god == nil, paused = !noGod && m.mode == .paused
        scroll.isHidden = tv || !(paused || noGod); shade.isHidden = tv || !paused
        let now = "\(game.god?.id ?? "none")\(paused)\(tv)\(justMoved)"
        guard now != panelNow else { return }
        panelNow = now
        panel.arrangedSubviews.forEach { $0.removeFromSuperview() }
        func add(_ text: String, _ size: CGFloat, _ weight: UIFont.Weight = .regular) {
            guard !text.isEmpty else { return }
            let l = Look.label(size, weight); l.text = text; panel.addArrangedSubview(l)
        }
        if noGod {
            add("Gods N Goats", 32, .bold); add(God.all.isEmpty ? "The levels are missing from this copy of the app." : "Pick a god.", 18)
            for g in God.all { panel.addArrangedSubview(Look.button(g.name, main: true) { [weak self] in self?.game.choose(g) }) }
            add(God.version, 14)
            add(" ", 40)                       // keeps the last line clear of the TV button
        }
        if paused {
            add(justMoved ? "The TV is gone" : "Paused", 32, .bold)
            if justMoved { add("You can carry on here, or connect the TV again.", 17) }
            panel.addArrangedSubview(Look.button("Keep playing", main: true) { [weak self] in self?.game.pause(false) })
            panel.addArrangedSubview(Look.button("Start this map over", main: false) { [weak self] in self?.game.restart() })
            panel.addArrangedSubview(Look.button("Pick another map", main: false) { [weak self] in self?.game.load() })
            if God.all.count > 1 { panel.addArrangedSubview(Look.button("Another god", main: false) { [weak self] in self?.game.choose(nil) }) }
        }
    }

    private func explainTV() {
        let a = UIAlertController(title: "Play on a TV", message: "Swipe down from the top right corner of your iPhone, tap Screen Mirroring, and pick your TV. Then come back here. Turn the phone sideways: the maze is on the TV, and your phone is the controller.\n\nA cable to the TV works too.", preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default)); present(a, animated: true)
    }

    // MARK: Buzzes, so you can keep looking at the TV

    private func feel(_ old: Moment, _ new: Moment) {
        guard new.mode == .play || new.mode == .note, old.mode == .play || old.mode == .note else { return }
        if new.mode == .note && old.mode == .play { notice.notificationOccurred(.warning) }
        else if new.saved > old.saved { notice.notificationOccurred(.success) }
        else if new.lost > old.lost { notice.notificationOccurred(.error) }
        else if new.season != old.season { heavy.impactOccurred() }
        else if new.follow > old.follow { soft.impactOccurred(intensity: 1) }
    }

    // MARK: Sideways while the maze is on the TV, and once a maze has started it stays the way you hold it

    private var tvWay = false
    private func sideways(_ tv: Bool, still: Bool) {
        let want: UIInterfaceOrientationMask? = tv ? (still ? (held ?? currentWay()) : nil) : nil
        guard want != held || tv != tvWay else { return }
        held = want; tvWay = tv
        setNeedsUpdateOfSupportedInterfaceOrientations()
        if tv { view.window?.windowScene?.requestGeometryUpdate(.iOS(interfaceOrientations: want ?? .landscape)) { _ in } }
    }
    private func currentWay() -> UIInterfaceOrientationMask? {
        switch view.window?.windowScene?.interfaceOrientation {
        case .landscapeLeft: return .landscapeLeft
        case .landscapeRight: return .landscapeRight
        default: return nil                 // still turning: either way round will do
        }
    }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { held ?? (game.place == .tv ? .landscape : .allButUpsideDown) }
    override var prefersHomeIndicatorAutoHidden: Bool { game.place == .tv || game.moment.mode == .play }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { game.place == .tv || game.moment.mode == .play ? .all : [] }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
}
