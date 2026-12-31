import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:forge_mobile/main.dart';

void main() {
  testWidgets('Studio renders only declared preview widgets', (tester) async {
    await tester.pumpWidget(const MaterialApp(
        home: Scaffold(
            body: AgentPreview(
                '[{"type":"heading","text":"Account"},{"type":"toggle","text":"Alerts"},{"type":"input","text":"Name"}]'))));
    expect(find.text('Account'), findsOneWidget);
    await tester.tap(find.text('Alerts'));
    await tester.pumpAndSettle();
    expect(
        tester.widget<SwitchListTile>(find.byType(SwitchListTile)).value, true);
    await tester.enterText(find.byType(TextField), 'Studio');
    expect(find.text('Studio'), findsOneWidget);
    for (final input in [
      '[{"type":"script","text":"unsafe"}]',
      'not JSON',
      '[{"type":"text","text":1}]'
    ]) {
      await tester
          .pumpWidget(MaterialApp(home: Scaffold(body: AgentPreview(input))));
      expect(find.textContaining('No supported preview'), findsOneWidget);
    }
  });
  test('Studio request ids are independent', () {
    expect(List.generate(200, (_) => agentId()).toSet().length, 200);
  });
}
