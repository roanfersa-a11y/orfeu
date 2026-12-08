import 'dart:convert';

import 'package:flutter/foundation.dart';

class NotaPeca {
  const NotaPeca(this.grau, this.duracao);
  final String grau, duracao;
  factory NotaPeca.fromJson(Map<String, dynamic> json) => NotaPeca('${json['grau'] ?? 'pausa'}', '${json['duracao'] ?? ''}');
  Map<String, dynamic> toJson() => {'grau': grau, 'duracao': duracao};
}

class CompassoPeca {
  const CompassoPeca({required this.indice, required this.tonalidade, required this.acorde, required this.melodia});
  final int indice;
  final String tonalidade, acorde;
  final List<NotaPeca> melodia;

  factory CompassoPeca.fromJson(Map<String, dynamic> json) => CompassoPeca(
    indice: json['indice'] as int? ?? 1,
    tonalidade: '${json['tonalidade'] ?? ''}',
    acorde: '${json['acorde'] ?? ''}',
    melodia: ((json['melodia'] as List?) ?? const []).whereType<Map>().map((item) => NotaPeca.fromJson(Map<String, dynamic>.from(item))).toList(),
  );

  Map<String, dynamic> toJson() => {'indice': indice, 'tonalidade': tonalidade, 'acorde': acorde, 'melodia': melodia.map((n) => n.toJson()).toList()};
}

class TomadaPeca {
  TomadaPeca({
    required this.id,
    required this.origem,
    required this.titulo,
    required this.inicioCompasso,
    required this.fimCompasso,
    required this.ganhoDb,
    this.mudo = false,
    this.audio,
  });
  final String id, origem, titulo;
  final int inicioCompasso, fimCompasso;
  double ganhoDb;
  bool mudo;
  String? audio;

  factory TomadaPeca.fromJson(Map<String, dynamic> json) => TomadaPeca(
    id: '${json['id']}',
    origem: '${json['origem'] ?? 'importacao'}',
    titulo: '${json['titulo'] ?? 'Tomada'}',
    inicioCompasso: json['inicioCompasso'] as int? ?? 1,
    fimCompasso: json['fimCompasso'] as int? ?? 1,
    ganhoDb: (json['ganhoDb'] as num?)?.toDouble() ?? 0,
    mudo: json['mudo'] == true,
    audio: json['audio'] as String?,
  );

  Map<String, dynamic> toJson() => {
    'id': id,
    'origem': origem,
    'titulo': titulo,
    'inicioCompasso': inicioCompasso,
    'fimCompasso': fimCompasso,
    'ganhoDb': ganhoDb,
    'mudo': mudo,
    'audio': audio,
  };
}

class Peca {
  Peca({
    required this.id,
    required this.titulo,
    required this.criadaEm,
    required this.formula,
    required this.andamento,
    required this.compassos,
    required this.tomadas,
    required this.ordem,
  });
  final String id, titulo, criadaEm, formula;
  final num andamento;
  final List<CompassoPeca> compassos;
  final List<TomadaPeca> tomadas;
  final List<String> ordem;

  factory Peca.fromJson(Map<String, dynamic> json) {
    final partitura = Map<String, dynamic>.from(json['partitura'] as Map? ?? const {});
    final mix = Map<String, dynamic>.from(json['mix'] as Map? ?? const {});
    return Peca(
      id: '${json['id']}',
      titulo: '${json['titulo'] ?? 'Peça'}',
      criadaEm: '${json['criadaEm'] ?? ''}',
      formula: '${partitura['formula'] ?? '4/4'}',
      andamento: partitura['andamento'] as num? ?? 96,
      compassos: ((partitura['compassos'] as List?) ?? const []).whereType<Map>().map((item) => CompassoPeca.fromJson(Map<String, dynamic>.from(item))).toList(),
      tomadas: ((json['tomadas'] as List?) ?? const []).whereType<Map>().map((item) => TomadaPeca.fromJson(Map<String, dynamic>.from(item))).toList(),
      ordem: ((mix['ordem'] as List?) ?? const []).map((item) => '$item').toList(),
    );
  }

  Map<String, dynamic> toJson() => {
    'versao': 1,
    'id': id,
    'titulo': titulo,
    'criadaEm': criadaEm,
    'partitura': {'formula': formula, 'andamento': andamento, 'compassos': compassos.map((c) => c.toJson()).toList()},
    'tomadas': tomadas.map((t) => t.toJson()).toList(),
    'mix': {'ordem': ordem},
  };

  String get json => jsonEncode(toJson());
}

class ResumoPeca {
  const ResumoPeca(this.id, this.titulo);
  final String id, titulo;
  factory ResumoPeca.fromJson(Map<String, dynamic> json) => ResumoPeca('${json['id']}', '${json['titulo'] ?? 'Peça'}');
}

/// Qual peça a oficina está aberta. A lista troca o id e pede a oficina.
class PecaAberta extends ChangeNotifier {
  String id = 'demo';
  void abrir(String value) {
    id = value;
    notifyListeners();
  }
}

final pecaAberta = PecaAberta();
