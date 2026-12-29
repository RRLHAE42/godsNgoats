import UIKit

/// The phone's screen. With a TV: the game controller, held sideways. Without one: the maze itself.
/// AI assumptions: every word on this screen, the buzzes, and pausing whenever the maze moves to or from the TV.
final class PhoneViewController: UIViewController {
    private let game = Game.shared
    private let mazeHome = UIView(), pad = ControllerView()
    private let panel = UIStackView(), scroll = UIScrollView(), shade = UIView()
    private let bottom = UIStackView(), turn = UIStackView()
    private lazy var tvButton = Look.button("Play on a TV", main: true) { [weak self] in self?.explainTV() }
    private lazy var godsButton = Look.button("Another game", main: false) { [weak self] in self?.game.choose(nil) }
    private var justMoved = false, listAll = true, finishSince: Date?
    // what the controller can choose from right now: the gods, a card's buttons, or the pause menu
    private var rows: [(name: String, go: () -> Void)] = [], at = 0, rowsKey = "", rowsSince = Date.distantPast
    private var tvRegistration: AnyObject?
    /// On the TV the gods are picked in two steps: a pack, then a god of that pack.
    private var pack: God.Pack?, lastPack: String?
    private var toEdge: [NSLayoutConstraint] = [], toButtons: [NSLayoutConstraint] = []
    /// A list that opens over whatever is on: the small menu of a card or the god list, or the choice of controls.
    private enum Over { case nothing, menu, controls }
    private var over = Controls.asked ? Over.nothing : .controls

    private let soft = UIImpactFeedbackGenerator(style: .soft), heavy = UIImpactFeedbackGenerator(style: .heavy), notice = UINotificationFeedbackGenerator()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Look.green
        for v in [mazeHome, pad, turn, shade, scroll, bottom] {
            v.translatesAutoresizingMaskIntoConstraints = false; view.addSubview(v)
        }
        let safe = view.safeAreaLayoutGuide
        func fill(_ v: UIView, _ g: UILayoutGuide? = nil) {
            NSLayoutConstraint.activate([
                v.topAnchor.constraint(equalTo: g?.topAnchor ?? view.topAnchor), v.bottomAnchor.constraint(equalTo: g?.bottomAnchor ?? view.bottomAnchor),
                v.leadingAnchor.constraint(equalTo: g?.leadingAnchor ?? view.leadingAnchor), v.trailingAnchor.constraint(equalTo: g?.trailingAnchor ?? view.trailingAnchor)])
        }
        fill(pad)
        for v in [mazeHome, scroll] {
            toEdge.append(v.bottomAnchor.constraint(equalTo: safe.bottomAnchor)); toButtons.append(v.bottomAnchor.constraint(equalTo: bottom.topAnchor, constant: -8))
            NSLayoutConstraint.activate([v.topAnchor.constraint(equalTo: safe.topAnchor), v.leadingAnchor.constraint(equalTo: safe.leadingAnchor), v.trailingAnchor.constraint(equalTo: safe.trailingAnchor)])
        }
        NSLayoutConstraint.activate(toEdge); fill(shade)
        shade.backgroundColor = UIColor.black.withAlphaComponent(0.6)
        pad.wayChanged = { [weak self] in self?.padMoved($0) }
        pad.keyChanged = { [weak self] in self?.pressed($0, $1) }
        pad.pushChanged = { [weak self] in if self?.rows.isEmpty == true { self?.drive() } }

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
        makeTurn(safe)
        for n in [UIScene.didActivateNotification, UIScene.willDeactivateNotification] {
            NotificationCenter.default.addObserver(self, selector: #selector(sceneChanged), name: n, object: nil)
        }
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
        finishSince = m.canFinish ? finishSince ?? Date() : nil
        mazeHome.isHidden = tv || noGod
        let ready = tv && sideways          // the controller only fits a phone held sideways; until then, a line says so
        if !ready && !pad.isHidden { pad.letGo() }
        pad.isHidden = !ready; turn.isHidden = !tv || ready
        tvButton.isHidden = tv || over == .controls || !(noGod || m.mode == .card)
        godsButton.isHidden = tv || noGod || God.all.count < 2 || m.mode != .card
        let above = !tvButton.isHidden      // a level's card and the list of gods end above the buttons, so they never cover a word
        if above != toButtons[0].isActive { NSLayoutConstraint.deactivate(above ? toEdge : toButtons); NSLayoutConstraint.activate(above ? toButtons : toEdge) }
        if m.mode == .play { justMoved = false }
        fillPanel(m, tv)
        controller(m, tv, noGod)
        UIApplication.shared.isIdleTimerDisabled = tv || m.mode == .play       // the phone doesn't dim while you look at the TV
        settle()
    }

