// Botão "BUSCAR ATUALIZAÇÃO" do menu inicial.
// Só funciona no app instalado (empacotado): em desenvolvimento a ponte não existe.
(() => {
  const btn = document.getElementById('btn-atualizacao');
  const saida = document.getElementById('atualizacao-status');
  if (!btn) return;

  const api = window.pixelgameAtualizacao;
  const rotuloOriginal = btn.textContent;

  function mostrar(texto) {
    if (!saida) return;
    saida.textContent = texto || '';
    saida.classList.toggle('hidden', !texto);
  }

  function ocupado(estado) {
    btn.disabled = estado;
    btn.textContent = estado ? 'VERIFICANDO…' : rotuloOriginal;
  }

  btn.addEventListener('click', async () => {
    if (!api) {
      mostrar('A busca de atualização só funciona no aplicativo instalado.');
      return;
    }

    ocupado(true);
    mostrar('Consultando o servidor de versões…');

    let resultado;
    try {
      resultado = await api.verificar();
    } catch (erro) {
      resultado = { estado: 'erro', motivo: String((erro && erro.message) || erro) };
    }

    ocupado(false);

    if (resultado.estado === 'atualizado') {
      mostrar(`Você já está na versão mais recente (${resultado.versao}).`);
      return;
    }
    if (resultado.estado === 'disponivel') {
      mostrar(`Nova versão ${resultado.versao} disponível — confirme o aviso na tela para atualizar.`);
      return;
    }
    if (resultado.estado === 'indisponivel') {
      mostrar(resultado.motivo || 'Busca de atualização indisponível.');
      return;
    }
    mostrar('Não foi possível verificar agora. Tente de novo em instantes.');
  });
})();
