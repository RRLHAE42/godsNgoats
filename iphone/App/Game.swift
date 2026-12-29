import CoreMotion
import UIKit
import WebKit

/// What the maze says is going on (bridge.js, report()).
struct Moment: Equatable {
    enum Mode: String { case wait, card, open, note, play, paused }
    struct Choice: Equatable { var label: String; var on: Bool }
    var mode = Mode.wait
    var title = "", text = "", pick = ""
    var choices: [Choice] = []
    var saved = 0, total = 0, follow = 0, faint = 0, lost = 0
    var season = ""
    /// An intro that only a button called "Skip intro" ends, and a round that can be finished with fewer goats.
    var intro = false, canFinish = false, ending = false
    /// Battle mode: what the controller says, what the big button does, and which of the page's buttons it is on.
    var status = "", act = "", at: Int?

    init() {}
    init(_ d: [String: Any]) {
        func n(_ key: String) -> Int { (d[key] as? NSNumber)?.intValue ?? 0 }
        mode = Mode(rawValue: d["mode"] as? String ?? "") ?? .wait
        title = d["title"] as? String ?? ""; text = d["text"] as? String ?? ""; pick = d["pick"] as? String ?? ""
        choices = (d["buttons"] as? [[String: Any]] ?? []).map {
            Choice(label: $0["label"] as? String ?? "", on: ($0["on"] as? NSNumber)?.boolValue ?? false)
        }
        saved = n("saved"); total = n("total"); follow = n("follow"); faint = n("faint"); lost = n("lost")
        season = d["season"] as? String ?? ""
        status = d["status"] as? String ?? ""; act = d["act"] as? String ?? ""; at = (d["at"] as? NSNumber)?.intValue
        ending = (d["ending"] as? NSNumber)?.boolValue ?? false; intro = (d["intro"] as? NSNumber)?.boolValue ?? false; canFinish = (d["finish"] as? NSNumber)?.boolValue ?? false
    }
}

/// One god's level inside the app. The list is Game/gods.json, which get-levels.sh writes from gods.txt.
struct God: Decodable, Equatable {
    let id: String, name: String, page: String, pack: String
    /// One line about it for the list, whether it is steered by leaning the phone when there's no TV, and whether it has just the one map.
    var about: String?, tilt: Bool?, oneMap: Bool?
    /// Named in the list as Coming soon; its level isn't in the app.
    var soon: Bool { page.isEmpty }
    /// Two players: the page has its own buttons, and the other player steers from a second phone (Friend.swift).
    var battle: Bool { id.hasPrefix("battle-") }
    /// What the controller's second button is called while you play, for a god with a trick of its own (bridge.js, next()).
    var trick: String? { ["psyche": "Lamp", "aeolus": "Wind", "gaia": "Stamp", "heracles": "Call", "themis": "Park", "hecate": "Shout"][id] }

    static let folder = Bundle.main.bundleURL.appendingPathComponent("Game", isDirectory: true)
    static let listed: [God] = (try? JSONDecoder().decode([God].self, from: Data(contentsOf: folder.appendingPathComponent("gods.json")))) ?? []
    /// The gods that can be played.
    static let all = listed.filter { !$0.soon }
    /// The culture packs, in the list's order. A pack whose gods are all still to come is marked so.
    struct Pack: Equatable { let name: String; var gods: [God]; var soon: Bool { gods.allSatisfy(\.soon) } }
    static let packs: [Pack] = listed.reduce(into: []) { all, g in
        if let i = all.firstIndex(where: { $0.name == g.pack }) { all[i].gods.append(g) } else { all.append(Pack(name: g.pack, gods: [g])) }
    }
    /// Which build is on the phone, for the first screen (Game/version.txt).
    static let version = ((try? String(contentsOf: folder.appendingPathComponent("version.txt"), encoding: .utf8)) ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
}

/// A list on the TV that the controller chooses from. A long list goes side by side.
struct TVMenu: Equatable {
    var title: String, text: String, rows: [String], at: Int
    var columns: Int { rows.count <= 6 ? 1 : rows.count <= 12 ? 2 : 3 }
}

/// The game itself: the level's own page in one web view, which moves between the phone and the TV, so a maze carries on where it was.
@MainActor
final class Game: NSObject {
    static let shared = Game()
    enum Place { case phone, tv }

    private(set) var place = Place.phone
    private(set) var moment = Moment()
    /// The god being played. None while the list of gods is up, which is where the app starts.
    private(set) var god: God?
    /// The last god played, so the list opens where you were.
    private(set) var last: God?
    /// Called with the old and the new moment, and whenever the maze moves between the phone and the TV.
    var changed: ((Moment, Moment) -> Void)?
    var moved: (() -> Void)?
    var tvMenu: TVMenu? { didSet { if tvMenu != oldValue { tvMenuChanged?() } } }
    var tvMenuChanged: (() -> Void)?

    let web: WKWebView
    private weak var phoneHome: UIView?
    private var stick = CGVector.zero, sent = CGVector.zero, sending = false

