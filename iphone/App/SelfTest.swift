#if DEBUG
import UIKit

/// The automatic check that runs on a simulated iPhone with a simulated TV (tools/check.sh starts it with -selftest).
/// It works the controller through the same code as real thumbs. It is not in a Release build.
@MainActor
enum SelfTest {
    static func startIfAsked(_ pad: ControllerView) {
        if ProcessInfo.processInfo.arguments.contains("-tvtest") { Task { await tvOnly(pad) }; return }
        guard ProcessInfo.processInfo.arguments.contains("-selftest") else { return }
        Task { await run(pad) }
    }
    private static func say(_ s: String) { print("SELFTEST " + s); fflush(stdout) }
    private static func wait(_ s: Double) async { try? await Task.sleep(nanoseconds: UInt64(s * 1e9)) }
    private static func until(_ what: String, _ limit: Double = 60, _ ok: () -> Bool) async -> Bool {
        var t = 0.0
        while !ok() { if t > limit { say("FAIL waited for \(what); mode=\(Game.shared.moment.mode) place=\(Game.shared.place)"); return false }; await wait(0.1); t += 0.1 }
        say("ok \(what)"); return true
    }
    private static func peek() async -> [String: Any] {
        (try? await Game.shared.web.evaluateJavaScript("GNG_APP.peek()")) as? [String: Any] ?? [:]
    }
    private static func hero() async -> CGPoint {
        let h = await peek()["hero"] as? [NSNumber] ?? [0, 0]; return CGPoint(x: h[0].doubleValue, y: h[1].doubleValue)
    }
    /// When the simulator doesn't hand the app a TV, the TV's screen is shown over the phone's, and hidden for the phone's picture.
    private static var standIn: UIWindow?
    /// Taking a picture can be slow, so this waits until check.sh says it has it.
    private static func picture(_ name: String) async {
        say("SHOT \(name)")
        guard let dir = ProcessInfo.processInfo.environment["SHOTS"] else { return await wait(5) }
        var t = 0.0; while !FileManager.default.fileExists(atPath: "\(dir)/\(name).done") && t < 90 { await wait(0.3); t += 0.3 }
    }
    private static func shot(_ name: String) async {
        await picture(name)
        if let standIn { standIn.isHidden = true; await wait(0.5); await picture(name + "-pad"); standIn.isHidden = false; await wait(0.5) }
    }

    private static func tap(_ pad: ControllerView, _ k: ControllerView.Key) async { pad.press(k); await wait(0.12); pad.lift(k); await wait(0.5) }
    private static func tap(_ pad: ControllerView, _ x: Int, _ y: Int) async { pad.set(.init(x: x, y: y)); await wait(0.12); pad.set(.none); await wait(0.3) }

    /// Tries each way in turn, and says how far the shepherd went.
    private static func walk(_ pad: ControllerView, run: Bool) async -> Double {
        var best = 0.0
        if run { pad.press(.main) }
        for (dx, dy) in [(1, 0), (0, 1), (-1, 0), (0, -1)] {
            let a = await hero()
            pad.set(.init(x: dx, y: dy)); await wait(0.8); pad.set(.none); await wait(0.5)
            let b = await hero()
            say(String(format: "pad (%d,%d) run %d: moved %.2f, %.2f", dx, dy, run ? 1 : 0, b.x - a.x, b.y - a.y))
            best = max(best, hypot(b.x - a.x, b.y - a.y))
        }
        if run { pad.lift(.main) }
        return best
    }
    private static func push(_ pad: ControllerView, _ c: CGPoint, _ far: CGFloat) async -> Double {      // there and back, down and up
        var best = 0.0
        for y in [1.0, -1.0] {
            let a = await hero(); pad.land(c); for k in 1...6 { pad.steer(CGPoint(x: c.x, y: c.y + far * y * CGFloat(k) / 6)); await wait(0.02) }
            await wait(0.7); pad.rest(); await wait(0.5); let b = await hero(); best = max(best, hypot(b.x - a.x, b.y - a.y))
        }
        return best
    }
    private static func start(_ pad: ControllerView) async -> Bool {
        await wait(0.6); await tap(pad, .main)
        guard await until("opening scene, picked with the controller", 10, { Game.shared.moment.mode == .open }) else { return false }
        await wait(0.5); await tap(pad, .second)
        return await until("playing", 15, { Game.shared.moment.mode == .play })
    }

