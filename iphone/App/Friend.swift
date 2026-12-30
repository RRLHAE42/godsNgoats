import CoreImage.CIFilterBuiltins
import Network
import UIKit

/// Battle mode's second player: another phone on the same Wi-Fi. This app serves that phone a small page (friend.html) and listens to
/// its thumbs, so nothing leaves the home network and nobody else has to install anything.
/// AI assumptions: one friend at a time (a newer phone takes over), and the four letters in the address, so only who sees the code can join.
@MainActor
final class Friend {
    static let shared = Friend()
    /// Says JavaScript to the maze's page (battle-link.js).
    var tell: ((String) -> Void)?

    private var wanted = false, away = false, last = ""
    private var page: NWListener?, play: NWListener?, visitors: [ObjectIdentifier: NWConnection] = [:]
    private var friend: NWConnection?, heard = Date.distantPast, timer: Timer?, shown = ""
    private var move = "", moveSent = "", sending = false
    let code = String((0..<4).map { _ in "ABCDEFGHJKMNPQRSTUVWXYZ".randomElement()! })

    private init() {
        for (n, on) in [(UIApplication.didEnterBackgroundNotification, true), (UIApplication.willEnterForegroundNotification, false)] {
            NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { [weak self] _ in
                MainActor.assumeIsolated { self?.away = on; if on { self?.stop() } else if self?.wanted == true { self?.start() } }
            }
        }
    }

    /// What battle-link.js asks for.
    func ask(_ m: [String: Any]) {
        switch m["do"] as? String {
        case "open": wanted = true; shown = ""; start()
        case "close": wanted = false; stop()
        case "tell": last = m["text"] as? String ?? ""; send(last)
        default: break
        }
    }
    /// Another game was picked, or the page was loaded again.
    func forget() { wanted = false; last = ""; stop() }

    // MARK: Listening

    private func start(any: Bool = false) {
        guard page == nil, !away else { return look() }
        let web = NWParameters.tcp, socket = NWParameters.tcp, options = NWProtocolWebSocket.Options(), code = code
        options.autoReplyPing = true; options.maximumMessageSize = 4096
        options.setClientRequestHandler(.main) { asked, _ in
            asked.contains(code) ? .init(status: .accept, subprotocol: code) : .init(status: .reject, subprotocol: nil)
        }
        socket.defaultProtocolStack.applicationProtocols.insert(options, at: 0)
        for p in [web, socket] { p.allowLocalEndpointReuse = true }
        do {
            let a = try NWListener(using: web, on: any ? .any : 8080), b = try NWListener(using: socket, on: any ? .any : 8081)
            page = a; play = b
            for l in [a, b] {
                l.stateUpdateHandler = { [weak self, weak l] state in MainActor.assumeIsolated {
                    guard let self, let l, l === self.page || l === self.play else { return }
                    if case .failed = state { self.stop(); if !any { self.start(any: true) } } else { self.look() }
                } }
            }
            a.newConnectionHandler = { [weak self] c in MainActor.assumeIsolated { self?.serve(c) } }
            b.newConnectionHandler = { [weak self] c in MainActor.assumeIsolated { self?.join(c) } }
            a.start(queue: .main); b.start(queue: .main)
        } catch { stop(); if !any { start(any: true) } }
        timer?.invalidate()
        timer = Timer.scheduledTimer(withTimeInterval: 1.5, repeats: true) { [weak self] _ in MainActor.assumeIsolated {
            guard let self else { return }
            if self.friend != nil && Date().timeIntervalSince(self.heard) > 8 { self.lose() }      // its page is gone without a word
            self.look()
        } }
    }
    private func stop() {
        lose(); timer?.invalidate(); timer = nil; shown = ""
        let old = [page, play]; page = nil; play = nil; old.forEach { $0?.cancel() }
        visitors.values.forEach { $0.cancel() }; visitors = [:]
    }

    /// The address and its code, told to the page whenever it changes (the phone can join a Wi-Fi while the choice is on the screen).
    private func look() {
        guard wanted, let page, let play, case .ready = page.state, case .ready = play.state, let port = page.port else { return }
        let url = Self.address().map { "http://\($0):\(port.rawValue)/\(code)" } ?? "none"
        guard url != shown else { return }
        shown = url
        #if DEBUG
        print("SELFTEST LINK \(url)"); fflush(stdout)
        #endif
        tell?(url == "none" ? "LINK.at({})" : "LINK.at({url:\"\(url)\",qr:\"\(Self.picture(url))\"})")
    }
    /// This phone's own number on the Wi-Fi (or on its own hotspot), never the cellular one.
    private static func address() -> String? {
        var list: UnsafeMutablePointer<ifaddrs>?, found: [(String, String)] = []
        guard getifaddrs(&list) == 0 else { return nil }
        defer { freeifaddrs(list) }
        for i in sequence(first: list, next: { $0?.pointee.ifa_next }).compactMap({ $0 }) {
            let f = Int32(i.pointee.ifa_flags)
            guard f & IFF_UP != 0, f & IFF_BROADCAST != 0, f & IFF_LOOPBACK == 0, let a = i.pointee.ifa_addr, a.pointee.sa_family == UInt8(AF_INET) else { continue }
            var host = [CChar](repeating: 0, count: Int(NI_MAXHOST))
            guard getnameinfo(a, socklen_t(a.pointee.sa_len), &host, socklen_t(host.count), nil, 0, NI_NUMERICHOST) == 0 else { continue }
            let ip = String(cString: host)
            if !ip.hasPrefix("169.254.") { found.append((String(cString: i.pointee.ifa_name), ip)) }
        }
        return (found.first { $0.0 == "en0" } ?? found.first { $0.0.hasPrefix("en") } ?? found.first)?.1
    }
    private static func picture(_ s: String) -> String {
        let f = CIFilter.qrCodeGenerator(); f.message = Data(s.utf8); f.correctionLevel = "M"
        guard let small = f.outputImage else { return "" }
        let big = small.transformed(by: CGAffineTransform(scaleX: 12, y: 12))
        guard let cg = CIContext().createCGImage(big, from: big.extent), let png = UIImage(cgImage: cg).pngData() else { return "" }
        return "data:image/png;base64," + png.base64EncodedString()
    }

