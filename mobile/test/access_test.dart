import 'package:flutter_test/flutter_test.dart';
import 'package:forge_mobile/main.dart';
import 'package:forge_mobile/kit.dart';

class TestForge extends Forge {
  const TestForge({super.key});
  @override
  TestSession createState() => TestSession();
}

class TestSession extends ForgeState {
  bool loggedIn = false;
  @override
  Future<void> boot() async {
    await refresh();
  }

  @override
  Future<Map> api(String path, [Map? data]) async {
    if (path == 'auth/signup' || path == 'auth/login') loggedIn = true;
    if (path == 'auth/logout') loggedIn = false;
    if (path == 'auth/session')
      return {
        'user': loggedIn
            ? {'name': 'Reader', 'email': 'reader@example.test'}
            : null,
        'profile': {'verified_at': '2026-12-27'},
        'providers': ['google', 'github'],
      };
    if (path == 'mobile/state' && !loggedIn)
      throw StateError('Guest should never get the catalog');
    if (path == 'mobile/state')
      return {
        'settings': {'vesper': true},
        'owner': false
      };
    return {};
  }
}

void main() {
  for (final size in [
    const Size(320, 568),
    const Size(375, 667),
    const Size(390, 844),
    const Size(393, 852),
    const Size(430, 932),
    const Size(440, 956),
    const Size(768, 1024)
  ]) {
    testWidgets('Pinned controls and keyboard $size', (t) async {
      t.view.devicePixelRatio = 1;
      t.view.physicalSize = size;
      addTearDown(t.view.resetPhysicalSize);
      addTearDown(t.view.resetDevicePixelRatio);
      addTearDown(t.view.resetViewInsets);
      await t.pumpWidget(const TestForge());
      await t.pumpAndSettle();
      await t.enterText(
          find.byKey(const ValueKey('email')), 'reader@example.test');
      for (final inset in [0.0, 260.0]) {
        t.view.viewInsets = FakeViewPadding(bottom: inset);
        await t.pumpAndSettle();
        for (final label in ['Sign up', 'Log in']) {
          final button = find.widgetWithText(TextButton, label);
          final rect = t.getRect(button);
          expect(rect.height, greaterThanOrEqualTo(48));
          expect(rect.bottom,
              inInclusiveRange(size.height - inset - 32, size.height - inset));
          await t.tap(button);
          await t.pumpAndSettle();
          expect(find.text('reader@example.test'), findsOneWidget);
          expect(find.text('Owner access'), findsNothing);
          expect(t.takeException(), isNull);
        }
      }
    });
  }

  testWidgets('Mandatory account, signup, session loss and logout', (t) async {
    t.view.devicePixelRatio = 1;
    t.view.physicalSize = const Size(390, 844);
    addTearDown(t.view.resetPhysicalSize);
    addTearDown(t.view.resetDevicePixelRatio);
    await t.pumpWidget(const TestForge());
    await t.pumpAndSettle();
    expect(find.text('Mobile templates'), findsNothing);
    expect(find.text('Google'), findsOneWidget);
    expect(find.text('GitHub'), findsOneWidget);
    expect(find.text('Welcome back'), findsOneWidget);
    final f = t.state<TestSession>(find.byType(TestForge));
    f.jump(2);
    await t.pumpAndSettle();
    expect(find.text('My workspace'), findsNothing);
    await t.tap(find.text('Sign up'));
    await t.pumpAndSettle();
    for (final field in {
      'name': 'Reader',
      'email': 'reader@example.test',
      'password': 'example test entry',
      'confirm': 'example test entry',
    }.entries) {
      await t.enterText(find.byKey(ValueKey(field.key)), field.value);
    }
    await t.ensureVisible(find.widgetWithText(FilledButton, 'Create account'));
    await t.tap(find.widgetWithText(FilledButton, 'Create account'));
    await t.pumpAndSettle();
    expect(find.text('Mobile templates'), findsOneWidget);
    await t.tap(find.text('Vesper').last);
    await t.pumpAndSettle();
    expect(find.text('Source & ZIP'), findsOneWidget);
    f.loggedIn = false;
    await f.refresh();
    await t.pumpAndSettle();
    expect(find.text('Source & ZIP'), findsNothing);
    expect(find.text('Welcome back'), findsOneWidget);
    f.loggedIn = true;
    await f.refresh();
    f.jump(4);
    await t.pumpAndSettle();
    expect(find.text('Admin Dashboard'), findsNothing);
    await t.tap(find.text('Sign out'));
    await t.pumpAndSettle();
    expect(find.text('Welcome back'), findsOneWidget);
  });
}
