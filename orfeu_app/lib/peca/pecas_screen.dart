import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:http/http.dart' as http;

import '../api/errors.dart';
import '../auth/session.dart';
import '../services.dart';
import '../shell/shell.dart';
import '../ui/theme.dart';
import 'peca.dart';

class PecasScreen extends StatefulWidget {
  const PecasScreen({super.key});
  @override
  State<PecasScreen> createState() => _PecasScreenState();
}

class _PecasScreenState extends State<PecasScreen> {
  List<ResumoPeca> _pecas = const [ResumoPeca('demo', 'Manhã na oficina')];
  String _aviso = '';

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _carregar());
  }

  Future<void> _carregar() async {
    final origem = Orfeu.of(context).settings.appOrigin;
    if (origem.isEmpty) return;
    try {
      final resposta = await http.get(Uri.parse('$origem/api/pecas'), headers: cabecalhosPeca(context));
      if (!mounted || resposta.statusCode != 200) return;
      final corpo = jsonDecode(resposta.body) as Map<String, dynamic>;
      final lista = ((corpo['pecas'] as List?) ?? const []).whereType<Map>().map((item) => ResumoPeca.fromJson(Map<String, dynamic>.from(item))).toList();
      if (lista.isNotEmpty) setState(() => _pecas = lista);
    } catch (erro) {
      if (mounted) setState(() => _aviso = '$erro');
    }
  }

  void _abrir(String id) {
    pecaAberta.abrir(id);
    ShellScope.of(context)(Place.oficina);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: const PlaceBar(title: Text('Peças')),
      body: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Text('Cada peça guarda a partitura, as tomadas e a mixagem.', style: TextStyle(color: OrfeuColors.of(context).muted)),
          const SizedBox(height: 16),
          for (final peca in _pecas)
            Card(
              child: ListTile(
                title: Text(peca.titulo),
                subtitle: Text(peca.id == 'demo' ? 'Exemplo, sem conta' : peca.id),
                onTap: () => _abrir(peca.id),
              ),
            ),
          if (_aviso.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 12), child: Text(_aviso)),
        ],
      ),
    );
  }
}

Map<String, String> cabecalhosPeca(BuildContext context) {
  try {
    return {'Authorization': 'Bearer ${Orfeu.of(context).auth.token}'};
  } on SignedOut {
    return const {};
  }
}

Future<Peca> carregarPeca(BuildContext context, String id) async {
  final origem = Orfeu.of(context).settings.appOrigin;
  if (origem.isEmpty || id == 'demo') {
    final bruto = jsonDecode(await rootBundle.loadString('assets/peca-demo.json')) as Map<String, dynamic>;
    if (id == 'demo') return Peca.fromJson(bruto);
  }
  if (origem.isEmpty) {
    final bruto = jsonDecode(await rootBundle.loadString('assets/peca-demo.json')) as Map<String, dynamic>;
    return Peca.fromJson(bruto);
  }
  final resposta = await http.get(Uri.parse('$origem/api/pecas/$id'), headers: cabecalhosPeca(context));
  if (resposta.statusCode != 200) {
    throw OrfeuException('A peça não abriu (${resposta.statusCode}).');
  }
  return Peca.fromJson(jsonDecode(resposta.body) as Map<String, dynamic>);
}