    // MARK: The controller, while the maze is on the TV

    private func controller(_ m: Moment, _ tv: Bool, _ noGod: Bool) {
        var key = "", title = "", text = "", start = 0; let battle = game.god?.battle == true
        rows = []
        if tv && over == .controls {
            key = "controls"; title = "Your controls"; text = "Pick how you steer. You can change it in the Menu."
            start = Controls.all.firstIndex(of: Controls.now) ?? 0
            rows = Controls.all.map { c in (name: c.name, go: { [weak self] in self?.use(c) }) }
        } else if tv && over == .menu {
            key = "menu"; title = "Menu"; text = God.version
            rows = [(name: "Close the menu", go: { [weak self] in self?.open(.nothing) }), (name: "Change controls", go: { [weak self] in self?.open(.controls) })]
            if !noGod && God.all.count > 1 { rows.append((name: "Another game", go: { [weak self] in self?.over = .nothing; self?.game.choose(nil) })) }
        } else if tv && noGod {
            if let pack = God.packs.count > 1 ? pack : God.packs.first {
                key = "gods" + pack.name; title = God.packs.count > 1 ? pack.name : "Gods N Goats"; text = God.packs.count > 1 ? "Pick a game. Back goes to the first list." : "Pick a game.   \(God.version)"
                let gods = pack.gods.filter { !$0.soon }; start = gods.firstIndex { $0 == game.last } ?? 0
                let on = key == rowsKey ? min(at, gods.count - 1) : start; if gods.indices.contains(on), let about = gods[on].about { text += "\n" + about }
                rows = gods.map { g in (name: g.name, go: { [weak self] in self?.pack = nil; self?.lastPack = nil; self?.game.choose(g) }) }
            } else {
                key = "packs"; title = "Gods N Goats"; text = "What do you want to play?   \(God.version)"
                start = God.packs.firstIndex { $0.name == (lastPack ?? game.last?.pack) } ?? 0
                rows = God.packs.map { p in (name: p.soon ? "\(p.name): soon" : p.name, go: { [weak self] in if !p.soon { self?.pack = p; self?.lastPack = p.name; self?.refresh() } }) }
            }
        } else if tv && m.mode == .card {
            key = "card" + m.title + m.choices.map(\.label).joined(separator: "|"); start = m.choices.firstIndex { $0.on } ?? 0
            if let on = m.at { start = on; if key == rowsKey { at = on } }
            rows = m.choices.enumerated().map { i, c in (name: c.label, go: { [weak self] in self?.game.press(i) }) }
        } else if tv && m.mode == .paused {
            key = "paused\(listAll)\(justMoved)"
            title = justMoved ? "The maze is on the TV" : m.title.isEmpty ? "Paused" : m.title
            text = justMoved ? "Your phone is the controller. Hold it sideways." : !m.text.isEmpty ? m.text : listAll ? "" : "Press Pause to keep playing."
            rows = [(name: "Keep playing", go: { [weak self] in self?.game.pause(false) })]
            if listAll {
                rows.append((name: battle ? "Start this round over" : "Start this map over", go: { [weak self] in self?.game.restart() }))
                if game.god?.oneMap != true { rows.append((name: battle ? "Change players" : "Pick another map", go: { [weak self] in self?.game.load() })) }
                rows.append((name: "Change controls", go: { [weak self] in self?.open(.controls) }))
                if God.all.count > 1 { rows.append((name: "Another game", go: { [weak self] in self?.game.choose(nil) })) }
            }
        }
        if key != rowsKey { rowsKey = key; at = start; rowsSince = Date() }
        at = min(at, max(0, rows.count - 1))
        game.tvMenu = title.isEmpty ? nil : TVMenu(title: title, text: text, rows: rows.map(\.name), at: at)
        if tv && m.mode == .card && !noGod && over == .nothing && !battle { game.point(at: at) }

        let choosing = !rows.isEmpty
        switch m.mode {
        case _ where choosing: pad.name(.main, "Choose"); pad.name(.second, over != .nothing || (m.mode == .paused && !noGod) || (noGod && pack != nil) ? "Back" : "")
        case .open where m.intro: pad.name(.main, ""); pad.name(.second, "Skip intro")
        case .play where battle: pad.name(.main, m.act); pad.name(.second, "")
        case .play where m.canFinish: pad.name(.main, "Run"); pad.name(.second, "Finish")
        case .play: pad.name(.main, "Run"); pad.name(.second, game.god?.trick ?? (game.god?.oneMap == true ? "" : "Skip"))
        case .open, .note: pad.name(.main, "Keep going"); pad.name(.second, "Skip")
        default: pad.name(.main, ""); pad.name(.second, "")
        }
        switch m.mode {
        case _ where choosing: pad.status.text = rows[at].name
        case .play where battle: pad.status.text = m.status
        case .play: pad.status.text = "\(m.saved) of \(m.total) in the pen" + (m.follow > 0 ? "\n\(m.follow) following you" : "")
        case .open: pad.status.text = (Controls.now.kind == .arrows ? "The arrows walk.\nHold Run to hurry." : "The stick walks.\nHold Run to hurry.") + "\nRunning scares the goats."
        case .note: pad.status.text = "Look at the TV."
        default: pad.status.text = "The maze is loading on the TV."
        }
    }

