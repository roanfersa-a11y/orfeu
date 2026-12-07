import 'package:flutter/material.dart';

import 'auth/sign_in_screen.dart';
import 'config.dart';
import 'services.dart';
import 'shell/shell.dart';
import 'ui/theme.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final services = Services(await Settings.load());
  await services.auth.load();
  runApp(OrfeuApp(services: services));
}

class OrfeuApp extends StatelessWidget {
  const OrfeuApp({super.key, required this.services});
  final Services services;

  @override
  Widget build(BuildContext context) => Orfeu(
    services: services,
    child: ListenableBuilder(
      listenable: Listenable.merge([services.settings, services.auth]),
      builder: (context, _) => MaterialApp(
        title: 'Orfeu',
        debugShowCheckedModeBanner: false,
        themeMode: services.settings.themeMode,
        theme: orfeuTheme(Brightness.light),
        darkTheme: orfeuTheme(Brightness.dark),
        home: services.auth.user == null ? const SignInScreen() : const Shell(),
      ),
    ),
  );
}
