const produtos = JSON.parse(localStorage.getItem('produtos') || '{}');
const savedFlow = localStorage.getItem('flowUrl') || '';
document.getElementById('flowUrl').value = savedFlow;

function salvarProdutos() {
  localStorage.setItem('produtos', JSON.stringify(produtos));
  renderLista();
}

function renderLista() {
  const div = document.getElementById('listaProdutos');
  div.innerHTML = Object.keys(produtos).map(c => `<div><b>${c}</b> - ${produtos[c]}</div>`).join('') || 'Nenhum produto cadastrado';
}

renderLista();

btnCadSalvar.onclick = () => {
  const c = cadCodigo.value.trim();
  const d = cadDesc.value.trim();
  if (!c || !d) return alert('Preencha todos os campos');
  produtos[c] = d;
  salvarProdutos();
  alert('Produto salvo');
};

btnScan.onclick = () => {
  Quagga.init({ inputStream: { name:'Live', type:'LiveStream', target:document.querySelector('#scanner') }, decoder: { readers:['ean_reader','code_128_reader'] } }, err => {
    if (err) { scanStatus.innerText = 'Erro na câmera'; return; }
    Quagga.start(); });

  Quagga.onDetected(res => {
    const code = res.codeResult.code;
    invCodigo.value = code;
    invDesc.value = produtos[code] || 'Não cadastrado';
    scanStatus.innerText = 'Código lido: ' + code;
    Quagga.stop();
  });
};

btnSalvarInv.onclick = async () => {
  const url = document.getElementById('flowUrl').value.trim();
  if (!url) return alert('Configure a URL do Flow');

  const payload = {
    codigo_barras: invCodigo.value,
    descricao: invDesc.value,
    quantidade: Number(invQtd.value),
    validade: invVal.value || '',
    endereco: invEnd.value,
    operador: '',
    origem_dispositivo: navigator.userAgent
  };

  if (!payload.codigo_barras) { invStatus.innerText = 'Leia um código primeiro'; return; }
  if (!payload.quantidade || payload.quantidade <= 0) { invStatus.innerText = 'Quantidade inválida'; return; }

  try {
    const resp = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
    if (!resp.ok) throw new Error(await resp.text());
    invStatus.innerText = 'Enviado com sucesso';
  } catch (e) { invStatus.innerText = 'Erro ao enviar: ' + e.message; }
};

btnSalvarFlow.onclick = () => {
  const url = flowUrl.value.trim();
  localStorage.setItem('flowUrl', url);
  alert('Configuração salva');
};