    private func open(_ o: Over) { over = o; refresh() }
    func use(_ c: Controls) { Controls.now = c; Controls.asked = true; pad.use(c); open(.nothing) }

    private func padMoved(_ way: ControllerView.Way) {
        guard !rows.isEmpty, way != .none, rows.count > 1 else { return }
        if game.god?.battle == true && game.moment.mode == .card && over == .nothing { return game.step(way.x, way.y) }      // its buttons aren't in one row
        let across = game.tvMenu.map { $0.columns } ?? 1       // a card's buttons sit in a row: any direction goes to the next one
        var next = at + way.x + way.y * across
        if way.y > 0 && next >= rows.count && at / across < (rows.count - 1) / across { next = rows.count - 1 }     // down onto a short last line
        if rows.indices.contains(next) { at = next; refresh() }
    }

    /// The arrows or the stick walk; with the big button held it runs. Skip finishes a line of talking, and does the god's own trick where there is one.
    private func drive(again: Bool = false) {
        guard rows.isEmpty, game.moment.mode == .play, game.place == .tv else { return game.steer(.zero) }
        var v = pad.push; let d = hypot(v.dx, v.dy)
        if d > 0 && pad.held.contains(.main) && game.god?.battle != true { v = CGVector(dx: v.dx / d, dy: v.dy / d) }
        game.steer(v, again: again)
    }

    private func pressed(_ key: ControllerView.Key, _ down: Bool) {
        let mode = game.moment.mode, noGod = game.god == nil
        if key == .main && rows.isEmpty && mode == .play { if game.god?.battle == true { game.act(down) }; return drive() }
        guard down else { return }
        switch key {
        case .main where !rows.isEmpty:
            if Date().timeIntervalSince(rowsSince) > 0.4 { rows[at].go() }     // a button already on its way down doesn't choose by accident
        case .second where !rows.isEmpty:
            if over != .nothing { open(.nothing) } else if mode == .paused && !noGod { game.pause(false) } else if noGod && pack != nil { pack = nil; refresh() }
        case .main, .second:
            if mode == .open && game.moment.intro { if key == .second { game.skipIntro() } }
            else if mode == .play && game.moment.canFinish { if finishSince.map({ Date().timeIntervalSince($0) > 1 }) == true { game.finish() } }      // not by a press meant for Skip
            else if mode == .open || mode == .note || mode == .play { game.next() }
        case .menu, .pause:
            if over != .nothing { open(.nothing) }
            else if noGod || mode == .card { if key == .menu { open(.menu) } }
            else if mode == .paused {
                if key == .menu && !listAll { listAll = true; refresh() } else { game.pause(false) }
            } else if mode != .wait { listAll = key == .menu; game.pause(true) }
        }
    }

