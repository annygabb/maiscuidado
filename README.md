# Mais Cuidado

**Lembrete de remédio para idosos, com ligação e aviso para a família.**

**Hackathon:** 1º Hackathon Tech Girls · tema: Saúde Pública  
**Participante:** Anny Gabrielly Gonçalves de Oliveira  
**Área de atuação:** Analista de Sistemas  
**Perfil:** [LinkedIn](https://www.linkedin.com/in/annygabrielly/) · [GitHub](https://github.com/annygabb) · [Portfólio](https://portfolioanny.vercel.app/)

> ⚠️ Todas as pessoas, receitas, remédios, preços e chaves Pix deste projeto são **fictícios**.
> O Mais Cuidado **não substitui um profissional de saúde**. Em emergência, ligue para o SAMU (192).

## Acesso e versão entregue

- **Site no ar (HostGator):** https://annygabriellygoncalv1797010220182.2520032.meusitehostgator.com.br/maiscuidado/
- **Código-fonte:** https://github.com/annygabb/maiscuidado
- **Versão entregue:** branch `versao-entregue`: https://github.com/annygabb/maiscuidado/tree/versao-entregue. Ela aponta para o último commit de 20/12/2026, cujo link completo está no e-mail de submissão, e não recebe mais nenhum commit. O site na HostGator corresponde a essa versão.

## O problema

No Brasil, 40% de quem mora sozinho tem 60 anos ou mais (fonte F1). Muitos idosos tomam vários remédios por dia, em horários diferentes, e 34,4% deles estão com a pressão alta quando ela é medida em casa (fonte F2). Esquecer uma dose, ou tomar duas vezes, é comum e pode ser grave. E, entre os idosos com dificuldade nas tarefas do dia a dia, só 37,9% recebem ajuda (fonte F3).

Os filhos costumam morar longe e só descobrem o problema depois. A conta dos remédios também pesa e quase sempre fica com um irmão só.

## A solução

1. **Foto da receita.** A IA lê a receita e monta os horários. A família confere antes de valer.
2. **Lembrete na hora.** O celular avisa e a pessoa confirma com um toque: "Tomei".
3. **Ligação quando não confirma.** Depois de 15 minutos sem confirmação, uma assistente liga, pergunta como a pessoa está e só marca como tomado quando ela diz que tomou. "Tá bom" não conta.
4. **Família avisada.** Se ninguém confirma depois de 2 ligações, ou se a pessoa diz que não está bem, os filhos recebem um aviso com as palavras dela. Em queda ou dor no peito, a assistente para de falar do remédio, liga para a família e liga de volta 10 minutos depois.
5. **Conta do mês.** Mostra o que sai de graça pelo Farmácia Popular (fonte F4) e divide o resto entre os irmãos (dividir igual ou rodízio, com Pix).

## O que já funciona e o que está no planejamento

O Mais Cuidado é um **projeto em validação**. O que está entregue é o site com a apresentação e uma demonstração interativa. O app e as ligações de verdade ainda não existem.

| Item | Situação |
|---|---|
| Site de apresentação (`index.html`) | ✅ Pronto |
| Demonstração interativa (`demo.html`): leitura da receita, um dia com lembrete, ligação e aviso, conta entre irmãos | ✅ Pronta, **simulada** no navegador, com dados fictícios |
| Leitura da receita por IA | 🧪 Simulada na demonstração |
| Ligação da assistente por voz | 🧪 Simulada na demonstração (você escolhe as respostas) |
| Lista do que sai de graça no Farmácia Popular | 🧪 Na demonstração, com parte da lista oficial como exemplo |
| **Cotação de preço nas farmácias por ligação** | 📋 Em validação, **no planejamento** |
| **Conector para perguntar no Claude ou no ChatGPT** ("meu pai tomou o remédio hoje?") | 📋 Em validação, **no planejamento** |
| App para iPhone e Android | 📋 No planejamento |

No site, os dois itens em planejamento aparecem com a etiqueta **"no planejamento"**.

## Veja funcionando

- **Demonstração interativa:** `demo.html`. Ela roda inteira no navegador e não envia nada. Você acompanha um dia da Dona Cida (personagem fictícia):
  - a leitura da receita (a dose borrada volta marcada para conferir);
  - o lembrete das 8h;
  - a ligação das 20h, em que você escolhe as respostas dela;
  - o aviso para a família;
  - a conta dividida entre Juliana e Rafael.
- **Vídeo do pitch (40 s):** [`midia/pitch.mp4`](midia/pitch.mp4)
- **Site no ar (HostGator):** https://annygabriellygoncalv1797010220182.2520032.meusitehostgator.com.br/maiscuidado/
- **Prévia:** https://maiscuidado-dusky.vercel.app/

### Percurso sugerido para avaliar

1. Abra `index.html` e role até "Uma manhã da Dona Cida" para entender o fluxo.
2. Abra a **Demonstração**. Na parte 1, toque em **"Ler a receita com IA (simulado)"**. A Rosuvastatina volta marcada porque a dose estava borrada: toque em **"Conferi, está certo"**.
3. Na parte 2, toque em **"Começar o dia"** e depois em **"Até o próximo acontecimento"**. Quando a ligação começar, escolha as respostas da Dona Cida (por exemplo, "Estou um pouco tonta" e "Ainda não"). Veja o aviso chegar no celular da filha.
4. Na parte 3, veja o que sai de graça e a divisão da conta entre os irmãos.

## O que tem no site

| Página | O que faz |
|---|---|
| `index.html` | Apresentação: como funciona, um dia minuto a minuto, a ligação, economia, irmãos, preço, perguntas |
| `demo.html` | Demonstração interativa em 3 partes: receita, o dia e a conta |
| `privacidade.html` | Política de privacidade (LGPD): o site não coleta nenhum dado |

## Tecnologia

- HTML, CSS e JavaScript escritos do zero, sem framework e sem servidor: o site é estático.
- Apache (`.htaccess`): cache, compressão gzip, cabeçalhos de segurança com CSP rígida.
- Lighthouse no celular: 100 em Desempenho, Acessibilidade, Práticas recomendadas e SEO (medido antes da última revisão).

## Uso de IA declarado

- O código, os textos e o vídeo do pitch foram feitos com a ajuda de um assistente de IA (Claude, da Anthropic).
- As fotos do site são **imagens geradas por IA**. Elas não mostram pessoas reais.
- As decisões e a revisão final são minhas.

## Privacidade

- **O site não coleta nenhum dado.** Não tem cadastro, formulário nem lista de espera.
- Não usa cookies, analytics nem scripts de fora: fontes, imagens e scripts vêm do próprio site.
- A demonstração roda só no navegador. O que a pessoa digita nela some ao recarregar a página.

## Como rodar no computador

```bash
python3 -m http.server 8000
```

Depois abra http://localhost:8000.

## Como publicar na HostGator

1. Suba todos os arquivos para `public_html` (ou para uma subpasta), inclusive o `.htaccess`. No Gerenciador de Arquivos, ative "Mostrar arquivos ocultos".
2. O site funciona com e sem SSL. Quando o cadeado aparecer (cPanel → SSL/TLS Status), apague o `# ` das 5 linhas indicadas no `.htaccess` para forçar `https://`.

Todos os links são relativos, então o site funciona em qualquer domínio, até numa subpasta.

## Estrutura

```
index.html          página principal, com SEO e dados estruturados
demo.html           demonstração interativa
privacidade.html    política de privacidade (LGPD)
.htaccess           configuração do Apache
css/style.v2.css    estilos do site
css/demo.css        estilos da demonstração
js/script.v2.js     animações e perguntas
js/demo.js          lógica da demonstração
assets/img/         fotos (geradas por IA) em AVIF e WebP, logo em SVG
assets/fonts/       Plus Jakarta Sans (licença OFL incluída)
midia/pitch.mp4     vídeo do pitch
```

O `style` e o `script` têm `v2` no nome porque o `.htaccess` guarda CSS e JS em cache por um ano: o nome novo faz o navegador baixar a versão atual.

## Identidade visual

- **Cores:**
  - verde-petróleo `#135e55` e `#0b3b35`;
  - menta `#e5f2ec`;
  - areia `#faf6ef`;
  - coral `#f26a4b`.
- **Fonte:** Plus Jakarta Sans.
- **Logo:** o "+" coral é o "Mais" do nome.
- **Música do vídeo:** "Be Happy", da Mixkit (licença gratuita, uso comercial permitido).

## Fontes

Datas de acesso: 20/12/2026. Os números do site e deste README vêm destas fontes; os exemplos da demonstração são fictícios.

**F1 · Proporção de brasileiros que moram sozinhos cresce 52% em 12 anos**
- Agência Brasil, 22/08/2025, com dados da PNAD Contínua 2024 (IBGE).
- https://agenciabrasil.ebc.com.br/geral/noticia/2025-08/proporcao-de-brasileiros-que-moram-sozinhos-cresce-52-em-12-anos
- Informação usada: "Quarenta por cento das unidades unipessoais [com um único morador] no Brasil são ocupadas por pessoas de 60 anos ou mais" (fala da analista do IBGE na reportagem).
- Onde: número "40%" da página inicial e "O problema", neste README.

**F2 · Fiocruz apresenta pesquisa abrangente sobre a saúde dos idosos no país (ELSI-Brasil, 3.ª onda, 2023-2024)**
- Agência Brasil, 26/05/2026. Pesquisa da Fiocruz e da UFMG.
- https://agenciabrasil.ebc.com.br/saude/noticia/2026-05/fiocruz-apresenta-pesquisa-abrangente-sobre-saude-dos-idosos-no-pais
- Informação usada: "A pesquisa realizou a aferição domiciliar da pressão arterial e identificou que 34,4% dos idosos apresentam níveis compatíveis com a doença (pressão igual ou superior a 14 por 9)."
- Onde: número "34,4%" da página inicial e "O problema".

**F3 · Mesma reportagem da F2 (ELSI-Brasil)**
- Informação usada: "Apenas 37,9% dos idosos com limitações diárias recebem ajuda para suas atividades."
- Onde: número "37,9%" da página inicial e "O problema".

**F4 · Farmácia Popular (Ministério da Saúde)**
- https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular
- Lista de medicamentos e insumos, atualizada em 31/08/2026: https://www.gov.br/saude/pt-br/composicao/sectics/farmacia-popular/arquivos/lista-de-medicamentos-e-insumos-pfpb.pdf
- Informação usada: desde 14/02/2025, o programa disponibiliza gratuitamente 100% dos medicamentos do seu elenco, que inclui losartana potássica 50 mg e cloridrato de metformina 850 mg. A rosuvastatina não está na lista; por isso aparece como "pago" na demonstração.
- Onde: seção "Economia" da página inicial e parte 3 da demonstração.

**F5 · Preços de medicamentos (Anvisa, CMED)**
- https://www.gov.br/anvisa/pt-br/assuntos/medicamentos/cmed/precos
- Folheto "Preços de medicamentos: existe um limite?" (Anvisa/CMED, publicado pelo Ministério da Justiça): https://www.gov.br/mj/pt-br/assuntos/seus-direitos/consumidor/Anexos/consumo-e-saude-n-35-precos-de-medicamentos-existe-um-limite-final-3-anvisacmed.pdf
- Informação usada: a CMED publica a lista com o Preço Máximo ao Consumidor (PMC), atualizada todo mês, e "qualquer valor abaixo do PMC é permitido".
- Onde: "Preço máximo pela tabela CMED", na página inicial e na demonstração.

**F6 · Componente Especializado da Assistência Farmacêutica, o "Alto Custo" (Ministério da Saúde)**
- https://www.gov.br/saude/pt-br/composicao/sectics/daf/ceaf
- Informação usada: o CEAF garante medicamentos para condições definidas em Protocolos Clínicos e Diretrizes Terapêuticas, pactuados entre União, estados e municípios.
- Onde: seção "Economia" da página inicial.
