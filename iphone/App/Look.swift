import UIKit

/// The game's own colors (from the level's page).
enum Look {
    static let green = UIColor(red: 0x2c / 255, green: 0x54 / 255, blue: 0x24 / 255, alpha: 1)
    static let deep = UIColor(red: 0x1d / 255, green: 0x3b / 255, blue: 0x18 / 255, alpha: 1)
    static let cream = UIColor(red: 0xfb / 255, green: 0xf6 / 255, blue: 0xe6 / 255, alpha: 1)
    static let gold = UIColor(red: 0xf2 / 255, green: 0xc2 / 255, blue: 0x30 / 255, alpha: 1)
    static let line = UIColor(red: 0x0b / 255, green: 0x08 / 255, blue: 0x05 / 255, alpha: 1)

    static func button(_ title: String, main: Bool, _ tap: @escaping () -> Void) -> UIButton {
        var config = UIButton.Configuration.filled()
        config.attributedTitle = AttributedString(title, attributes: .init([.font: UIFont.systemFont(ofSize: 20, weight: .bold)]))
        config.baseBackgroundColor = main ? gold : cream
        config.baseForegroundColor = line
        config.cornerStyle = .capsule
        config.background.strokeColor = line
        config.background.strokeWidth = 3
        config.contentInsets = .init(top: 13, leading: 26, bottom: 13, trailing: 26)
        return UIButton(configuration: config, primaryAction: UIAction { _ in tap() })
    }

    static func label(_ size: CGFloat, _ weight: UIFont.Weight = .regular) -> UILabel {
        let label = UILabel()
        label.font = .systemFont(ofSize: size, weight: weight)
        label.textColor = cream
        label.textAlignment = .center
        label.numberOfLines = 0
        return label
    }
}