    private var panelNow = ""
    private func fillPanel(_ m: Moment, _ tv: Bool) {
        let noGod = game.god == nil, asking = over == .controls, paused = !noGod && m.mode == .paused
        scroll.isHidden = tv || !(paused || noGod || asking); shade.isHidden = tv || !paused
        let now = "\(game.god?.id ?? "none")\(paused)\(tv)\(justMoved)\(asking)\(Controls.now.name)\(paused ? m.title + m.text : "")"
        guard now != panelNow else { return }
        panelNow = now
        panel.arrangedSubviews.forEach { $0.removeFromSuperview() }; scroll.contentOffset = .zero
        func add(_ text: String, _ size: CGFloat, _ weight: UIFont.Weight = .regular) {
            guard !text.isEmpty else { return }
            let l = Look.label(size, weight); l.text = text; panel.addArrangedSubview(l)
        }
        if asking {
            add("How do you want to steer on the TV?", 28, .bold); add("You can change it any time in the Menu.", 17)
            for c in Controls.all { panel.addArrangedSubview(Look.button(c.name, main: c == Controls.now) { [weak self] in self?.use(c) }) }
            add(God.version, 14)
            return
        }
        if noGod {
            add("Gods N Goats", 32, .bold); add(God.all.isEmpty ? "The levels are missing from this copy of the app." : "Pick a game.", 18)
            panel.addArrangedSubview(Look.button("TV controls: " + Controls.now.name.lowercased(), main: false) { [weak self] in self?.open(.controls) })
            add(God.version, 14)
            let across = God.all.count > 10 ? 2 : 1       // a long list goes two by two
            var mark: UIView?
            for pack in God.packs {
              if God.packs.count > 1 {
                  panel.addArrangedSubview(UIView()); add(pack.soon ? pack.name + ": coming soon" : pack.name, 22, .bold)
                  if pack.name == game.last?.pack { mark = panel.arrangedSubviews.last }
              }
              if pack.soon { add(pack.gods.map(\.name).joined(separator: ", "), 17); continue }
              let gods = pack.gods.filter { !$0.soon }
              for from in stride(from: 0, to: gods.count, by: across) {
                let line = UIStackView(); line.spacing = 14; line.distribution = .fillEqually; panel.addArrangedSubview(line)
                for g in gods[from..<min(from + across, gods.count)] {
                    let b = Look.button(g.name, main: true) { [weak self] in self?.game.choose(g) }
                    if across > 1 { b.configuration?.contentInsets.leading = 8; b.configuration?.contentInsets.trailing = 8 }      // room for "Persephone" on a small phone
                    line.addArrangedSubview(b)
                }
                while line.arrangedSubviews.count < across { line.addArrangedSubview(UIView()) }
                if across == 1, let about = gods[from].about { panel.setCustomSpacing(6, after: line); add(about, 16); panel.setCustomSpacing(22, after: panel.arrangedSubviews.last ?? line) }
              }
            }
            if let mark {                       // the list opens at the pack you played last
                view.layoutIfNeeded()
                scroll.contentOffset = CGPoint(x: 0, y: max(0, min(panel.convert(mark.frame, to: scroll).minY - 12, scroll.contentSize.height - scroll.bounds.height)))
            }
        }
        if paused {
            let battle = game.god?.battle == true; add(justMoved ? "The TV is gone" : m.title.isEmpty ? "Paused" : m.title, 32, .bold)
            add(justMoved ? "You can carry on here, or connect the TV again." : m.text, 17)
            panel.addArrangedSubview(Look.button("Keep playing", main: true) { [weak self] in self?.game.pause(false) })
            panel.addArrangedSubview(Look.button(battle ? "Start this round over" : "Start this map over", main: false) { [weak self] in self?.game.restart() })
            if game.god?.oneMap != true { panel.addArrangedSubview(Look.button(battle ? "Change players" : "Pick another map", main: false) { [weak self] in self?.game.load() }) }
            if God.all.count > 1 { panel.addArrangedSubview(Look.button("Another game", main: false) { [weak self] in self?.game.choose(nil) }) }
        }
    }

