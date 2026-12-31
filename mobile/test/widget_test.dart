import 'package:flutter_test/flutter_test.dart';
import 'package:forge_mobile/catalog.dart';
import 'package:forge_mobile/kit.dart';
import 'package:forge_mobile/main.dart';
import 'dart:io';
import 'dart:convert';

void main() {
  test('Catalog counts', () {
    expect(catalog.where((s) => s.app).length, 40);
    expect(catalog.where((s) => !s.app).length, 60);
    expect(catalog.map((s) => s.id).toSet().length, 100);
  });
  final private = Directory('../backend/examples/mobile');
  final meta =
      jsonDecode(File('${private.path}/metadata.json').readAsStringSync());
  for (final entry in catalog) {
    final sample = entry.id != 'apex'
        ? entry
        : Sample(
            entry.id,
            entry.category,
            meta["action"],
            meta["widget"],
            entry.style,
            List<String>.from(meta["photos"]),
            entry.app,
            (look) => BookingPreview(
                    look,
                    jsonDecode(File('${private.path}/preview.json')
                        .readAsStringSync()),
                    [
                      for (final pic in meta["photos"])
                        File('${private.path}/$pic.webp').readAsBytesSync()
                    ]));
    testWidgets(sample.title, (t) async {
      t.view.devicePixelRatio = 1;
      t.view.physicalSize = const Size(390, 844);
      addTearDown(t.view.resetPhysicalSize);
      addTearDown(t.view.resetDevicePixelRatio);
      await t.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Center(child: Device(sample, sample.style, height: 780)),
          ),
        ),
      );
      await t.pumpAndSettle();
      expect(find.text(sample.title), findsWidgets);
      final source = File(sample.id == 'apex'
          ? '${private.path}/apex.dart'
          : 'lib/gallery/${sample.id}.dart');
      expect(source.readAsStringSync(), contains('class ${sample.widget}'));
      if (sample.app) {
        final open = switch (sample.id) {
          'orbit' => find.byIcon(Icons.music_note),
          'roam' || 'noche' => find.byIcon(Icons.north_east),
          'bloom' ||
          'tempo' ||
          'dispatch' ||
          'pulse' ||
          'fixly' ||
          'penny' =>
            find.byType(InkWell).first,
          _ => find.byType(FilledButton).first,
        };
        await t.ensureVisible(open);
        await t.tap(open);
        await t.pumpAndSettle();
        if (find.byType(TextField).evaluate().isNotEmpty) {
          await t.enterText(find.byType(TextField), '25');
          await t.pumpAndSettle();
        }
        final action = find.text(sample.action);
        await t.ensureVisible(action);
        await t.tap(action);
        await t.pumpAndSettle();
        expect(find.text('Back to ${sample.title}'), findsOneWidget);
      }
      expect(t.takeException(), isNull);
    });
  }
}
