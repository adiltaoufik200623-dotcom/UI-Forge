part of 'main.dart';

Map<String, dynamic> designFor(Look look) => {
      'accent': look.accent.value,
      'dark': look.dark,
      'font': look.font,
      'symbol': look.symbol,
      'radius': look.radius,
      'title': look.title,
    };

extension Delivery on ForgeState {
  Future<Map<String, String>> filesFor(Sample sample, Look look) async {
    final result = await api(
        'mobile/source', {'item': sample.id, 'design': designFor(look)});
    return Map<String, String>.from(result['files']);
  }

  Future<String> exportSample(Sample sample, Look look) async {
    final result =
        await api('mobile/zip', {'item': sample.id, 'design': designFor(look)});
    return saveZip('Forge-${sample.id}.zip', base64Decode(result['bytes']));
  }
}
