import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:permission_handler/permission_handler.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

// The address of the web app, given at build time:
//   flutter build apk --release --dart-define=APP_URL=https://your-domain.ir
// The default reaches a dev server on the same computer from the Android emulator.
const appUrl = String.fromEnvironment('APP_URL', defaultValue: 'http://10.0.2.2:3000');
const brand = Color(0xFF32B3A8);

void main() => runApp(const PetemoonApp());

class PetemoonApp extends StatelessWidget {
  const PetemoonApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'پت‌مون',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(colorSchemeSeed: brand),
        builder: (context, child) => Directionality(textDirection: TextDirection.rtl, child: child!),
        home: const WebShell(),
      );
}

class WebShell extends StatefulWidget {
  const WebShell({super.key});

  @override
  State<WebShell> createState() => _WebShellState();
}

class _WebShellState extends State<WebShell> {
  late final WebViewController controller;
  final home = Uri.parse(appUrl);
  bool loading = true;
  bool failed = false;

  @override
  void initState() {
    super.initState();
    controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.white)
      ..setNavigationDelegate(NavigationDelegate(
        onNavigationRequest: _route,
        onPageStarted: (_) => setState(() => failed = false),
        onPageFinished: (_) => setState(() => loading = false),
        onWebResourceError: (error) {
          if (error.isForMainFrame ?? false) {
            setState(() {
              failed = true;
              loading = false;
            });
          }
        },
      ))
      // Without these the web app's confirm questions (cancel, delete account) would not appear.
      ..setOnJavaScriptAlertDialog((request) => _dialog(request.message, ask: false))
      ..setOnJavaScriptConfirmDialog((request) => _dialog(request.message, ask: true));

    final platform = controller.platform;
    if (platform is AndroidWebViewController) {
      platform.setGeolocationPermissionsPromptCallbacks(
        onShowPrompt: (request) async {
          // Only our own site may ask for the location.
          final ours = Uri.tryParse(request.origin)?.host == home.host;
          final allow = ours && (await Permission.locationWhenInUse.request()).isGranted;
          return GeolocationPermissionsResponse(allow: allow, retain: false);
        },
      );
    }
    controller.loadRequest(home);
  }

  // Our pages stay inside the app; calls, maps and other sites open in their own apps.
  Future<NavigationDecision> _route(NavigationRequest request) async {
    final uri = Uri.parse(request.url);
    final web = uri.scheme == 'http' || uri.scheme == 'https';
    if (!request.isMainFrame || (web && uri.host == home.host)) return NavigationDecision.navigate;
    try {
      await launchUrl(uri, mode: LaunchMode.externalApplication);
    } catch (_) {
      // No app on this phone can open the link.
    }
    return NavigationDecision.prevent;
  }

  Future<bool> _dialog(String message, {required bool ask}) async {
    final result = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        content: Text(message),
        actions: [
          if (ask) TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('خیر')),
          TextButton(onPressed: () => Navigator.pop(context, true), child: Text(ask ? 'بله' : 'باشه')),
        ],
      ),
    );
    return result ?? false;
  }

  Future<void> _back() async {
    if (!failed && await controller.canGoBack()) {
      await controller.goBack();
    } else {
      await SystemNavigator.pop();
    }
  }

  @override
  Widget build(BuildContext context) => PopScope(
        canPop: false,
        onPopInvokedWithResult: (didPop, _) {
          if (!didPop) _back();
        },
        child: Scaffold(
          body: SafeArea(
            child: Stack(
              children: [
                WebViewWidget(controller: controller),
                if (loading) const Center(child: CircularProgressIndicator(color: brand)),
                if (failed)
                  ColoredBox(
                    color: Colors.white,
                    child: Center(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.wifi_off, size: 56, color: brand),
                          const SizedBox(height: 12),
                          const Text('اتصال برقرار نشد. اینترنت را بررسی کنید.'),
                          const SizedBox(height: 12),
                          FilledButton(
                            onPressed: () {
                              setState(() {
                                failed = false;
                                loading = true;
                              });
                              controller.loadRequest(home);
                            },
                            child: const Text('تلاش دوباره'),
                          ),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ),
      );
}
