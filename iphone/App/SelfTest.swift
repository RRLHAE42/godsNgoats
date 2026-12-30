#if DEBUG
import CoreMotion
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
    /// The simulator's own switch for its TV can take minutes on a busy Mac, so the app is only judged once check.sh says the switch is thrown.
    private static func switched(_ what: String) async {
        guard let dir = ProcessInfo.processInfo.environment["SHOTS"] else { return }
        var t = 0.0; while !FileManager.default.fileExists(atPath: "\(dir)/\(what).done") && t < 600 { await wait(0.5); t += 0.5 }
        say("the simulator took \(Int(t)) s for \(what)")
    }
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
            await goOn(pad); let a = await hero()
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
        if Game.shared.god?.oneMap == true { return await until("playing", 10, { Game.shared.moment.mode == .play }) }
        guard await until("opening scene, picked with the controller", 10, { Game.shared.moment.mode == .open }) else { return false }
        await wait(0.5)
        if Game.shared.moment.intro {        // it can be paused, the big button does nothing, and only Skip intro ends it
            await tap(pad, .pause); let held = Game.shared.moment.mode == .paused; await tap(pad, .pause); await wait(0.3); await tap(pad, .main); await wait(0.3)
            say(held && Game.shared.moment.mode == .open ? "ok the intro pauses, goes on, and isn't clicked through" : "FAIL the intro: \(held) \(Game.shared.moment.mode)"); await picture("intro-\(Game.shared.god?.id ?? "")")
        }
        await tap(pad, .second)
        return await until("playing", 15, { Game.shared.moment.mode == .play })
    }

    private static func goOn(_ pad: ControllerView) async { for _ in 0..<30 where Game.shared.moment.mode == .note { await tap(pad, .second) } }

    /// Moves to one row of the list on the TV with the controller, and picks it.
    private static func pick(_ pad: ControllerView, _ row: Int, _ name: String? = nil) async {
        for _ in 0..<40 {
            guard let m = Game.shared.tvMenu, m.at != row else { break }
            let c = m.columns; await (m.at / c != row / c ? tap(pad, 0, row / c > m.at / c ? 1 : -1) : tap(pad, row > m.at ? 1 : -1, 0))
        }
        if let name { await shot(name) }
        await wait(0.3); await tap(pad, .main)
    }

    /// From one god's maze to another's, all from the controller: menu, pack, god, map, walking; with `all`, pause and controls too.
    private static func visit(_ pad: ControllerView, _ i: Int, all: Bool) async -> Bool {
        let game = Game.shared, god = God.all[i]
        await tap(pad, .menu); await wait(0.3)
        guard let to = game.tvMenu?.rows.firstIndex(of: "Another game") else { say("FAIL no way to another god: \(game.tvMenu?.rows ?? [])"); return false }
        for _ in 0..<to { await tap(pad, 0, 1) }; await tap(pad, .main)
        guard await until("the god list", 10, { game.god == nil }) else { return false }
        await wait(0.6)
        if God.packs.count > 1 {
            let p = God.packs.firstIndex { $0.name == god.pack } ?? 0
            if i == 1, let soon = God.packs.firstIndex(where: \.soon) {      // a pack still to come doesn't open
                await pick(pad, soon, "6-tv-packs"); say(game.tvMenu?.rows.count == God.packs.count ? "ok \(God.packs[soon].name) is named and doesn't open" : "FAIL a pack still to come opened")
            }
            await pick(pad, p)
            guard await until("the \(god.pack) pack", 5, { game.tvMenu?.title == god.pack }) else { return false }
            if i == 1 { await tap(pad, .second); say(game.tvMenu?.at == p && game.tvMenu?.rows.count == God.packs.count ? "ok Back goes to the packs" : "FAIL Back from a pack"); await wait(0.4); await tap(pad, .main); await wait(0.4) }
        }
        let mates = God.packs.first { $0.name == god.pack }?.gods.filter { !$0.soon } ?? []
        await pick(pad, mates.firstIndex(of: god) ?? 0, i == 1 || i == God.all.count - 1 ? (i == 1 ? "6-tv-gods" : "6-tv-gods-last") : nil)
        guard await until("\(god.name): card", 60, { game.god == god && game.moment.mode == .card }) else { return false }
        await wait(all ? 1.5 : 0.8); if game.moment.choices.isEmpty { say("FAIL \(god.name): maps \(game.moment.choices.map(\.label))") }
        if all { await shot("god-\(god.id)-card") }
        guard await start(pad) else { say("FAIL \(god.name) doesn't start"); return false }
        await wait(0.5); let walked = await walk(pad, run: false); await goOn(pad); let ran = await walk(pad, run: true); await goOn(pad)
        say(String(format: "%@ \(god.name): walks %.2f, runs %.2f tiles", walked > 0.5 && ran > walked ? "ok" : "FAIL", walked, ran))
        await picture("god-\(god.id)-maze"); await goOn(pad)
        if let trick = god.trick {
            await goOn(pad); await tap(pad, .second); await picture("god-\(god.id)-trick"); await goOn(pad)
            say(game.moment.mode == .play ? "ok \(god.name): \(trick) pressed" : "FAIL \(god.name): \(trick), now \(game.moment.mode)")
        }
        guard all else { return true }
        await tap(pad, .pause); let paused = game.moment.mode == .paused; await tap(pad, .pause); await wait(0.3); await goOn(pad)
        say(paused && game.moment.mode == .play ? "ok \(god.name): pauses and goes on" : "FAIL \(god.name): pause, now \(game.moment.mode)")
        await tap(pad, .menu); for _ in 0..<(game.tvMenu?.rows.firstIndex(of: "Change controls") ?? 0) { await tap(pad, 0, 1) }; await tap(pad, .main); let four = game.tvMenu?.rows == Controls.all.map(\.name)
        await tap(pad, 0, 1); await tap(pad, .main); let changed = Controls.now == Controls.all[1]
        (pad.window?.rootViewController as? PhoneViewController)?.use(Controls()); await tap(pad, .second); await wait(0.3); await goOn(pad)
        say(four && changed && game.moment.mode == .play ? "ok \(god.name): controls change from its menu" : "FAIL \(god.name): controls \(four) \(changed) \(game.moment.mode)")
        return true
    }

    /// Battle mode: check.sh sends a pretend second phone to the address in the code (friend.py), which joins, picks the monster and plays.
    private static func battle(_ pad: ControllerView, _ i: Int) async -> Bool {
        let game = Game.shared, god = God.all[i]
        game.choose(nil); await wait(1); game.choose(god)
        guard await until("\(god.name) battle: choosing", 60, { game.god == god && game.moment.mode == .card && game.moment.choices.count >= 4 }) else { return false }
        await wait(1.5); say("page \(await peek())"); await shot("\(god.id)-choose")
        guard await until("\(god.name) battle: the other phone is in", 60, { game.moment.choices.last?.label.contains("Start") == true }) else { return false }
        await wait(1.5); say("on \(pad.status.text ?? "")"); await tap(pad, 0, -1); say("up: \(pad.status.text ?? "")"); await tap(pad, 0, 1); say("down: \(pad.status.text ?? "")")
        for _ in 0..<4 where !(pad.status.text ?? "").contains("Start") { await tap(pad, 0, 1) }
        say("start from \(pad.status.text ?? "")"); await tap(pad, .main)
        guard await until("\(god.name) battle: playing", 20, { game.moment.mode == .play }) else { return false }
        await wait(4.5); func them() async -> CGPoint { let h = await peek()["friend"] as? [NSNumber] ?? [0, 0]; return CGPoint(x: h[0].doubleValue, y: h[1].doubleValue) }
        let a = await them(), walked = await walk(pad, run: false), b = await them(), ran = await walk(pad, run: true); let c = await them()
        say(String(format: "%@ \(god.name) battle: you walk %.2f, run %.2f; the other phone moves %.2f", walked > 0.4 && ran > 0.4 && (hypot(b.x - a.x, b.y - a.y) > 0.2 || hypot(c.x - b.x, c.y - b.y) > 0.2) ? "ok" : "FAIL", walked, ran, hypot(b.x - a.x, b.y - a.y) + hypot(c.x - b.x, c.y - b.y)))
        say("buttons \(game.moment.act), status \(game.moment.status.replacingOccurrences(of: "\n", with: " / "))"); await shot("\(god.id)-play"); await wait(0.5); if game.moment.mode == .paused { await tap(pad, .pause) }      // hiding the stand-in for a picture hides the page, which pauses
        await tap(pad, .menu); say(game.tvMenu?.rows.contains("Change players") == true ? "ok \(god.name) battle: pauses with its own menu" : "FAIL \(god.name) battle: menu \(game.tvMenu?.rows ?? [])"); await shot("\(god.id)-paused")
        await tap(pad, .second); guard await until("\(god.name) battle: goes on", 5, { game.moment.mode == .play }) else { return false }
        game.load(); guard await until("\(god.name) battle: choosing again", 60, { game.moment.mode == .card && game.moment.choices.count >= 4 }) else { return false }      // and alone, against the computer
        await wait(1); guard let cpu = game.moment.choices.firstIndex(where: { $0.label.contains("computer") }) else { say("FAIL no computer to play"); return true }
        game.press(cpu); await wait(1); await shot("\(god.id)-computer"); for _ in 0..<5 where !(pad.status.text ?? "").contains("Start") { await tap(pad, 0, 1) }
        await tap(pad, .main); guard await until("\(god.name) battle: playing the computer", 10, { game.moment.mode == .play }) else { return false }
        await wait(4.5); let e = await them(); await wait(3); let f = await them()
        say(hypot(f.x - e.x, f.y - e.y) > 0.2 ? "ok \(god.name) battle: the computer moves" : "FAIL \(god.name) battle: the computer stands still"); return true
    }

    private static func run(_ pad: ControllerView) async {
        let game = Game.shared
        guard let phone = pad.window?.rootViewController as? PhoneViewController else { say("FAIL no phone screen"); return done() }
        await wait(1); say(Controls.asked ? "FAIL the first start doesn't ask for controls" : "ok the first start asks for controls"); await picture("0-ask")
        phone.use(Controls()); await wait(0.5); say(game.god == nil ? "ok starts on the list of gods, \(God.version)" : "FAIL no list of gods"); await shot("0-gods")
        game.choose(God.all.first)
        guard await until("card on the phone", 60, { game.moment.mode == .card && game.place == .phone }) else { return done() }
        await wait(2); await shot("1-phone-card")
        phone.pretendCovered = true          // as if Screen Mirroring were still open over the game
        say("TVON"); await switched("tvon")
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
        phone.turnNow(); _ = await until("the button turns it, and it stays sideways", 20, { !upright() && phone.supportedInterfaceOrientations == .landscape }); await wait(1)
        if real {                         // a short play on the simulator's own TV, then a stand-in for the rest: taking its picture drops that TV
            guard await start(pad) else { return done() }
            let on = await walk(pad, run: false); await wait(5)
            say(on > 0.5 && game.place == .tv ? "ok plays on the simulator's own TV" : "FAIL on the simulator's own TV: \(on), \(game.place)")
            say("TVOFF"); await switched("tvoff"); if !(await until("that TV is off", 20, { game.place == .phone })) { game.leaveTV() }      // a fault to report, but the rest is still worth playing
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
        await tap(pad, 1, 0); say("pointing at \(pad.status.text ?? "")"); await wait(2); await shot("2-tv-card"); await tap(pad, -1, 0)
        guard await start(pad) else { return done() }
        await wait(0.5)
        let walked = await walk(pad, run: false); await goOn(pad)
        let ran = await walk(pad, run: true); await goOn(pad)
        say(walked > 0.5 ? "ok the pad walks the shepherd" : "FAIL the pad doesn't move the shepherd")
        say(String(format: "walk %.2f tiles, run %.2f tiles", walked, ran))
        await wait(0.6); let a = await hero(); await wait(1); let b = await hero()
        say(hypot(b.x - a.x, b.y - a.y) < 0.05 ? "ok lets go, stands still" : "FAIL keeps moving after letting go")
        phone.use(Controls(kind: .joystick, side: .right)); await wait(0.4); say("controls: \(Controls.now.name), stick at \(pad.spots["pad"] ?? .zero), Run at \(pad.spots["main"] ?? .zero), screen \(pad.bounds.width) wide")
        let c = pad.spots["pad"] ?? .zero, half = await push(pad, c, 34), full = await push(pad, c, 72), past = await push(pad, c, 110)
        say(String(format: "stick: half %.2f, full %.2f, pushed too far %.2f tiles", half, full, past))
        say(half > 0.2 && full > half && abs(past - full) < 0.6 ? "ok the joystick has speeds, and never runs by itself" : "FAIL the joystick's speeds"); await goOn(pad)
        pad.land(c); pad.steer(CGPoint(x: c.x + 40, y: c.y - 40)); await shot("3-joystick-right"); pad.rest(); await goOn(pad)
        phone.use(Controls()); await wait(0.3)
        await shot("3-tv-playing"); await goOn(pad)
        await tap(pad, .pause)
        guard await until("paused", 5, { game.moment.mode == .paused }) else { return done() }
        let c1 = await peek()["clock"] as? Double ?? 0; await shot("4-paused")
        let c2 = await peek()["clock"] as? Double ?? 0; say(c1 == c2 ? "ok the clock stops in a pause" : "FAIL the clock ran in a pause \(c1) \(c2)")
        await tap(pad, .menu); await tap(pad, 0, 1); say("menu \(game.tvMenu?.rows ?? []) at \(game.tvMenu?.at ?? -1)"); await shot("5-menu")
        await tap(pad, .second)
        guard await until("playing again", 5, { game.moment.mode == .play }) else { return done() }
        for i in God.all.indices.dropFirst() where mine(i) && !God.all[i].battle { guard await visit(pad, i, all: i == 1 || God.all[i].pack != God.all[i - 1].pack) else { return done() } }
        for i in God.all.indices where mine(i) && God.all[i].battle { guard await battle(pad, i) else { return done() } }
        phone.pretendCovered = true          // stopping the mirroring happens in that same panel
        say("TVOFF"); if standIn != nil { game.leaveTV(); standIn?.isHidden = true; standIn = nil }
        guard await until("maze back on the phone", 30, { game.place == .phone }) else { return done() }
        await wait(1); say(game.moment.mode == .paused || game.god?.battle == true ? "ok paused when the TV went" : "FAIL not paused when the TV went: \(game.moment.mode)")
        await wait(1.5); say(!upright() && !free() ? "ok nothing turns back while a panel is open" : "FAIL it turned back under an open panel")
        phone.pretendCovered = false; await wait(2.5); say(free() != game.staysSideways ? "ok free to turn again, unless the game is steered by leaning" : "FAIL held sideways \(!free()), \(game.moment.mode)")
        await shot("7-tv-gone"); game.pause(false); await wait(1.5); say("phone page \(await peek())"); await shot("8-phone-playing")
        for god in God.all where mine(God.all.firstIndex(of: god) ?? 0) && !god.battle {              // and each one from the phone's own list, with no TV
            game.choose(nil); await wait(0.8); game.choose(god)
            guard await until("\(god.name): card on the phone alone", 60, { game.god == god && game.moment.mode == .card && game.place == .phone }) else { return done() }
            await wait(1); await picture("phone-\(god.id)")
            guard god.tilt == true else { continue }
            game.press(0); await wait(1); if game.moment.mode == .open { game.next() }
            guard await until("\(god.name): plays on the phone alone", 20, { game.moment.mode == .play }) else { return done() }
            _ = await until("\(god.name): stays sideways", 10, { !upright() && phone.supportedInterfaceOrientations == .landscape }); await wait(1)
            // a pretend lean: held still, then tipped to one side and back (landscape right: the ground pulls along -y)
            let turned = view(phone) == .landscapeRight ? 1.0 : -1.0
            func hold(_ right: Double, _ t: Double) async { for _ in 0..<Int(t * 60) { game.lean.feel(CMAcceleration(x: -0.5 * turned, y: -right * turned, z: -0.8)); await wait(1.0 / 60) } }
            await hold(0, 1); let a = await hero(); await hold(0.3, 1.2); let b = await hero(); await hold(0, 0.5); await hold(-0.3, 1.6); let c = await hero()
            say(String(format: "%@ \(god.name): leaning right moves %.2f, left %.2f", b.x - a.x > 0.3 || c.x - b.x < -0.3 ? "ok" : "FAIL", b.x - a.x, c.x - b.x))
            await picture("phone-\(god.id)-playing")
            game.pause(true); await wait(0.6); await picture("phone-\(god.id)-paused")
        }
        game.choose(nil); await wait(1); await picture("9-list-again")      // open at the pack played last
        done()
    }
    /// With "-part 1/2" only that share of the gods is played, so two Macs can split a long list.
    private static func mine(_ i: Int) -> Bool {
        let args = ProcessInfo.processInfo.arguments
        guard let at = args.firstIndex(of: "-part"), at + 1 < args.count else { return true }
        let p = args[at + 1].split(separator: "/").compactMap { Int($0) }, size = p.count == 2 ? (God.all.count + p[1] - 1) / p[1] : 0
        return size == 0 || i / size == p[0] - 1
    }
    private static func view(_ v: UIViewController) -> UIInterfaceOrientation { v.view.window?.windowScene?.effectiveGeometry.interfaceOrientation ?? .unknown }
    private static func done() { say("DONE") }
}
#endif