    private static func goOn(_ pad: ControllerView) async { for _ in 0..<4 where Game.shared.moment.mode == .note { await tap(pad, .main) } }

    /// From one god's maze to another's, all from the controller: menu, god list, map, walking, pause, controls.
    private static func visit(_ pad: ControllerView, _ i: Int) async -> Bool {
        let game = Game.shared, god = God.all[i]
        await tap(pad, .menu); await wait(0.3)
        guard let to = game.tvMenu?.rows.firstIndex(of: "Another god") else { say("FAIL no way to another god: \(game.tvMenu?.rows ?? [])"); return false }
        for _ in 0..<to { await tap(pad, 0, 1) }; await tap(pad, .main)
        guard await until("the god list", 10, { game.god == nil }) else { return false }
        await wait(1); let across = game.tvMenu?.columns ?? 1      // the list stands in columns: down first, then across
        for _ in 0..<(i / across) { await tap(pad, 0, 1) }; for _ in 0..<(i % across) { await tap(pad, 1, 0) }
        if i == 1 || i == God.all.count - 1 { await shot(i == 1 ? "6-tv-gods" : "6-tv-gods-last") }
        await tap(pad, .main)
        guard await until("\(god.name): card", 60, { game.god == god && game.moment.mode == .card }) else { return false }
        await wait(1.5); say("\(god.name): maps \(game.moment.choices.map(\.label))"); await shot("god-\(god.id)-card")
        guard await start(pad) else { say("FAIL \(god.name) doesn't start"); return false }
        await wait(0.5); let walked = await walk(pad, run: false); await goOn(pad); let ran = await walk(pad, run: true); await goOn(pad)
        say(String(format: "%@ \(god.name): walks %.2f, runs %.2f tiles", walked > 0.5 && ran > walked ? "ok" : "FAIL", walked, ran))
        await shot("god-\(god.id)-maze"); await goOn(pad)
        await tap(pad, .pause); let paused = game.moment.mode == .paused; await tap(pad, .pause); await wait(0.3); await goOn(pad)
        say(paused && game.moment.mode == .play ? "ok \(god.name): pauses and goes on" : "FAIL \(god.name): pause, now \(game.moment.mode)")
        await tap(pad, .menu); for _ in 0..<3 { await tap(pad, 0, 1) }; await tap(pad, .main); let four = game.tvMenu?.rows == Controls.all.map(\.name)
        await tap(pad, 0, 1); await tap(pad, .main); let changed = Controls.now == Controls.all[1]
        (pad.window?.rootViewController as? PhoneViewController)?.use(Controls()); await tap(pad, .second); await wait(0.3); await goOn(pad)
        say(four && changed && game.moment.mode == .play ? "ok \(god.name): controls change from its menu" : "FAIL \(god.name): controls \(four) \(changed) \(game.moment.mode)")
        return true
    }