    private func explainTV() {
        let a = UIAlertController(title: "Play on a TV", message: "Swipe down from the top right corner of your iPhone, tap Screen Mirroring, and pick your TV. Close that panel, then turn the phone sideways: the maze is on the TV, and your phone is the controller.\n\nA cable to the TV works too.", preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default)); present(a, animated: true)
    }

    // MARK: Buzzes, so you can keep looking at the TV

    private func feel(_ old: Moment, _ new: Moment) {
        guard new.mode == .play || new.mode == .note, old.mode == .play || old.mode == .note else { return }
        if new.mode == .note && old.mode == .play { notice.notificationOccurred(new.ending ? .success : .warning) }
        else if new.saved > old.saved { notice.notificationOccurred(.success) }
        else if new.lost > old.lost { notice.notificationOccurred(.error) }
        else if new.season != old.season { heavy.impactOccurred() }
        else if new.follow > old.follow { soft.impactOccurred(intensity: 1) }
    }

    // MARK: Turning. The phone never turns by itself while something of iOS is open over the game (Screen Mirroring, a call):
    // a panel that turns under your finger can't be closed. So nothing about turning changes until the game is in front again
    // and has been for a moment, and even then the phone turns only when you turn it, or tap the button that says so.

    private var allowed = UIInterfaceOrientationMask.allButUpsideDown, inFrontSince: Date?, checking = false
    var pretendCovered = false { didSet { sceneChanged() } }        // the automatic check's stand-in for an open panel
    private var inFront: Bool { !pretendCovered && view.window?.windowScene?.activationState == .foregroundActive }
    private var sideways: Bool { view.bounds.width > view.bounds.height }

    @objc private func sceneChanged() { inFrontSince = nil; DispatchQueue.main.async { [weak self] in self?.settle() } }

    private func settle() {
        guard view.window != nil else { return }
        if !inFront { inFrontSince = nil; return }                    // didActivate brings us back here
        let since = inFrontSince ?? Date(); inFrontSince = since
        guard Date().timeIntervalSince(since) > 0.7 else {
            if !checking { checking = true; DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) { [weak self] in self?.checking = false; self?.settle() } }
            return
        }
        let tv = game.place == .tv
        if tv, let help = presentedViewController as? UIAlertController { help.dismiss(animated: true) }
        // once it's sideways with the TV on, it stays sideways, so leaning the phone doesn't turn the controller
        allow(game.staysSideways || tv && (sideways || allowed != .allButUpsideDown) ? .landscape : .allButUpsideDown)
    }
    private func allow(_ new: UIInterfaceOrientationMask) {
        if new != allowed { allowed = new; setNeedsUpdateOfSupportedInterfaceOrientations() }
        setNeedsUpdateOfHomeIndicatorAutoHidden(); setNeedsUpdateOfScreenEdgesDeferringSystemGestures()
    }
    /// The button for a phone whose rotation is locked.
    func turnNow() {
        guard inFront, game.place == .tv else { return }
        allow(.landscape)
        view.window?.windowScene?.requestGeometryUpdate(.iOS(interfaceOrientations: .landscape)) { _ in }
    }
    private func makeTurn(_ safe: UILayoutGuide) {
        turn.axis = .vertical; turn.spacing = 18; turn.alignment = .center; turn.isHidden = true
        let a = Look.label(30, .bold), b = Look.label(18)
        a.text = "The maze is on the TV"; b.text = "Close Screen Mirroring if it's still open. Then turn your phone sideways."
        let go = Look.button("Turn it for me", main: true) { [weak self] in self?.turnNow() }
        for v in [a, b, go] as [UIView] { turn.addArrangedSubview(v) }
        NSLayoutConstraint.activate([turn.centerYAnchor.constraint(equalTo: safe.centerYAnchor), turn.centerXAnchor.constraint(equalTo: safe.centerXAnchor),
                                     turn.widthAnchor.constraint(lessThanOrEqualTo: safe.widthAnchor, constant: -48)])
    }
    private var wasSideways = false
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        if sideways != wasSideways { wasSideways = sideways; refresh() }
    }

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { allowed }
    override var prefersHomeIndicatorAutoHidden: Bool { allowed == .landscape || game.moment.mode == .play }
    /// Not the top edge: Control Center opens there, and it's the way to stop Screen Mirroring.
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { allowed == .landscape || game.moment.mode == .play ? [.left, .right, .bottom] : [] }
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }
}
