import UIKit

/// The phone's screen. With a TV: the stick, or the choices the maze is waiting for. Without one: the maze itself.
/// AI assumptions: every word on this screen, the buzzes, and pausing whenever the maze moves to or from the TV.
final class PhoneViewController: UIViewController {
    private let game = Game.shared
    private let mazeHome = UIView(), stickView = JoystickView()
    private let panel = UIStackView(), scroll = UIScrollView(), shade = UIView()
    private let status = Look.label(15, .semibold), hint = Look.label(17)
    private let bottom = UIStackView()
    private let tapAnywhere = UIControl(), tapLabel = Look.label(26, .bold)
    private lazy var menuButton = Look.button("Pause", main: false) { [weak self] in self?.game.pause(true) }
    private lazy var tvButton = Look.button("Play on a TV", main: true) { [weak self] in self?.explainTV() }
    private lazy var godsButton = Look.button("Another god", main: false) { [weak self] in self?.game.choose(nil) }
    private var held: UIInterfaceOrientationMask?
    private var justMoved = false
    private var tvRegistration: AnyObject?

    private let soft = UIImpactFeedbackGenerator(style: .soft), heavy = UIImpactFeedbackGenerator(style: .heavy), notice = UINotificationFeedbackGenerator()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Look.green
        for v in [mazeHome, stickView, status, hint, tapAnywhere, shade, scroll, menuButton, bottom] {
            v.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(v)
        }
        let safe = view.safeAreaLayoutGuide
        func fill(_ v: UIView, _ g: UILayoutGuide? = nil) {
            NSLayoutConstraint.activate([
                v.topAnchor.constraint(equalTo: g?.topAnchor ?? view.topAnchor), v.bottomAnchor.constraint(equalTo: g?.bottomAnchor ?? view.bottomAnchor),
                v.leadingAnchor.constraint(equalTo: g?.leadingAnchor ?? view.leadingAnchor), v.trailingAnchor.constraint(equalTo: g?.trailingAnchor ?? view.trailingAnchor)])
        }
        fill(mazeHome, safe); fill(stickView); fill(tapAnywhere); fill(shade); fill(scroll, safe)
        shade.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        stickView.steer = { [weak self] in self?.game.steer($0) }

