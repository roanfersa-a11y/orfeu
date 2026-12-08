import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:just_audio/just_audio.dart';
import 'package:path/path.dart' as p;
import 'package:path_provider/path_provider.dart';
import 'package:record/record.dart';
import 'package:http/http.dart' as http;

import '../services.dart';
import '../shell/shell.dart';
import '../ui/theme.dart';
import 'peca.dart';
import 'pecas_screen.dart';

class OficinaScreen extends StatefulWidget {
  const OficinaScreen({super.key});
  @override
  State<OficinaScreen> createState() => _OficinaScreenState();
}

class _OficinaScreenState extends State<OficinaScreen> {
  final _player = AudioPlayer();
  final _recorder = AudioRecorder();
  Peca? _peca;
  String _aviso = '';
  String _pedido = '';
  bool _gravando = false;
  bool _ocupada = false;

  @override
  void initState() {
    super.initState();
    pecaAberta.addListener(_aoTrocar);
    WidgetsBinding.instance.addPostFrameCallback((_) => _carregar());
  }

  @override
  void dispose() {
    pecaAberta.removeListener(_aoTrocar);
    _player.dispose();
    _recorder.dispose();
    super.dispose();
  }

  void _aoTrocar() {
    if (mounted) _carregar();
  }

  Future<void> _carregar() async {
    try {
      final peca = await carregarPeca(context, pecaAberta.id);
      if (mounted) setState(() { _peca = peca; _aviso = ''; });
    } catch (erro) {
      if (mounted) setState(() => _aviso = '$erro');
    }
  }

  Future<void> _ouvir(TomadaPeca tomada) async {
    final audio = tomada.audio;
    if (audio == null || audio.isEmpty) {
      setState(() => _aviso = 'Esta tomada ainda não tem áudio.');
      return;
    }
    if (audio.startsWith('http')) {
      await _player.setUrl(audio);
    } else {
      await _player.setFilePath(audio);
    }
    await _player.play();
  }

  Future<void> _gravar() async {
    final peca = _peca;
    if (peca == null) return;
    if (_gravando) {
      final caminho = await _recorder.stop();
      if (!mounted || caminho == null) {
        setState(() => _gravando = false);
        return;
      }
      final id = 'gravacao-${DateTime.now().millisecondsSinceEpoch.toRadixString(16)}';
      final fim = peca.compassos.isEmpty ? 1 : peca.compassos.last.indice;
      final tomada = TomadaPeca(id: id, origem: 'gravacao', titulo: 'Gravação', inicioCompasso: 1, fimCompasso: fim, ganhoDb: 0, audio: caminho);
      setState(() {
        _gravando = false;
        peca.tomadas.add(tomada);
        peca.ordem.add(id);
      });
      await _guardar(peca);
      return;
    }
    if (!await _recorder.hasPermission()) {
      setState(() => _aviso = 'O app precisa de permissão para gravar.');
      return;
    }
    final dir = await getTemporaryDirectory();
    await _recorder.start(const RecordConfig(), path: p.join(dir.path, 'tomada.m4a'));
    setState(() => _gravando = true);
  }

  Future<void> _pedir(String acao) async {
    final peca = _peca;
    final origem = Orfeu.of(context).settings.appOrigin;
    if (peca == null) return;
    if (origem.isEmpty) {
      setState(() => _aviso = 'A origem da fila não está configurada.');
      return;
    }
    setState(() => _ocupada = true);
    try {
      final cabecalhos = {...cabecalhosPeca(context), 'content-type': 'application/json'};
      final resposta = await http.post(Uri.parse('$origem/api/fila'), headers: cabecalhos, body: jsonEncode({'acao': acao, 'id': peca.id, 'pedido': _pedido}));
      final corpo = jsonDecode(resposta.body) as Map<String, dynamic>;
      if (!mounted) return;
      setState(() {
        if (corpo['peca'] is Map) _peca = Peca.fromJson(Map<String, dynamic>.from(corpo['peca'] as Map));
        _aviso = resposta.statusCode == 200 ? '' : '${corpo['erro'] ?? 'A fila não concluiu a ação.'}';
        _ocupada = false;
      });
    } catch (erro) {
      if (mounted) setState(() { _aviso = '$erro'; _ocupada = false; });
    }
  }