    private(set) lazy var lean = Lean(web)

    private override init() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: config)
        super.init()
        if let url = Bundle.main.url(forResource: "bridge", withExtension: "js"), let js = try? String(contentsOf: url, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web.configuration.userContentController.add(Weak(self), name: "goats")
        web.navigationDelegate = self
        web.uiDelegate = self
        web.isOpaque = false
        web.backgroundColor = Look.deep
        web.scrollView.backgroundColor = Look.deep
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.allowsLinkPreview = false
        #if DEBUG
        web.isInspectable = true
        #endif
        Friend.shared.tell = { [weak self] in self?.run("window.LINK&&" + $0) }
        load()
    }

    func load() {
        moment = Moment(); leanIfNeeded(); Friend.shared.forget()
        web.isHidden = god == nil
        if let god { web.loadFileURL(God.folder.appendingPathComponent(god.page), allowingReadAccessTo: God.folder) }
        else { web.loadHTMLString("", baseURL: nil) }          // stops the last god's maze and its sounds
    }

    /// Another god, or none to get the list back.
    private func leanIfNeeded() { lean.on = god?.tilt == true && place == .phone && moment.mode == .play }
    /// A game that is steered by leaning stays sideways while it is on the phone, so leaning never turns the picture.
    var staysSideways: Bool { god?.tilt == true && place == .phone && [.play, .open, .note, .paused].contains(moment.mode) }

    func choose(_ new: God?) {
        if let old = god { last = old }
        god = new; stick = .zero; sent = .zero
        load(); moved?()
    }

    // MARK: Where the maze is

    func show(in home: UIView, place: Place) {
        if place == .phone { phoneHome = home; if self.place == .tv { return } }
        let wasPlaying = moment.mode == .play
        if wasPlaying { pause(true) }
        self.place = place
        watchTV(); leanIfNeeded()
        web.removeFromSuperview()
        web.frame = home.bounds
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.isScrollEnabled = place == .phone
        home.insertSubview(web, at: 0)
        tellPlace()
        moved?()
    }

    /// iOS doesn't always say that the TV went away (seen on a simulated iOS 27), and then the phone would stay a controller
    /// with nothing to look at. So while the maze is on the TV, this looks once a second whether the TV is still there; two
    /// misses in a row bring the maze back to the phone.
    private var watch: Timer?, misses = 0
    private func watchTV() {
        watch?.invalidate(); watch = nil; misses = 0
        guard place == .tv else { return }
        watch = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in MainActor.assumeIsolated { self?.lookForTV() } }
    }
    private func lookForTV() {
        guard place == .tv else { return watchTV() }
        let gone = whyGone
        misses = gone == nil ? 0 : misses + 1
        guard gone != nil, misses >= 2 else { return }
        #if DEBUG
        print("SELFTEST NOTE the TV went away without a word: \(gone ?? "")"); fflush(stdout)
        #endif
        leaveTV()
    }
    private var whyGone: String? {
        guard let scene = web.window?.windowScene else { return "no window" }
        if scene.activationState == .unattached { return "its scene is unattached" }
        if !UIApplication.shared.connectedScenes.contains(scene) { return "its scene is not connected" }
        if !UIScreen.screens.contains(scene.screen) { return "its screen is not there" }
        return nil
    }

    func leaveTV() {
        guard place == .tv else { return }
        place = .phone
        if moment.mode == .play { pause(true) }
        if let phoneHome { show(in: phoneHome, place: .phone) }
    }

    /// AI assumption: on a TV the maze is laid out as if the picture were 1120 dots wide, so seven rows of tiles fill it from top to bottom, and drawn at the TV's full sharpness.
    func tellPlace() {
        let onTV = place == .tv
        let zoom = onTV ? max(0.5, web.bounds.width / 1120) : 1
        web.pageZoom = zoom
        let scale = web.window?.windowScene?.screen.scale ?? 1
        run("window.GNG_APP&&GNG_APP.tv(\(onTV),\(onTV ? zoom * scale : 0))")
    }

    // MARK: What the phone tells the maze

    /// The stick, -1 to 1 each way. Sent one at a time, always the newest, so a slow moment never builds up a queue.
    /// again: say it even if it hasn't changed, because the maze let go of the stick itself (a pause, or the Siren's stop).
    func steer(_ v: CGVector, again: Bool = false) { stick = v; if again { sent = CGVector(dx: 9, dy: 9) }; pump() }
    /// Which button on the level's card the controller is on.
    func point(at i: Int) { run("window.GNG_APP&&GNG_APP.point(\(i))") }
    private func pump() {
        guard !sending, stick != sent else { return }
        sending = true; sent = stick
        let v = stick
        web.evaluateJavaScript(String(format: "window.GNG_APP&&GNG_APP.stick(%.3f,%.3f)", v.dx, v.dy)) { [weak self] _, _ in
            self?.sending = false; self?.pump()
        }
    }
    func press(_ i: Int) { run("GNG_APP.press(\(i))") }
    /// Battle mode: the big button held (run, sing or howl), and one step to the next button on its page.
    func act(_ on: Bool) { run("window.GNG_APP&&GNG_APP.act(\(on))") }
    func step(_ x: Int, _ y: Int) { run("GNG_APP.step(\(x),\(y))") }
    func skipIntro() { run("GNG_APP.skipIntro()") }
    func finish() { run("GNG_APP.finish()") }
    func next() { run("GNG_APP.next()") }
    func pause(_ on: Bool) { stick = .zero; run("window.GNG_APP&&GNG_APP.pause(\(on))") }
    func restart() { run("GNG_APP.restart()") }
    func pauseIfPlaying() { if moment.mode == .play { pause(true) } }

    private func run(_ js: String) { web.evaluateJavaScript(js + ";0") { _, error in
        #if DEBUG
        if let error { print("GAME js error:", js, error) }
        #endif
    } }
}