        hint.text = "Slide your thumb anywhere to walk.\nPush past the ring to run. Running scares the goats."
        hint.alpha = 0.85
        tapLabel.translatesAutoresizingMaskIntoConstraints = false; tapLabel.isUserInteractionEnabled = false
        tapAnywhere.addSubview(tapLabel)
        tapAnywhere.addAction(UIAction { [weak self] _ in self?.game.next() }, for: .touchUpInside)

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
            menuButton.topAnchor.constraint(equalTo: safe.topAnchor, constant: 10), menuButton.trailingAnchor.constraint(equalTo: safe.trailingAnchor, constant: -16),
            status.leadingAnchor.constraint(equalTo: safe.leadingAnchor, constant: 18), status.centerYAnchor.constraint(equalTo: menuButton.centerYAnchor),
            status.trailingAnchor.constraint(lessThanOrEqualTo: menuButton.leadingAnchor, constant: -12),
            hint.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -18), hint.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            hint.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -40),
            tapLabel.centerXAnchor.constraint(equalTo: tapAnywhere.centerXAnchor), tapLabel.centerYAnchor.constraint(equalTo: tapAnywhere.centerYAnchor),
            tapLabel.widthAnchor.constraint(lessThanOrEqualTo: tapAnywhere.widthAnchor, constant: -60),
            bottom.bottomAnchor.constraint(equalTo: safe.bottomAnchor, constant: -10), bottom.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
            bottom.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -16)])
        bottom.spacing = 10; bottom.addArrangedSubview(godsButton); bottom.addArrangedSubview(tvButton)
        status.textAlignment = .left

        game.changed = { [weak self] old, new in self?.feel(old, new); self?.refresh() }
        game.moved = { [weak self] in self?.justMoved = true; self?.refresh() }
        game.show(in: mazeHome, place: .phone)
        askForTV()
        refresh()
        #if DEBUG
        SelfTest.startIfAsked(stickView)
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
        stickView.god = game.god
        mazeHome.isHidden = tv || noGod
        let playing = tv && m.mode == .play
        stickView.isHidden = !playing
        if !playing { stickView.release() }
        menuButton.isHidden = m.mode != .play || !tv
        status.isHidden = !playing; hint.isHidden = !playing
        status.text = "\(m.saved) of \(m.total) in the pen" + (m.follow > 0 ? "\n\(m.follow) following you" : "")
        tapAnywhere.isHidden = !(tv && (m.mode == .open || m.mode == .note))
        tapLabel.text = m.mode == .note ? "Look at the TV.\n\nTap anywhere to go on." : "Look at the TV.\n\nTap anywhere to skip."
        tvButton.isHidden = tv || !(noGod || m.mode == .card)
        godsButton.isHidden = tv || noGod || God.all.count < 2 || m.mode != .card
        mazeHomeBottom(tvButton.isHidden ? 0 : 70)
        if m.mode == .play { justMoved = false }
        fillPanel(m, tv)
        UIApplication.shared.isIdleTimerDisabled = tv || m.mode == .play       // the phone doesn't dim while you look at the TV
        holdStill(tv && m.mode != .card && m.mode != .wait)
        setNeedsUpdateOfHomeIndicatorAutoHidden(); setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
    }

    private func mazeHomeBottom(_ inset: CGFloat) {       // the level's card scrolls clear of the TV button
        if game.place == .phone { game.web.scrollView.contentInset.bottom = inset }
    }

    private var panelNow = ""
    private func fillPanel(_ m: Moment, _ tv: Bool) {
        let paused = m.mode == .paused, card = tv && m.mode == .card, noGod = game.god == nil, wait = !noGod && tv && m.mode == .wait
        scroll.isHidden = !(paused || card || wait || noGod); shade.isHidden = !(paused && !tv)
        let now = "\(game.god?.id ?? "none")\(paused)\(card)\(wait)\(tv)\(justMoved)\(m.title)\(m.text)\(m.pick)\(m.choices)"
        guard now != panelNow else { return }
        panelNow = now
        panel.arrangedSubviews.forEach { $0.removeFromSuperview() }
        func add(_ text: String, _ size: CGFloat, _ weight: UIFont.Weight = .regular) {
            guard !text.isEmpty else { return }
            let l = Look.label(size, weight); l.text = text; panel.addArrangedSubview(l)
        }
        func anotherGod() {
            if God.all.count > 1 { panel.addArrangedSubview(Look.button("Another god", main: false) { [weak self] in self?.game.choose(nil) }) }
        }
        if noGod {
            add("Gods N Goats", 32, .bold); add(God.all.isEmpty ? "The levels are missing from this copy of the app." : "Pick a god.", 18)
            for g in God.all { panel.addArrangedSubview(Look.button(g.name, main: true) { [weak self] in self?.game.choose(g) }) }
            add(" ", 40)                       // keeps the last god clear of the TV button
            return
        }
        if wait { add("The maze is loading on the TV.", 20) }
        if card {
            add(m.title, 32, .bold); add(m.text, 16); add(m.pick, 18, .semibold)
            for (i, c) in m.choices.enumerated() { panel.addArrangedSubview(Look.button(c.label, main: c.on) { [weak self] in self?.game.press(i) }) }
            anotherGod()
        }
        if paused {
            add(justMoved ? (tv ? "The maze is on the TV" : "The TV is gone") : "Paused", 32, .bold)
            if justMoved { add(tv ? "Your phone is the joystick now." : "You can carry on here, or connect the TV again.", 17) }
            panel.addArrangedSubview(Look.button("Keep playing", main: true) { [weak self] in self?.game.pause(false) })
            panel.addArrangedSubview(Look.button("Start this map over", main: false) { [weak self] in self?.game.restart() })
            panel.addArrangedSubview(Look.button("Pick another map", main: false) { [weak self] in self?.game.load() })
            anotherGod()
        }
    }

    private func explainTV() {
        let a = UIAlertController(title: "Play on a TV", message: "Swipe down from the top right corner of your iPhone, tap Screen Mirroring, and pick your TV. Then come back here. The maze moves to the TV and your phone turns into the joystick.\n\nA cable to the TV works too.", preferredStyle: .alert)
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

    // MARK: Holding still: once a maze starts on the TV, turning the phone doesn't turn the stick

    private func holdStill(_ on: Bool) {
        let want: UIInterfaceOrientationMask? = on ? (held ?? currentWay()) : nil
        guard want != held else { return }
        held = want; setNeedsUpdateOfSupportedInterfaceOrientations()
    }
    private func currentWay() -> UIInterfaceOrientationMask {
        switch view.window?.windowScene?.interfaceOrientation {
        case .landscapeLeft: return .landscapeLeft
        case .landscapeRight: return .landscapeRight
        default: return .portrait
        }
    }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { held ?? .allButUpsideDown }
    override var prefersHomeIndicatorAutoHidden: Bool { game.moment.mode == .play }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { game.moment.mode == .play ? .all : [] }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
}
