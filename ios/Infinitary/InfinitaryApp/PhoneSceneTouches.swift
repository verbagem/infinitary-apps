import InfinitaryKit
import os
import SwiftUI
import UIKit

private let cameraTrace = Logger(subsystem: "com.getinfinitary.app", category: "camera-trace")

#if targetEnvironment(simulator)
// SwiftUI owns the application and window classes. Observe the event UIKit actually dispatches without asking it to hit-test again.
@MainActor private enum CameraEventProbe {
    static weak var sceneTouchView: PhoneSceneTouchView?
    static let install: Void = {
        guard let dispatch = class_getInstanceMethod(UIApplication.self, #selector(UIApplication.sendEvent(_:))),
              let observer = class_getInstanceMethod(UIApplication.self, #selector(UIApplication.cameraObserveEvent(_:))) else {
            cameraTrace.error("camera dispatch observer unavailable")
            return
        }
        method_exchangeImplementations(dispatch, observer)
        cameraTrace.notice("camera dispatch observer installed")
    }()

    static func reading(_ touch: UITouch, scroll: UIScrollView) -> String {
        let window = touch.window
        var parent = touch.view
        var ancestry: [String] = []
        var reachesScroll = false
        while let view = parent {
            reachesScroll = reachesScroll || view === scroll
            ancestry.append("\(type(of: view))@\(ObjectIdentifier(view))")
            parent = view.superview
        }
        let scene = window?.windowScene
        let active = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
            .filter { $0.activationState == .foregroundActive }.map { String(describing: ObjectIdentifier($0)) }
        let recipient = window.map { "\(type(of: $0))@\(ObjectIdentifier($0))" } ?? "none"
        let sceneID = scene.map { String(describing: ObjectIdentifier($0)) } ?? "none"
        return "touch=\(ObjectIdentifier(touch)) phase=\(touch.phase.rawValue) window=\(recipient) windowScene=\(sceneID) activeScenes=\(active) point=\(touch.location(in: window)) scroll=\(ObjectIdentifier(scroll)) reachesScroll=\(reachesScroll) ancestry=\(ancestry.joined(separator: "/"))"
    }
}

extension UIApplication {
    @objc fileprivate dynamic func cameraObserveEvent(_ event: UIEvent) {
        // Calling the exchanged selector forwards to UIKit exactly once, including events outside the probe.
        guard event.type == .touches, let scene = CameraEventProbe.sceneTouchView, scene.scale < 1,
              let scroll = scene.observedScroll, let touches = event.allTouches else {
            cameraObserveEvent(event)
            return
        }
        let before = touches.map { ($0, CameraEventProbe.reading($0, scroll: scroll)) }
        cameraObserveEvent(event)
        for (touch, prior) in before {
            let after = CameraEventProbe.reading(touch, scroll: scroll)
            cameraTrace.notice("camera dispatch: \(prior, privacy: .public)")
            if after != prior { cameraTrace.notice("camera dispatch after UIKit: \(after, privacy: .public)") }
        }
    }
}
#endif

/// INF-2566: the crew answer touch and accessibility from the frame the render thread last drew, read only when a
/// touch or an accessibility query arrives, so the main thread no longer lays out a button per crewmate every frame.
/// Each crewmate and program keeps its 44-point square, nearer centers winning where squares overlap (`PhoneTouchCell`).
struct PhoneSceneTouches: UIViewRepresentable {
    let crew: PhoneSceneMotion
    let roster: PhoneSceneRoster
    let offset: CGSize
    var scale: CGFloat = 1
    let selection: String?
    let open: (PhoneTask, String) -> Void

    func makeUIView(context: Context) -> PhoneSceneTouchView { PhoneSceneTouchView(crew: crew) }
    func updateUIView(_ view: PhoneSceneTouchView, context: Context) {
        view.roster = roster; view.offset = offset; view.scale = scale; view.selection = selection; view.open = open; view.latestRead = nil; view.observePan()
    }
}

final class PhoneSceneTouchView: UIView, UIGestureRecognizerDelegate {
    struct Target {
        let id: String, task: PhoneTask, computer: String, point: CGPoint, label: String, words: String
    }
    let crew: PhoneSceneMotion
    var roster: PhoneSceneRoster?
    var offset = CGSize.zero
    var scale: CGFloat = 1
    var selection: String?
    var open: (PhoneTask, String) -> Void = { _, _ in }
    private var elements: [String: Element] = [:]
    var latestRead: (at: Double, targets: [Target])?

