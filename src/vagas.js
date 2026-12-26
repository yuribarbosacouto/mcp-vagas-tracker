// Dados de exemplo (fictícios) para demonstrar as ferramentas.
// Em uso real, esta lista viria de um arquivo ou banco de dados.
export const VAGAS_EXEMPLO = [
  { id: 1, empresa: "Empresa A", cargo: "Estágio em Desenvolvimento", modalidade: "remoto", area: "tecnologia", status: "em análise", prazo: "2027-01-21" },
  { id: 2, empresa: "Empresa B", cargo: "Aprendiz de Tecnologia", modalidade: "híbrido", area: "tecnologia", status: "aguardando entrevista", prazo: "2027-01-29" },
  { id: 3, empresa: "Empresa C", cargo: "Estágio em Dados", modalidade: "híbrido", area: "dados", status: "em análise", prazo: "2027-02-08" },
  { id: 4, empresa: "Empresa D", cargo: "Assistente Administrativo", modalidade: "presencial", area: "administrativo", status: "encerrada", prazo: "2026-12-20" },
];

const normalizar = (texto) =>
  String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function listarVagas(vagas, { modalidade, area, status } = {}) {
  return vagas.filter((vaga) => {
    if (modalidade && normalizar(vaga.modalidade) !== normalizar(modalidade)) return false;
    if (area && normalizar(vaga.area) !== normalizar(area)) return false;
    if (status && normalizar(vaga.status) !== normalizar(status)) return false;
    return true;
  });
}

export function vagasComPrazoProximo(vagas, { dias = 14, hoje = new Date() } = {}) {
  const inicio = new Date(hoje);
  inicio.setHours(0, 0, 0, 0);
  const limite = new Date(inicio);
  limite.setDate(limite.getDate() + dias);

  return vagas
    .filter((vaga) => normalizar(vaga.status) !== "encerrada")
    .map((vaga) => ({ ...vaga, dataPrazo: new Date(`${vaga.prazo}T00:00:00`) }))
    .filter(({ dataPrazo }) => dataPrazo >= inicio && dataPrazo <= limite)
    .sort((a, b) => a.dataPrazo - b.dataPrazo)
    .map(({ dataPrazo, ...vaga }) => ({
      ...vaga,
      diasRestantes: Math.round((dataPrazo - inicio) / 86_400_000),
    }));
}

export function resumoCandidaturas(vagas) {
  const contarPor = (campo) =>
    vagas.reduce((acc, vaga) => {
      acc[vaga[campo]] = (acc[vaga[campo]] ?? 0) + 1;
      return acc;
    }, {});

  return {
    total: vagas.length,
    porStatus: contarPor("status"),
    porModalidade: contarPor("modalidade"),
    porArea: contarPor("area"),
  };
}
