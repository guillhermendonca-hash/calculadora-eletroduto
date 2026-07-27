const PVC_SIZES = [
  ['1/2"',15],['3/4"',20],['1"',25],['1 1/4"',32],
  ['1 1/2"',40],['2"',50],['2 1/2"',63],['3"',75],['4"',100]
];

const PEVE_SIZES = [
  ['1"',25],['1 1/4"',32],['1 1/2"',40],
  ['2"',50],['2 1/2"',63],['3"',75],['4"',100]
];

const ESTIMATED_OD = {
  "PVC 750 V": {
    1.5:3.0,2.5:3.6,4:4.3,6:5.0,10:6.3,16:7.8,25:9.5,
    35:10.8,50:12.5,70:14.5,95:16.5,120:18,150:20,185:22,240:25
  },
  "EPR/XLPE 1 kV": {
    1.5:4.5,2.5:5.0,4:5.8,6:7.0,10:8.0,16:9.5,25:11.5,
    35:13,50:15,70:17,95:19.5,120:21.5,150:23.5,185:26,240:29
  }
};

let cables = [];
let deferredPrompt = null;

const $ = id => document.getElementById(id);

function areaFromDiameter(d){
  return Math.PI * d * d / 4;
}

function occupancyFactor(qty){
  if(qty === 1) return 0.53;
  if(qty === 2) return 0.31;
  return 0.40;
}

function selectSize(required, table){
  for(let i=0;i<table.length;i++){
    if(table[i][1] >= required){
      const j = Math.min(i+1, table.length-1);
      return {
        minSize: table[i][0],
        minId: table[i][1],
        recSize: table[j][0],
        recId: table[j][1]
      };
    }
  }
  return null;
}

function refreshOd(){
  if(!$('autoOd').checked) return;
  const sec = Number($('section').value);
  const ins = $('insulation').value;
  const value = ESTIMATED_OD[ins]?.[sec];
  $('od').value = value ?? '';
}

function renderCables(){
  const list = $('cableList');
  list.innerHTML = '';
  $('emptyState').classList.toggle('hidden', cables.length > 0);

  cables.forEach((c, index)=>{
    const totalArea = c.qty * areaFromDiameter(c.od);
    const div = document.createElement('div');
    div.className = 'cable-item';
    div.innerHTML = `
      <div>
        <strong>${c.qty} cabo(s) de ${c.section} mm²</strong>
        <div class="cable-meta">
          ${c.insulation}<br>
          Ø externo: ${c.od.toFixed(2)} mm · Área total: ${totalArea.toFixed(2)} mm²<br>
          ${c.estimated ? 'Diâmetro estimado' : 'Diâmetro informado'}
        </div>
      </div>
      <button class="remove-btn" data-index="${index}">Excluir</button>
    `;
    list.appendChild(div);
  });

  document.querySelectorAll('.remove-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      cables.splice(Number(btn.dataset.index),1);
      renderCables();
      $('resultCard').classList.add('hidden');
    });
  });
}

function addCable(){
  const qty = Number($('qty').value);
  const section = Number($('section').value);
  const insulation = $('insulation').value;
  const auto = $('autoOd').checked;
  const od = auto ? ESTIMATED_OD[insulation]?.[section] : Number($('od').value);

  if(!Number.isInteger(qty) || qty <= 0){
    alert('Informe uma quantidade válida.');
    return;
  }
  if(!section || !od || od <= 0){
    alert('Confira a seção e o diâmetro externo.');
    return;
  }

  cables.push({qty, section, insulation, od:Number(od), estimated:auto});
  renderCables();
}

function formatSize(result){
  if(!result) return 'Acima do maior tamanho cadastrado.';
  return `Mínimo: ${result.minSize} (Ø interno ${result.minId.toFixed(1)} mm). Recomendado: ${result.recSize} (Ø interno ${result.recId.toFixed(1)} mm).`;
}

function calculate(){
  if(!cables.length){
    alert('Adicione pelo menos um grupo de cabos.');
    return;
  }

  const totalQty = cables.reduce((s,c)=>s+c.qty,0);
  const totalArea = cables.reduce((s,c)=>s+c.qty*areaFromDiameter(c.od),0);
  const factor = occupancyFactor(totalQty);
  const requiredArea = totalArea / factor;
  const requiredId = Math.sqrt(4*requiredArea/Math.PI);

  const pvc = selectSize(requiredId, PVC_SIZES);
  const peve = selectSize(requiredId, PEVE_SIZES);
  const estimatedQty = cables.filter(c=>c.estimated).reduce((s,c)=>s+c.qty,0);

  $('rQty').textContent = totalQty;
  $('rArea').textContent = `${totalArea.toFixed(2)} mm²`;
  $('rFactor').textContent = `${(factor*100).toFixed(0)}%`;
  $('rDiameter').textContent = `${requiredId.toFixed(2)} mm`;
  $('rPvc').textContent = formatSize(pvc);
  $('rPeve').textContent = formatSize(peve);

  if(estimatedQty){
    $('warning').textContent = `Atenção: ${estimatedQty} cabo(s) utilizaram diâmetro externo estimado. Confirme no catálogo do fabricante.`;
    $('warning').classList.remove('hidden');
  }else{
    $('warning').classList.add('hidden');
  }

  $('resultCard').classList.remove('hidden');
  $('resultCard').scrollIntoView({behavior:'smooth'});
}

async function shareResult(){
  const text = [
    'Resultado – Calculadora de Eletroduto',
    `Quantidade total: ${$('rQty').textContent}`,
    `Área dos cabos: ${$('rArea').textContent}`,
    `Taxa de ocupação: ${$('rFactor').textContent}`,
    `Diâmetro interno mínimo: ${$('rDiameter').textContent}`,
    `PVC: ${$('rPvc').textContent}`,
    `Peveduto: ${$('rPeve').textContent}`
  ].join('\n');

  if(navigator.share){
    await navigator.share({title:'Dimensionamento de eletroduto', text});
  }else{
    await navigator.clipboard.writeText(text);
    alert('Resultado copiado para a área de transferência.');
  }
}

$('autoOd').addEventListener('change', ()=>{
  $('od').disabled = $('autoOd').checked;
  refreshOd();
});
$('section').addEventListener('change', refreshOd);
$('insulation').addEventListener('change', refreshOd);
$('addBtn').addEventListener('click', addCable);
$('calcBtn').addEventListener('click', calculate);
$('clearBtn').addEventListener('click', ()=>{
  cables = [];
  renderCables();
  $('resultCard').classList.add('hidden');
});
$('shareBtn').addEventListener('click', shareResult);

window.addEventListener('beforeinstallprompt', e=>{
  e.preventDefault();
  deferredPrompt = e;
  $('installBtn').classList.remove('hidden');
});

$('installBtn').addEventListener('click', async ()=>{
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  $('installBtn').classList.add('hidden');
});

if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>navigator.serviceWorker.register('service-worker.js'));
}

$('od').disabled = true;
refreshOd();
renderCables();
