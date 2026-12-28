#if DEBUG
import UIKit

/// The automatic check that runs on a simulated iPhone with a simulated TV (tools/check.sh starts it with -selftest).
/// It uses the same stick code as a real thumb. It is not in a Release build.
@MainActor
enum SelfTest {
    static func startIfAsked(_ stick: JoystickView) {
        guard ProcessInfo.processInfo.arguments.contains("-selftest") else { return }
        Task { await run(stick) }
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

    /// Tries each way in turn with a thumb pushed out from the middle, and says how far the shepherd went.
    private static func walk(_ stick: JoystickView, push: CGFloat) async -> Double {
        var best = 0.0
        for (dx, dy) in [(1.0, 0.0), (0, 1), (-1, 0), (0, -1)] {
            let a = await hero(), c = CGPoint(x: 180, y: 420)
            stick.press(at: c); for k in 1...8 { stick.slide(to: CGPoint(x: c.x + dx * push * CGFloat(k) / 8, y: c.y + dy * push * CGFloat(k) / 8)); await wait(0.02) }
            await wait(0.7); stick.release(); await wait(0.5)
            let b = await hero(), d = hypot(b.x - a.x, b.y - a.y)
            say(String(format: "push (%.0f,%.0f) by %.0f: moved %.2f, %.2f", dx, dy, push, b.x - a.x, b.y - a.y))
            best = max(best, d)
        }
        return best
    }

    private static func run(_ stick: JoystickView) async {
        let game = Game.shared
        if God.all.count > 1 {            // the check gives the app a second god to try the list with
            say(game.god == nil ? "ok starts on the list of gods" : "FAIL no list of gods"); await shot("0-gods")
            game.choose(God.all[0]); _ = await until("first god's card", 60, { game.moment.mode == .card })
            game.choose(nil); await wait(1.5); say(game.moment.mode == .wait && game.god == nil ? "ok back to the list" : "FAIL the last god stays up")
            game.choose(God.all[1])
        }
        guard await until("card on the phone", 60, { game.moment.mode == .card && game.place == .phone }) else { return done() }
        say("phone page \(await peek())"); await shot("1-phone-card")
        say("TVON")
        guard await until("maze moved to the TV", 60, { game.place == .tv }) else { return done() }
        await wait(2); say("tv page \(await peek())"); say("choices \(game.moment.choices.map(\.label))")
        await shot("2-tv-card")
        guard let i = game.moment.choices.firstIndex(where: { $0.label.contains("Medium") }) else { say("FAIL no Medium button"); return done() }
        game.press(i)
        guard await until("opening scene", 10, { game.moment.mode == .open }) else { return done() }
        await shot("3-tv-opening")
        if game.moment.mode == .open { game.next() }
        guard await until("playing", 15, { game.moment.mode == .play }) else { return done() }
        await wait(1)
        let walked = await walk(stick, push: 80), ran = await walk(stick, push: 120)
        say(walked > 0.5 ? "ok the stick walks the shepherd" : "FAIL the stick doesn't move the shepherd")
        say(String(format: "walk %.2f tiles, run %.2f tiles", walked, ran))
        let a = await hero(); await wait(1); let b = await hero()
        say(hypot(b.x - a.x, b.y - a.y) < 0.05 ? "ok lets go, stands still" : "FAIL keeps moving after letting go")
        await shot("4-tv-playing"); if game.moment.mode == .note { game.next() }
        game.pause(true)
        guard await until("paused", 5, { game.moment.mode == .paused }) else { return done() }
        let c1 = await peek()["clock"] as? Double ?? 0; await shot("5-paused")
        let c2 = await peek()["clock"] as? Double ?? 0; say(c1 == c2 ? "ok the clock stops in a pause" : "FAIL the clock ran in a pause \(c1) \(c2)")
        game.pause(false)
        guard await until("playing again", 5, { game.moment.mode == .play }) else { return done() }
        say("TVOFF")
        guard await until("maze back on the phone", 30, { game.place == .phone }) else { return done() }
        await wait(1); say(game.moment.mode == .paused ? "ok paused when the TV went" : "FAIL not paused when the TV went: \(game.moment.mode)")
        await shot("6-tv-gone"); game.pause(false); await wait(1.5); say("phone page \(await peek())"); await shot("7-phone-playing")
        done()
    }
    private static func done() { say("DONE") }
}
#endif
