#if DEBUG
import UIKit

/// The automatic check that runs on a simulated iPhone with a simulated TV (tools/check.sh starts it with -selftest).
/// It works the controller through the same code as real thumbs. It is not in a Release build.
@MainActor
enum SelfTest {
    static func startIfAsked(_ pad: ControllerView) {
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
        if !real, let scene = pad.window?.windowScene {
            let b = scene.coordinateSpace.bounds, h = min(b.height, b.width * 9 / 16), tv = UIWindow(windowScene: scene)
            tv.frame = CGRect(x: (b.width - h * 16 / 9) / 2, y: (b.height - h) / 2, width: h * 16 / 9, height: h)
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
        say(String(format: "stick: half %.2f, full %.2f, past the ring %.2f tiles", half, full, past))
        say(half > 0.2 && full > half && past > full ? "ok the joystick has speeds" : "FAIL the joystick's speeds"); if game.moment.mode == .note { await tap(pad, .main) }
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
        if God.all.count > 1 {            // the check gives the app a second god to try the list with
            await tap(pad, .menu); for _ in 0..<3 { await tap(pad, 0, 1) }; await tap(pad, .main); say("list \(game.tvMenu?.rows ?? []) at \(game.tvMenu?.at ?? -1)"); await shot("5-controls")
            await tap(pad, 0, 1); await tap(pad, .main); say(Controls.now == Controls(kind: .arrows, side: .right) ? "ok controls changed from the TV's menu" : "FAIL controls are \(Controls.now.name)")
            phone.use(Controls()); await wait(0.6); for _ in 0..<4 { await tap(pad, 0, 1) }; say("on \(pad.status.text ?? "")"); await tap(pad, .main)
            guard await until("back on the list of gods", 5, { game.god == nil }) else { return done() }
            await wait(1); await tap(pad, 0, 1); await shot("6-tv-gods"); await tap(pad, .main)
            guard await until("second god's card", 60, { game.god == God.all[1] && game.moment.mode == .card }) else { return done() }
            await wait(1); guard await start(pad) else { return done() }
        }
        phone.pretendCovered = true          // stopping the mirroring happens in that same panel
        say("TVOFF"); if standIn != nil { game.leaveTV(); standIn?.isHidden = true; standIn = nil }
        guard await until("maze back on the phone", 30, { game.place == .phone }) else { return done() }
        await wait(1); say(game.moment.mode == .paused ? "ok paused when the TV went" : "FAIL not paused when the TV went: \(game.moment.mode)")
        await wait(1.5); say(!upright() && !free() ? "ok nothing turns back while a panel is open" : "FAIL it turned back under an open panel")
        phone.pretendCovered = false; await wait(2.5); say(free() ? "ok free to turn again" : "FAIL still held sideways")
        await shot("7-tv-gone"); game.pause(false); await wait(1.5); say("phone page \(await peek())"); await shot("8-phone-playing")
        done()
    }
    private static func done() { say("DONE") }
}
#endif
