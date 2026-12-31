import 'dart:io';
import 'package:flutter/foundation.dart' show kReleaseMode;
import 'dart:convert';
import 'dart:typed_data';
import 'package:path_provider/path_provider.dart';
import 'package:url_launcher/url_launcher.dart';

const host = String.fromEnvironment(
  'FORGE_URL',
  defaultValue: 'http://127.0.0.1:3000',
);
Future<File> local(String name) async =>
    File('${(await getApplicationDocumentsDirectory()).path}/$name');
Future<String?> readLocal() async {
  final f = await local('forge.json');
  return await f.exists() ? f.readAsString() : null;
}

Future<void> persist(String data) async {
  await (await local('forge.json')).writeAsString(data);
}

Future<String> saveZip(String name, Uint8List data) async {
  final file = await local(name);
  await file.writeAsBytes(data);
  return 'Saved in Documents/$name';
}

Cookie? session;
final client = HttpClient()..connectionTimeout = const Duration(seconds: 7);
Future<Map> request(String path, Map? data, String csrf) async {
  final origin = Uri.parse(host);
  if (origin.scheme != 'https' &&
      (kReleaseMode ||
          origin.scheme != 'http' ||
          !['localhost', '127.0.0.1', '10.0.2.2'].contains(origin.host)))
    throw StateError('Use HTTPS');
  final req = await client.openUrl(
    data == null ? 'GET' : 'POST',
    origin.resolve(path),
  );
  req.followRedirects = false;
  req.headers.set('Accept', 'application/json');
  if (session != null) req.cookies.add(session!);
  if (data != null) {
    req.headers.contentType = ContentType.json;
    req.headers.set('X-CSRF-Token', csrf);
    req.write(jsonEncode(data));
  }
  final res = await req.close();
  for (final c in res.cookies) {
    if ((!kReleaseMode && c.name == 'forge_test') ||
        c.name == 'uiforge_session') session = c;
  }
  return {
    ...jsonDecode(await utf8.decodeStream(res)),
    'statusCode': res.statusCode,
  };
}

Future<void> openAuth(String url) async {
  // The existing OAuth callback uses 127.0.0.1. Android forwards that port
  // through adb, while API requests use the emulator's host alias.
  final origin = Uri.parse(host);
  final browser = (!kReleaseMode && origin.host == '10.0.2.2')
      ? origin.replace(host: '127.0.0.1')
      : origin;
  await launchUrl(browser.resolve(url), mode: LaunchMode.externalApplication);
}

void popup(String provider, void Function(bool) done) =>
    throw UnsupportedError('Web only');
void standalone() {}

Future<void> openAdmin(String section) async {
  final url = Uri.parse(host);
  if (url.scheme != 'https' &&
      (kReleaseMode ||
          url.scheme != 'http' ||
          !['localhost', '10.0.2.2', '127.0.0.1'].contains(url.host)))
    throw StateError('Use HTTPS');
  await launchUrl(
      url.resolve('/admin?section=${Uri.encodeQueryComponent(section)}'),
      mode: LaunchMode.externalApplication);
}

class AgentStream {
  HttpClientRequest? request;
  bool stopped = false;
  void stop() {
    stopped = true;
    request?.abort();
  }

  Future<void> send(Map payload, String csrf, void Function(Map) emit) async {
    final origin = Uri.parse(host);
    if (origin.scheme != 'https' &&
        (kReleaseMode ||
            origin.scheme != 'http' ||
            !['localhost', '127.0.0.1', '10.0.2.2'].contains(origin.host)))
      throw StateError('Use HTTPS');
    final r = await client.postUrl(origin.resolve('/api/studio/send'));
    request = r;
    if (stopped) {
      r.abort();
      return;
    }
    r.followRedirects = false;
    if (session != null) r.cookies.add(session!);
    r.headers.contentType = ContentType.json;
    r.headers.set('X-CSRF-Token', csrf);
    r.write(jsonEncode(payload));
    final res = await r.close();
    if (res.statusCode == 401) {
      emit({'expired': true});
      return;
    }
    await for (final line
        in res.transform(utf8.decoder).transform(const LineSplitter())) {
      if (stopped) break;
      if (line.isNotEmpty) emit(jsonDecode(line));
    }
  }
}

Stream<dynamic> pasteImages() => const Stream.empty();