    init(crew: PhoneSceneMotion) {
        self.crew = crew
        super.init(frame: .zero)
        backgroundColor = .clear
        let tap = UITapGestureRecognizer(target: self, action: #selector(tapped(_:)))
        tap.delegate = self
        addGestureRecognizer(tap)
    }
    required init?(coder: NSCoder) { fatalError("init(coder:) is not used") }

    fileprivate weak var observedScroll: UIScrollView?
    override func didMoveToWindow() {
        super.didMoveToWindow()
        observePan()
    }
    func observePan() {
        var parent = superview
        while let current = parent, !(current is UIScrollView) { parent = current.superview }
        let scroll = window == nil ? nil : parent as? UIScrollView
        guard scroll !== observedScroll else { return }
        observedScroll?.panGestureRecognizer.removeTarget(self, action: #selector(tracePan(_:)))
        let from = observedScroll.map { String(describing: ObjectIdentifier($0)) } ?? "none"
        let to = scroll.map { String(describing: ObjectIdentifier($0)) } ?? "none"
        cameraTrace.notice("camera trace: observer changes \(from, privacy: .public) -> \(to, privacy: .public)")
        observedScroll = scroll
        #if targetEnvironment(simulator)
        if scroll != nil {
            CameraEventProbe.sceneTouchView = self
            _ = CameraEventProbe.install
        }
        #endif
        scroll?.panGestureRecognizer.addTarget(self, action: #selector(tracePan(_:)))
    }
    @objc private func tracePan(_ pan: UIPanGestureRecognizer) {
        guard scale < 1, let scroll = observedScroll else { return }
        cameraTrace.notice("camera trace: native pan scroll=\(String(describing: ObjectIdentifier(scroll)), privacy: .public) state=\(pan.state.rawValue, privacy: .public) touches=\(pan.numberOfTouches, privacy: .public) translation=\(String(describing: pan.translation(in: scroll)), privacy: .public) offset=\(String(describing: scroll.contentOffset), privacy: .public)")
    }

    /// Every crewmate and program `frame` drew (the last frame by default), in content coordinates, in the roster's order.
    func targets(in drawn: PhoneSceneMotion.Frame? = nil) -> [Target] {
        guard let drawn else {
            // One accessibility query asks every crewmate for each of its attributes; they share one reading of the
            // latest frame within a display frame, rather than building every target again for each attribute.
            let now = ProcessInfo.processInfo.systemUptime
            if let read = latestRead, now - read.at < 1.0 / 120 { return read.targets }
            let targets = targets(in: crew.current)
            latestRead = (now, targets)
            return targets
        }
        guard let roster else { return [] }
        let frame = drawn
        let glyphs = frame.glyphs.map { glyph -> (Target, Int) in
            let computer = roster.computers.first { $0.id == glyph.group }
            let words = computer.map { PhoneSceneRoster.words(glyph.task, computer: $0) } ?? glyph.task.state
            return (Target(id: glyph.task.id, task: glyph.task, computer: glyph.group, point: shifted(glyph.point),
                           label: glyph.task.key + ", " + glyph.task.title, words: words), roster.order[glyph.task.id] ?? roster.tasks.count)
        }
        let marks = frame.marks.map { mark -> (Target, Int) in
            (Target(id: mark.id, task: mark.task, computer: mark.computerID, point: shifted(mark.point), label: mark.task.key + ", " + mark.task.title,
                    words: PhoneMessages.phoneSceneProgramParts(count: mark.parts.count)), roster.order[mark.task.id] ?? roster.tasks.count)
        }
        return (glyphs + marks).sorted { $0.1 == $1.1 ? $0.0.id < $1.0.id : $0.1 < $1.1 }.map(\.0)
    }
    private func shifted(_ point: CGPoint) -> CGPoint { CGPoint(x: point.x * scale + offset.width, y: point.y * scale + offset.height) }

    /// The target whose 44-point square holds the point, the nearer center winning where squares overlap.
    func target(at point: CGPoint, in drawn: PhoneSceneMotion.Frame? = nil) -> Target? {
        let all = targets(in: drawn), centers = all.map(\.point)
        return all.first { target in
            PhoneTouchCell(center: target.point, neighbors: centers).path(in: Self.square(target.point)).contains(point)
        }
    }
    static func square(_ point: CGPoint) -> CGRect { CGRect(x: point.x - 22, y: point.y - 22, width: 44, height: 44) }

    /// Where and when the finger landed. The tap is recognized only as the finger lifts, while the crew keep moving on
    /// the render thread; the crewmate under the finger is the one the frame on screen at touch-down drew there, as a
    /// button under the finger is chosen at touch-down. The tap recognizer receives each touch as it lands, so it reads
    /// the landing. The view's own touchesBegan cannot: the scroller holds a touch back from the view, so a quick tap is
    /// recognized before the view hears it land, while a drag the scroller takes over is heard landing and never taps.
    /// The next tap then opened the crewmate where that drag had started, not the one under the finger.
    private var landed: (point: CGPoint, at: Double)?
    func gestureRecognizer(_ gestureRecognizer: UIGestureRecognizer, shouldReceive touch: UITouch) -> Bool {
        if scale < 1, let scroll = observedScroll {
            cameraTrace.notice("camera trace: touch scroll=\(String(describing: ObjectIdentifier(scroll)), privacy: .public) at \(String(describing: touch.location(in: scroll)), privacy: .public) offset=\(String(describing: scroll.contentOffset), privacy: .public) panEnabled=\(String(describing: scroll.panGestureRecognizer.isEnabled), privacy: .public) scrollEnabled=\(String(describing: scroll.isScrollEnabled), privacy: .public)")
        }
        landed = (touch.location(in: self), touch.timestamp)
        return true
    }

    @objc private func tapped(_ recognizer: UITapGestureRecognizer) {
        let point = recognizer.location(in: self)
        let found = landed.flatMap { target(at: $0.point, in: crew.frame(at: $0.at)) } ?? target(at: point)
        landed = nil
        guard let target = found else { return }
        open(target.task, target.computer)
    }

    // MARK: accessibility

    override var isAccessibilityElement: Bool { get { false } set {} }
    override var accessibilityElements: [Any]? {
        get {
            let all = targets()
            var kept: [String: Element] = [:]
            let list = all.map { target -> Element in
                let element = elements[target.id] ?? Element(accessibilityContainer: self)
                element.id = target.id
                kept[target.id] = element
                return element
            }
            elements = kept
            return list
        }
        set {}
    }

    /// One crewmate or program, reading its place and words from the latest frame each time it is asked.
    final class Element: UIAccessibilityElement {
        var id = ""
        private var view: PhoneSceneTouchView? { accessibilityContainer as? PhoneSceneTouchView }
        private var target: Target? { view?.targets().first { $0.id == id } }
        override var accessibilityIdentifier: String? { get { "crew-task-" + id } set {} }
        override var accessibilityLabel: String? { get { target?.label } set {} }
        override var accessibilityValue: String? {
            get {
                if let view, view.scale < 1, id.contains(":"), view.selection != id, let scrollReading { return scrollReading }
                return target.map { view?.selection == id ? PhoneMessages.phoneSceneSelected(words: $0.words) : $0.words }
            }
            set {}
        }
        override var accessibilityTraits: UIAccessibilityTraits {
            get { view?.selection == id ? [.button, .selected] : .button }
            set {}
        }
        private var scrollReading: String? {
            get {
                guard let view, let target else { return nil }
                var parent: UIView? = view
                while let current = parent {
                    if let scroll = current as? UIScrollView {
                        let idle = !scroll.isTracking && !scroll.isDragging && !scroll.isDecelerating
                            && scroll.panGestureRecognizer.state == .possible
                        return "idle=\(idle) attached=\(view.observedScroll === scroll) scroll=\(ObjectIdentifier(scroll)) scale=\(view.scale) content=\(scroll.contentSize) offset=\(scroll.contentOffset) bounds=\(scroll.bounds.size) inset=\(scroll.adjustedContentInset) targetInContent=\(PhoneSceneTouchView.square(target.point)) targetOnScreen=\(accessibilityFrame)"
                    }
                    parent = current.superview
                }
                return "No ancestor UIScrollView; scale=\(view.scale) targetOnScreen=\(accessibilityFrame)"
            }
        }
        override var accessibilityFrameInContainerSpace: CGRect {
            get { target.map { PhoneSceneTouchView.square($0.point) } ?? .zero }
            set {}
        }
        override var accessibilityFrame: CGRect {
            get {
                guard let view, let target else { return .zero }
                return UIAccessibility.convertToScreenCoordinates(PhoneSceneTouchView.square(target.point), in: view)
            }
            set {}
        }
        override func accessibilityActivate() -> Bool {
            guard let target else { return false }
            view?.open(target.task, target.computer)
            return true
        }
    }
}
