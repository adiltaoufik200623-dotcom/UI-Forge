part of 'main.dart';

String foldText(String value) {
  const groups = ['àâäáã', 'éèêë', 'îïí', 'ôöó', 'ùûüú', 'ç'];
  var text = value.trim().toLowerCase().replaceAll(RegExp(r'\s+'), ' ');
  for (var i = 0; i < groups.length; i++) {
    text = text.replaceAll(RegExp('[${groups[i]}]'), 'aeiouc'[i]);
  }
  return text;
}

List<Sample> rankSamples(
    Iterable<Sample> input, String query, List<String> ranked) {
  final q = foldText(query);
  if (q.isEmpty) return input.toList();
  final scores = <Sample, int>{};
  for (final sample in input) {
    final title = foldText(sample.title);
    final all =
        foldText('$title ${sample.category} ${sample.action} ${sample.id}');
    final pos = ranked.indexOf(sample.id);
    final score = title == q
        ? 10000
        : title.contains(q)
            ? 5000
            : all.contains(q)
                ? 3000
                : q.split(' ').every(all.contains)
                    ? 2000
                    : pos >= 0
                        ? 1000 - pos
                        : 0;
    if (score > 0) scores[sample] = score;
  }
  return scores.keys.toList()..sort((a, b) => scores[b]!.compareTo(scores[a]!));
}
