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
        Game.shared.leaveTV()
        window = nil
    }
}

final class TVViewController: UIViewController {
    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = Look.deep
        let pick = Look.label(54, .bold)          // seen only while no god is picked: the maze covers it otherwise
        pick.text = "Gods N Goats\nPick a god on your phone"
        pick.frame = view.bounds; pick.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(pick)
        Game.shared.show(in: view, place: .tv)
    }

    // The TV's true size can arrive after the maze does.
    private var laidOut = CGSize.zero
    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard view.bounds.size != laidOut, Game.shared.place == .tv else { return }
        laidOut = view.bounds.size; Game.shared.tellPlace()
    }
}