extension Game: WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any] else { return }
        if body["ready"] != nil {
            sent = .zero; stick = .zero; tellPlace()
            if god?.tilt == true { run("GNG_APP.tiltOn()") }
            run("window.GNG_APP&&GNG_APP.gods([" + God.all.map { "\"\($0.id)\"" }.joined(separator: ",") + "])")       // so a level only offers a next god that is here
            return
        }
        if let link = body["link"] as? [String: Any] { if god?.battle == true { Friend.shared.ask(link) }; return }
        let old = moment; moment = Moment(body)
        leanIfNeeded()
        if moment != old { changed?(old, moment) }
    }

    // Only the chosen god's own page opens, never a website. A level's "Next" button picks the next god from the app's list.
    func webView(_ web: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        let ok = action.request.url.map { url in
            url.absoluteString == "about:blank" || (url.isFileURL && god.map { url.path.hasSuffix("/Game/" + $0.page) } ?? false)
        } ?? false
        decisionHandler(ok ? .allow : .cancel)
        guard !ok, let url = action.request.url, url.isFileURL, god != nil else { return }
        let to = url.lastPathComponent.replacingOccurrences(of: "-v2", with: "")
        if let next = God.all.first(where: { $0.id == to }) { choose(next) } else if to == "gods" { choose(nil) }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { load() }

    // AI assumption: this app steers by thumb only, so the maze doesn't ask to read the phone's tilt.
    func webView(_ web: WKWebView, requestDeviceOrientationAndMotionPermissionFor origin: WKSecurityOrigin, initiatedByFrame frame: WKFrameInfo,
                 decisionHandler: @escaping @MainActor (WKPermissionDecision) -> Void) { decisionHandler(.deny) }
}

/// Reads how the phone is held, for the games that are steered by leaning it. The way it's held when it first rests sideways is "stand still".
@MainActor
final class Lean {
    private let motion = CMMotionManager()
    private weak var web: WKWebView?
    private var before: CMAcceleration?, way = UIInterfaceOrientation.unknown, still = 0, feeding = false, busy = false
    init(_ web: WKWebView) { self.web = web }

    var on = false {
        didSet {
            guard on != oldValue else { return }
            rest()
            guard on, motion.isDeviceMotionAvailable else { return motion.stopDeviceMotionUpdates() }
            motion.deviceMotionUpdateInterval = 1 / 60
            motion.startDeviceMotionUpdates(to: .main) { [weak self] m, _ in
                guard let g = m?.gravity else { return }
                MainActor.assumeIsolated { self?.feel(g) }
            }
        }
    }
    private func rest() {
        still = 0; before = nil
        if feeding { feeding = false; web?.evaluateJavaScript("GNG_APP.level();0") }
    }

    func feel(_ g: CMAcceleration) {
        guard on, let now = web?.window?.windowScene?.effectiveGeometry.interfaceOrientation, now.isLandscape else { return rest() }
        if now != way { way = now; rest() }
        // the pull of the ground as the screen sees it: right, and up
        let right = now == .landscapeRight ? -g.y : g.y, up = now == .landscapeRight ? g.x : -g.x
        if !feeding {
            let moved = before.map { abs($0.x - g.x) + abs($0.y - g.y) + abs($0.z - g.z) } ?? 1
            before = g; still = moved < 0.04 && abs(right) < 0.6 ? still + 1 : 0
            guard still > 20 else { return }
            feeding = true
        }
        guard !busy else { return }
        busy = true
        let b = atan2(-up, -g.z) * 180 / .pi, r = asin(max(-1, min(1, right))) * 180 / .pi
        web?.evaluateJavaScript(String(format: "GNG_APP.tilt(%.2f,%.2f);0", b, r)) { [weak self] _, _ in self?.busy = false }
    }
}

/// The web view keeps its message handler forever; this keeps that from mattering.
private final class Weak: NSObject, WKScriptMessageHandler {
    weak var to: (any WKScriptMessageHandler)?
    init(_ to: any WKScriptMessageHandler) { self.to = to }
    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) { to?.userContentController(c, didReceive: m) }
}