  Future<void> _guardar(Peca peca) async {
    final origem = Orfeu.of(context).settings.appOrigin;
    if (origem.isEmpty) return;
    final cabecalhos = {...cabecalhosPeca(context), 'content-type': 'application/json'};
    final resposta = await http.put(Uri.parse('$origem/api/pecas/${peca.id}'), headers: cabecalhos, body: peca.json);
    if (mounted && resposta.statusCode >= 400) setState(() => _aviso = 'Não foi possível gravar a peça.');
  }

  @override
  Widget build(BuildContext context) {
    final peca = _peca;
    final cores = OrfeuColors.of(context);
    return Scaffold(
      appBar: PlaceBar(title: Text(peca?.titulo ?? 'Oficina')),
      body: peca == null
          ? Center(child: _aviso.isEmpty ? const CircularProgressIndicator() : Text(_aviso))
          : ListView(
              padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
              children: [
                Text('${peca.formula} · ${peca.andamento}', style: TextStyle(color: cores.muted)),
                const SizedBox(height: 12),
                Text('Partitura', style: Theme.of(context).textTheme.titleMedium),
                for (final compasso in peca.compassos)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text('Compasso ${compasso.indice} · ${compasso.acorde.isEmpty ? '—' : compasso.acorde}'),
                    subtitle: Text(compasso.melodia.map((nota) => '${nota.grau} ${nota.duracao}').join(' · ')),
                  ),
                if (peca.compassos.isEmpty) Text('Esta peça ainda não tem compassos.', style: TextStyle(color: cores.muted)),
                const SizedBox(height: 16),
                Text('Tomadas', style: Theme.of(context).textTheme.titleMedium),
                for (final tomada in peca.tomadas)
                  ListTile(
                    contentPadding: EdgeInsets.zero,
                    title: Text(tomada.titulo),
                    subtitle: Text('${tomada.origem} · compassos ${tomada.inicioCompasso}–${tomada.fimCompasso}'),
                    trailing: IconButton(tooltip: 'Ouvir', onPressed: () => _ouvir(tomada), icon: const Icon(Icons.play_arrow_rounded)),
                  ),
                const SizedBox(height: 8),
                TextField(
                  decoration: const InputDecoration(labelText: 'Pedido'),
                  minLines: 1,
                  maxLines: 3,
                  onChanged: (valor) => _pedido = valor,
                ),
                const SizedBox(height: 12),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    FilledButton(onPressed: _ocupada ? null : () => _pedir('gerar'), child: const Text('Gerar')),
                    FilledButton(onPressed: _ocupada ? null : () => _pedir('transcrever'), child: const Text('Transcrever')),
                    FilledButton(onPressed: _ocupada ? null : () => _pedir('separar'), child: const Text('Separar')),
                    OutlinedButton.icon(
                      onPressed: _gravar,
                      icon: Icon(_gravando ? Icons.stop_rounded : Icons.mic_rounded),
                      label: Text(_gravando ? 'Parar' : 'Gravar'),
                    ),
                  ],
                ),
                const SizedBox(height: 20),
                Text('Mixagem', style: Theme.of(context).textTheme.titleMedium),
                for (final id in peca.ordem)
                  if (peca.tomadas.where((tomada) => tomada.id == id).isNotEmpty)
                    _Ganho(
                      tomada: peca.tomadas.firstWhere((tomada) => tomada.id == id),
                      onChanged: (valor) {
                        setState(() => peca.tomadas.firstWhere((tomada) => tomada.id == id).ganhoDb = valor);
                        _guardar(peca);
                      },
                    ),
                if (_aviso.isNotEmpty) Padding(padding: const EdgeInsets.only(top: 12), child: Text(_aviso)),
              ],
            ),
    );
  }
}

class _Ganho extends StatelessWidget {
  const _Ganho({required this.tomada, required this.onChanged});
  final TomadaPeca tomada;
  final ValueChanged<double> onChanged;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(flex: 2, child: Text(tomada.titulo, overflow: TextOverflow.ellipsis)),
        Expanded(
          flex: 3,
          child: Slider(min: -24, max: 12, divisions: 36, value: tomada.ganhoDb.clamp(-24, 12), onChanged: onChanged),
        ),
        SizedBox(width: 52, child: Text('${tomada.ganhoDb.round()} dB')),
      ],
    );
  }
}
