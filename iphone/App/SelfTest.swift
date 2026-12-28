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
    private static func shot(_ name: String) async { say("SHOT \(name)"); await wait(8) }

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
    private static func start(_ pad: ControllerView) async -> Bool {
        await wait(0.6); await tap(pad, .main)
        guard await until("opening scene, picked with the controller", 10, { Game.shared.moment.mode == .open }) else { return false }
        await wait(0.5); await tap(pad, .second)
        return await until("playing", 15, { Game.shared.moment.mode == .play })
    }

    private static func run(_ pad: ControllerView) async {
        let game = Game.shared
        await wait(1); say(game.god == nil ? "ok starts on the list of gods, \(God.version)" : "FAIL no list of gods"); await shot("0-gods")
        game.choose(God.all.first)
        guard await until("card on the phone", 60, { game.moment.mode == .card && game.place == .phone }) else { return done() }
        await shot("1-phone-card")
        say("TVON")
        guard await until("maze moved to the TV", 60, { game.place == .tv }) else { return done() }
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
        await shot("3-tv-playing"); if game.moment.mode == .note { await tap(pad, .main) }
        await tap(pad, .pause)
        guard await until("paused", 5, { game.moment.mode == .paused }) else { return done() }
        let c1 = await peek()["clock"] as? Double ?? 0; await shot("4-paused")
        let c2 = await peek()["clock"] as? Double ?? 0; say(c1 == c2 ? "ok the clock stops in a pause" : "FAIL the clock ran in a pause \(c1) \(c2)")
        await tap(pad, .menu); await tap(pad, 0, 1); say("menu \(game.tvMenu?.rows ?? []) at \(game.tvMenu?.at ?? -1)"); await shot("5-menu")
        await tap(pad, .second)
        guard await until("playing again", 5, { game.moment.mode == .play }) else { return done() }
        if God.all.count > 1 {            // the check gives the app a second god to try the list with
            await tap(pad, .menu); for _ in 0..<3 { await tap(pad, 0, 1) }; await tap(pad, .main)
            guard await until("back on the list of gods", 5, { game.god == nil }) else { return done() }
            await wait(1); await tap(pad, 0, 1); await shot("6-tv-gods"); await tap(pad, .main)
            guard await until("second god's card", 60, { game.god == God.all[1] && game.moment.mode == .card }) else { return done() }
            await wait(1); guard await start(pad) else { return done() }
        }
        say("TVOFF")
        guard await until("maze back on the phone", 30, { game.place == .phone }) else { return done() }
        await wait(1); say(game.moment.mode == .paused ? "ok paused when the TV went" : "FAIL not paused when the TV went: \(game.moment.mode)")
        await shot("7-tv-gone"); game.pause(false); await wait(1.5); say("phone page \(await peek())"); await shot("8-phone-playing")
        done()
    }
    private static func done() { say("DONE") }
}
#endif
