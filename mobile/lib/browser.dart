// ignore_for_file: avoid_web_libraries_in_flutter
import 'dart:html' as html;
import 'dart:typed_data';
import 'dart:convert';
import 'dart:js' as js;

void popup(String provider, void Function(bool) done) {
  js.context.callMethod('forgeLogin', [provider, js.allowInterop(done)]);
}

void standalone() {
  html.window.open('/mobile/', '_blank', 'noopener');
}

Future<String?> readLocal() async => html.window.localStorage['forge-library'];
Future<void> persist(String data) async {
  html.window.localStorage['forge-library'] = data;
}

Future<String> saveZip(String name, Uint8List data) async {
  final url = html.Url.createObjectUrlFromBlob(
    html.Blob([data], 'application/zip'),
  );
  html.AnchorElement(href: url)
    ..download = name
    ..click();
  Future.delayed(
    const Duration(seconds: 20),
    () => html.Url.revokeObjectUrl(url),
  );
  return 'Download started';
}

Future<Map> request(String path, Map? data, String csrf) async {
  final r = html.HttpRequest();
  r.open(data == null ? 'GET' : 'POST', path);
  r.setRequestHeader('Accept', 'application/json');
  if (data != null) {
    r.setRequestHeader('Content-Type', 'application/json');
    r.setRequestHeader('X-CSRF-Token', csrf);
  }
  final ready = r.onLoadEnd.first;
  r.send(data == null ? null : jsonEncode(data));
  await ready;
  return {...jsonDecode(r.responseText!), 'statusCode': r.status};
}

void openAuth(String url) {
  html.window.location.assign(url);
}

void openAdmin(String section) {
  html.window.open('/admin?section=${Uri.encodeQueryComponent(section)}',
      '_blank', 'noopener');
}

class AgentStream {
  final r = html.HttpRequest();
  void stop() => r.abort();
  Future<void> send(Map payload, String csrf, void Function(Map) emit) async {
    r.open('POST', '/api/studio/send');
    r.setRequestHeader('Content-Type', 'application/json');
    r.setRequestHeader('X-CSRF-Token', csrf);
    var offset = 0;
    void read(bool end) {
      final text = r.responseText ?? '';
      final last = end ? text.length : text.lastIndexOf('\n') + 1;
      if (last <= offset) return;
      final batch = text.substring(offset, last);
      offset = last;
      for (final line in const LineSplitter().convert(batch)) {
        if (line.isNotEmpty) emit(jsonDecode(line));
      }
    }

    final progress = r.onProgress.listen((_) {
      read(false);
    });
    final done = r.onLoadEnd.first;
    r.send(jsonEncode(payload));
    await done;
    await progress.cancel();
    read(true);
    if (r.status == 401) emit({'expired': true});
  }
}

Stream<dynamic> pasteImages() async* {
  await for (final event in html.document.onPaste) {
    final files = event.clipboardData?.files;
    if (files == null) continue;
    for (final file in files) {
      if (!file.type.startsWith('image/') || file.size > 5242880) continue;
      final reader = html.FileReader();
      reader.readAsArrayBuffer(file);
      await reader.onLoadEnd.first;
      yield [file.name, reader.result as Uint8List];
    }
  }
}
