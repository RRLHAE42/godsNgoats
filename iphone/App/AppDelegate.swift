import UIKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool { true }

    // Built with Xcode 26, iOS hands the app the TV as a scene here. Built with Xcode 27, the TV is asked for in
    // PhoneViewController.askForTV() instead, and this only ever sees the phone's own scene.
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = session.role == .windowExternalDisplayNonInteractive ? TVScene.self : PhoneScene.self
        return config
    }
}

final class PhoneScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = PhoneViewController()
        window.makeKeyAndVisible()
        self.window = window
    }

    // Leaving the app, or a call coming in, pauses the maze.
    func sceneWillResignActive(_ scene: UIScene) { Game.shared.pauseIfPlaying() }
}

/// The TV: nothing but the maze, over the whole picture.
final class TVScene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: scene)
        window.rootViewController = TVViewController()
        window.isHidden = false          // shown, but the phone's window keeps the touches
        self.window = window
    }

    func sceneDidDisconnect(_ scene: UIScene) {
        // a TV that changes its picture can bring its new scene before the old one goes; then the maze is already on the new one
        if let window, Game.shared.web.isDescendant(of: window) { Game.shared.leaveTV() }
        window = nil
    }
}

final class TVViewController: UIViewController {
    private let shade = UIView(), box = UIStackView()

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Look.deep
        shade.frame = view.bounds; shade.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        box.axis = .vertical; box.alignment = .center; box.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(shade); view.addSubview(box)
        NSLayoutConstraint.activate([box.centerXAnchor.constraint(equalTo: view.centerXAnchor), box.centerYAnchor.constraint(equalTo: view.centerYAnchor),
                                     box.widthAnchor.constraint(lessThanOrEqualTo: view.widthAnchor, multiplier: 0.9)])
        Game.shared.tvMenuChanged = { [weak self] in self?.drawMenu() }
        Game.shared.show(in: view, place: .tv)
        drawMenu()
    }

    // The TV's true size can arrive after the maze does.
    private var laidOut = CGSize.zero
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard view.bounds.size != laidOut, Game.shared.place == .tv else { return }
        laidOut = view.bounds.size; Game.shared.tellPlace(); drawMenu()
    }

    /// The pause menu or the list of gods, big enough to read from a couch. Gold is the one you're on.
    private func drawMenu() {
        box.arrangedSubviews.forEach { $0.removeFromSuperview() }
        let menu = Game.shared.tvMenu, k = max(0.5, view.bounds.width / 1280)
        shade.isHidden = menu == nil; box.isHidden = menu == nil
        guard let menu else { return }
        shade.backgroundColor = Game.shared.god == nil ? Look.deep : UIColor.black.withAlphaComponent(0.6)
        box.spacing = 14 * k
        let title = Look.label(56 * k, .bold); title.text = menu.title; box.addArrangedSubview(title)
        if !menu.text.isEmpty { let t = Look.label(26 * k); t.text = menu.text; box.addArrangedSubview(t); box.setCustomSpacing(26 * k, after: t) }
        var line: UIStackView?
        for (i, name) in menu.rows.enumerated() {
            if i % menu.columns == 0 { let l = UIStackView(); l.spacing = 18 * k; box.addArrangedSubview(l); line = l }
            let on = i == menu.at, label = Look.label(30 * k, .bold)
            label.text = name; label.textColor = Look.line; label.adjustsFontSizeToFitWidth = true
            label.backgroundColor = on ? Look.gold : Look.cream
            label.layer.cornerRadius = 30 * k; label.layer.masksToBounds = true
            label.layer.borderColor = (on ? UIColor.white : Look.line).cgColor; label.layer.borderWidth = (on ? 6 : 3) * k
            label.heightAnchor.constraint(equalToConstant: 60 * k).isActive = true
            label.widthAnchor.constraint(equalToConstant: (menu.columns == 1 ? 420 : 320) * k).isActive = true
            line?.addArrangedSubview(label)
        }
        if let last = line, menu.columns > 1 {       // a short last line keeps its columns
            for _ in last.arrangedSubviews.count..<menu.columns {
                let v = UIView(); v.widthAnchor.constraint(equalToConstant: 320 * k).isActive = true; last.addArrangedSubview(v)
            }
        }
    }
}