    // MARK: The page

    private func serve(_ c: NWConnection) {
        let id = ObjectIdentifier(c); visitors[id] = c
        c.stateUpdateHandler = { [weak self] s in MainActor.assumeIsolated {
            switch s { case .failed, .cancelled: self?.visitors[id] = nil; default: break }
        } }
        c.start(queue: .main); read(c, Data())
    }
    private func read(_ c: NWConnection, _ so: Data) {
        c.receive(minimumIncompleteLength: 1, maximumLength: 8192) { [weak self] data, _, end, error in MainActor.assumeIsolated {
            guard let self else { return c.cancel() }
            let all = so + (data ?? Data())
            if all.range(of: Data("\r\n\r\n".utf8)) != nil { return self.answer(c, String(decoding: all, as: UTF8.self)) }
            if end || error != nil || all.count > 16384 { c.cancel() } else { self.read(c, all) }
        } }
    }
    private func answer(_ c: NWConnection, _ asked: String) {
        let path = asked.split(separator: " ", maxSplits: 2).dropFirst().first.map(String.init) ?? "", ok = asked.hasPrefix("GET ") && path.uppercased() == "/" + code
        var body = "<!DOCTYPE html><meta name=viewport content='width=device-width'><p style='font:20px system-ui'>Scan the code on the big screen again."
        if ok, let file = Bundle.main.url(forResource: "friend", withExtension: "html"), let text = try? String(contentsOf: file, encoding: .utf8) {
            body = text.replacingOccurrences(of: "%PORT%", with: "\(play?.port?.rawValue ?? 8081)").replacingOccurrences(of: "%CODE%", with: code)
        }
        let data = Data(body.utf8), head = "HTTP/1.1 \(ok ? "200 OK" : "404 Not Found")\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: \(data.count)\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"
        c.send(content: Data(head.utf8) + data, contentContext: .finalMessage, isComplete: true, completion: .contentProcessed { _ in
            DispatchQueue.main.asyncAfter(deadline: .now() + 2) { c.cancel() }
        })
    }

    // MARK: The friend

    private func join(_ c: NWConnection) {
        c.stateUpdateHandler = { [weak self] s in MainActor.assumeIsolated {
            guard let self else { return }
            switch s {
            case .ready:
                if let old = self.friend, old !== c { self.write("{\"bye\":1}", to: old); DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { old.cancel() } }
                self.friend = c; self.heard = Date(); self.moveSent = ""; self.listen(c)
                self.send(self.last); self.tell?("LINK.joined(true)")
            case .failed, .cancelled: if self.friend === c { self.lose() }
            default: break
            }
        } }
        c.start(queue: .main)
    }
    private func lose() {
        guard let c = friend else { return }
        friend = nil; move = ""; c.cancel(); tell?("LINK.joined(false)")
    }
    private func listen(_ c: NWConnection) {
        c.receiveMessage { [weak self] data, context, _, error in MainActor.assumeIsolated {
            guard let self, self.friend === c else { return }
            let kind = (context?.protocolMetadata(definition: NWProtocolWebSocket.definition) as? NWProtocolWebSocket.Metadata)?.opcode
            guard error == nil, kind != .close, context != nil else { return self.lose() }
            self.heard = Date()
            if let data, let m = try? JSONSerialization.jsonObject(with: data) as? [String: Any] { self.hear(m) }
            self.listen(c)
        } }
    }
    private func hear(_ m: [String: Any]) {
        if let r = m["role"] as? String, r.count < 20, r.allSatisfy({ $0.isASCII && $0.isLetter }) { tell?("LINK.role(\"\(r)\")") }
        if m["again"] != nil { tell?("LINK.more()") }
        guard let x = (m["x"] as? NSNumber)?.doubleValue, let y = (m["y"] as? NSNumber)?.doubleValue, x.isFinite, y.isFinite else { return }
        let a = (m["a"] as? NSNumber)?.boolValue ?? false
        move = String(format: "LINK.from(%.2f,%.2f,%@)", max(-1, min(1, x)), max(-1, min(1, y)), a ? "true" : "false"); pump()
    }
    /// Only ever the newest push, one at a time, so a slow moment never builds up a queue.
    private func pump() {
        guard !sending, !move.isEmpty, move != moveSent else { return }
        sending = true; moveSent = move
        Game.shared.web.evaluateJavaScript("window.LINK&&" + move + ";0") { [weak self] _, _ in self?.sending = false; self?.pump() }
    }

    private func send(_ text: String) { if let friend, !text.isEmpty { write(text, to: friend) } }
    private func write(_ text: String, to c: NWConnection) {
        let context = NWConnection.ContentContext(identifier: "say", metadata: [NWProtocolWebSocket.Metadata(opcode: .text)])
        c.send(content: Data(text.utf8), contentContext: context, isComplete: true, completion: .contentProcessed { _ in })
    }
}
