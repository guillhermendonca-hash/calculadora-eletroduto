# Calculadora de Eletroduto

Aplicativo web instalável (PWA) para dimensionamento de eletrodutos PVC e Peveduto.
Funciona offline no celular depois do primeiro acesso.

## Instalar no celular

1. Abra o endereço publicado no navegador do celular.
2. **Android (Chrome):** menu ⋮ → *Instalar aplicativo*.
3. **iPhone (Safari):** Compartilhar → *Adicionar à Tela de Início*.

O atalho abre em tela cheia, sem barra do navegador, e continua funcionando sem
internet.

## Como calcula

- Área de cada cabo: `π · Ø² / 4`, somada por grupo.
- Taxa de ocupação conforme NBR 5410: **53%** para 1 cabo, **31%** para 2 cabos,
  **40%** para 3 ou mais.
- Diâmetro interno mínimo do eletroduto: `√(4 · área_total / (taxa · π))`.
- A partir daí escolhe a bitola comercial imediatamente superior (mínimo) e a
  seguinte (recomendado), nas tabelas de PVC e Peveduto.

## Atenção

Os diâmetros externos dos cabos são **estimativas de referência** (tabela em
`app.js`, constante `ESTIMATED_OD`). Sempre confirme os diâmetros externos dos
cabos e os diâmetros internos dos eletrodutos nos catálogos dos fabricantes
usados no projeto. Quando o resultado usa diâmetro estimado, o app exibe um
aviso.

## Rodar localmente

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000>.

## Arquivos

| Arquivo | Função |
| --- | --- |
| `index.html` | Estrutura da tela |
| `styles.css` | Estilos, incluindo área segura do notch |
| `app.js` | Tabelas de bitolas, cálculo e interface |
| `manifest.json` | Metadados de instalação do PWA |
| `service-worker.js` | Cache offline (rede primeiro na navegação) |
| `icon.svg`, `icon-*.png` | Ícones do app |

## Atualizar o app publicado

Depois de qualquer alteração em arquivo, incremente `CACHE` em
`service-worker.js` (`eletroduto-v2` → `eletroduto-v3`) e faça o push. Sem isso
os celulares que já instalaram podem continuar com os arquivos antigos.
