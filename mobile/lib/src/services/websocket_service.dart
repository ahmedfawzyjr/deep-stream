import 'dart:async';
import 'dart:convert';
import 'package:web_socket_channel/web_socket_channel.dart';

class LiveTelemetrySocket {
  final String wsUrl;
  WebSocketChannel? _channel;
  StreamSubscription<dynamic>? _sub;
  final StreamController<Map<String, dynamic>> _controller =
      StreamController<Map<String, dynamic>>.broadcast();
  bool isConnected = false;

  LiveTelemetrySocket({this.wsUrl = 'ws://localhost:8080/v1/ws/matches/wc_final_2026/live'});

  Stream<Map<String, dynamic>> get stream => _controller.stream;

  void connect() {
    try {
      _channel = WebSocketChannel.connect(Uri.parse(wsUrl));
      isConnected = true;
      _sub = _channel!.stream.listen(
        (event) {
          if (event is String) {
            final parsed = json.decode(event);
            if (parsed is Map<String, dynamic>) {
              _controller.add(parsed);
            }
          }
        },
        onError: (_) {
          isConnected = false;
        },
        onDone: () {
          isConnected = false;
        },
      );
    } catch (_) {
      isConnected = false;
    }
  }

  void send(Map<String, dynamic> payload) {
    if (_channel != null && isConnected) {
      _channel!.sink.add(json.encode(payload));
    }
  }

  Future<void> dispose() async {
    isConnected = false;
    await _sub?.cancel();
    await _channel?.sink.close();
    await _controller.close();
  }
}