    private static func run(_ pad: ControllerView) async {
        let game = Game.shared
        guard let phone = pad.window?.rootViewController as? PhoneViewController else { say("FAIL no phone screen"); return done() }
        await wait(1); say(Controls.asked ? "FAIL the first start doesn't ask for controls" : "ok the first start asks for controls"); await picture("0-ask")
        phone.use(Controls()); await wait(0.5); say(game.god == nil ? "ok starts on the list of gods, \(God.version)" : "FAIL no list of gods"); await shot("0-gods")
        game.choose(God.all.first)
        guard await until("card on the phone", 60, { game.moment.mode == .card && game.place == .phone }) else { return done() }
        await shot("1-phone-card")
        phone.pretendCovered = true          // as if Screen Mirroring were still open over the game
        say("TVON")
        var t = 0.0; while game.place != .tv && t < 25 { await wait(0.5); t += 0.5 }
        if game.place == .tv { await wait(6); say("the simulator's TV \(game.place == .tv ? "stays" : "went away again")") }
        let real = game.place == .tv
        if real { say("ok the simulator's TV arrived") } else {
            say("note: no TV from the simulator, so a window stands in for it")
            game.show(in: pad, place: .tv)
        }
        func upright() -> Bool { phone.view.bounds.height > phone.view.bounds.width }
        func free() -> Bool { phone.supportedInterfaceOrientations == .allButUpsideDown }
        await wait(2.5); say(upright() && free() ? "ok nothing turns while a panel is open" : "FAIL it turned under an open panel"); await picture("2-turn-your-phone")
        phone.pretendCovered = false; await wait(2.5); say(upright() && free() ? "ok with the panel closed it waits for you to turn it" : "FAIL it turned by itself")
        phone.turnNow(); await wait(2.5); say(!upright() && phone.supportedInterfaceOrientations == .landscape ? "ok the button turns it, and it stays sideways" : "FAIL the button doesn't turn it")
        if real {                         // a short play on the simulator's own TV, then a stand-in for the rest: taking its picture drops that TV
            guard await start(pad) else { return done() }
            let on = await walk(pad, run: false); await wait(5)
            say(on > 0.5 && game.place == .tv ? "ok plays on the simulator's own TV" : "FAIL on the simulator's own TV: \(on), \(game.place)")
            say("TVOFF"); guard await until("that TV is off", 30, { game.place == .phone }) else { return done() }
            game.choose(God.all.first); guard await until("card again", 60, { game.moment.mode == .card }) else { return done() }
            await wait(1); game.show(in: pad, place: .tv); await wait(2); phone.turnNow(); await wait(2.5)
        }
        if let scene = pad.window?.windowScene {
            let b = scene.coordinateSpace.bounds, h = min(b.height, b.width * 9 / 16), tv = UIWindow(windowScene: scene)
            tv.bounds = CGRect(x: 0, y: 0, width: 1280, height: 720); tv.center = CGPoint(x: b.midX, y: b.midY)      // a TV's own size, shown smaller
            tv.transform = CGAffineTransform(scaleX: h / 720, y: h / 720)
            tv.windowLevel = .normal + 1; tv.rootViewController = TVViewController(); tv.isHidden = false; standIn = tv
        }
        guard await until("maze moved to the TV", 5, { game.place == .tv }) else { return done() }
        await wait(3); say("tv page \(await peek())"); say("choices \(game.moment.choices.map(\.label))")
        say(pad.bounds.width > pad.bounds.height ? "ok the phone is sideways" : "FAIL the phone is still upright \(pad.bounds.size)")
        say("size \(pad.bounds.size) safe \(pad.safeAreaInsets) spots \(pad.spots)")
        await tap(pad, 1, 0); say("pointing at \(pad.status.text ?? "")"); await shot("2-tv-card"); await tap(pad, -1, 0)
        guard await start(pad) else { return done() }
        await wait(0.5)
        let walked = await walk(pad, run: false); if game.moment.mode == .note { await tap(pad, .main) }
        let ran = await walk(pad, run: true); if game.moment.mode == .note { await tap(pad, .main) }
        say(walked > 0.5 ? "ok the pad walks the shepherd" : "FAIL the pad doesn't move the shepherd")
        say(String(format: "walk %.2f tiles, run %.2f tiles", walked, ran))
        await wait(0.6); let a = await hero(); await wait(1); let b = await hero()
        say(hypot(b.x - a.x, b.y - a.y) < 0.05 ? "ok lets go, stands still" : "FAIL keeps moving after letting go")
        phone.use(Controls(kind: .joystick, side: .right)); await wait(0.4); say("controls: \(Controls.now.name), stick at \(pad.spots["pad"] ?? .zero), Run at \(pad.spots["main"] ?? .zero), screen \(pad.bounds.width) wide")
        let c = pad.spots["pad"] ?? .zero, half = await push(pad, c, 34), full = await push(pad, c, 72), past = await push(pad, c, 110)
        say(String(format: "stick: half %.2f, full %.2f, pushed too far %.2f tiles", half, full, past))
        say(half > 0.2 && full > half && abs(past - full) < 0.6 ? "ok the joystick has speeds, and never runs by itself" : "FAIL the joystick's speeds"); if game.moment.mode == .note { await tap(pad, .main) }
        pad.land(c); pad.steer(CGPoint(x: c.x + 40, y: c.y - 40)); await shot("3-joystick-right"); pad.rest(); if game.moment.mode == .note { await tap(pad, .main) }
        phone.use(Controls()); await wait(0.3)
        await shot("3-tv-playing"); if game.moment.mode == .note { await tap(pad, .main) }
        await tap(pad, .pause)
        guard await until("paused", 5, { game.moment.mode == .paused }) else { return done() }
        let c1 = await peek()["clock"] as? Double ?? 0; await shot("4-paused")
        let c2 = await peek()["clock"] as? Double ?? 0; say(c1 == c2 ? "ok the clock stops in a pause" : "FAIL the clock ran in a pause \(c1) \(c2)")
        await tap(pad, .menu); await tap(pad, 0, 1); say("menu \(game.tvMenu?.rows ?? []) at \(game.tvMenu?.at ?? -1)"); await shot("5-menu")
        await tap(pad, .second)
        guard await until("playing again", 5, { game.moment.mode == .play }) else { return done() }
        for i in God.all.indices.dropFirst() { guard await visit(pad, i) else { return done() } }
        phone.pretendCovered = true          // stopping the mirroring happens in that same panel
        say("TVOFF"); if standIn != nil { game.leaveTV(); standIn?.isHidden = true; standIn = nil }
        guard await until("maze back on the phone", 30, { game.place == .phone }) else { return done() }
        await wait(1); say(game.moment.mode == .paused ? "ok paused when the TV went" : "FAIL not paused when the TV went: \(game.moment.mode)")
        await wait(1.5); say(!upright() && !free() ? "ok nothing turns back while a panel is open" : "FAIL it turned back under an open panel")
        phone.pretendCovered = false; await wait(2.5); say(free() ? "ok free to turn again" : "FAIL still held sideways")
        await shot("7-tv-gone"); game.pause(false); await wait(1.5); say("phone page \(await peek())"); await shot("8-phone-playing")
        for god in God.all {              // and each one from the phone's own list, with no TV
            game.choose(nil); await wait(0.8); game.choose(god)
            guard await until("\(god.name): card on the phone alone", 60, { game.god == god && game.moment.mode == .card && game.place == .phone }) else { return done() }
            await wait(1); await picture("phone-\(god.id)")
        }
        done()
    }
    /// Only the TV coming and going, three times, with everything iOS says about it.
    private static func tvOnly(_ pad: ControllerView) async {
        let game = Game.shared, t0 = Date()
        func log(_ x: String) { say(String(format: "%6.1f ", Date().timeIntervalSince(t0)) + x) }
        for n in [UIScene.willConnectNotification, UIScene.didDisconnectNotification, UIScene.didActivateNotification, UIScene.willDeactivateNotification,
                  UIScene.didEnterBackgroundNotification, UIScene.willEnterForegroundNotification, UIScreen.didConnectNotification, UIScreen.didDisconnectNotification, UIScreen.modeDidChangeNotification] {
            NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { note in
                MainActor.assumeIsolated { log("NOTE \(n.rawValue) \((note.object as? UIScene)?.session.role.rawValue.suffix(24) ?? "screen")") }
            }
        }
        func now() -> String {
            let scenes = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.map { "\($0.session.role.rawValue.suffix(14)):\($0.activationState.rawValue):\(Int($0.screen.bounds.width))" }.sorted()
            return "place \(game.place) scenes \(scenes) screens \(UIScreen.screens.count) web in \(game.web.window?.windowScene.map { "\($0.activationState.rawValue)" } ?? "none")"
        }
        func watch(_ limit: Double, _ stop: () -> Bool) async -> Bool {
            var last = "", t = 0.0
            while t < limit { let x = now(); if x != last { log(x); last = x }; if stop() { return true }; await wait(0.25); t += 0.25 }
            return false
        }
        await wait(1); if let p = pad.window?.rootViewController as? PhoneViewController { p.use(Controls()) }
        for round in 1...3 {
            game.choose(God.all.first); _ = await watch(60) { game.moment.mode == .card }
            log("ROUND \(round)"); say("TVON"); log(await watch(40) { game.place == .tv } ? "arrived" : "never arrived")
            _ = await watch(8) { false }
            if round > 1 { (pad.window?.rootViewController as? PhoneViewController)?.turnNow(); await wait(2); log("playing \(await start(pad))"); _ = await watch(8) { false } }
            say("TVOFF"); log(await watch(90) { game.place == .phone } ? "GONE ok" : "STILL THERE after 90 s")
            _ = await watch(5) { false }
        }
        done()
    }
    private static func done() { say("DONE") }
}
#endif
