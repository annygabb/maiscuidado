# Mais Cuidado

**Lembrete de remédio para idosos, com ligação e aviso para a família.**

Projeto do 1º Hackathon Tech Girls (tema: Saúde Pública).

> ⚠️ Todas as pessoas, receitas, remédios e preços deste projeto são **fictícios**.
> O Mais Cuidado **não substitui um profissional de saúde**. Em emergência, ligue para o SAMU (192).

## O problema

Muitos idosos tomam vários remédios por dia, em horários diferentes. Esquecer uma dose, ou tomar duas vezes, é comum e pode ser grave.
Os filhos costumam morar longe e só descobrem o problema depois. A conta dos remédios também pesa e quase sempre fica com um irmão só.

## A solução

1. **Foto da receita.** A IA lê a receita e monta os horários. A família confere antes de valer.
2. **Lembrete na hora.** O celular avisa e a pessoa confirma com um toque: "Tomei".
3. **Ligação quando não confirma.** Depois de 15 minutos sem confirmação, uma assistente liga, pergunta como a pessoa está e só marca como tomado quando ela diz que tomou. "Tá bom" não conta.
4. **Família avisada.** Se ninguém confirma depois de 2 ligações, ou se a pessoa diz que não está bem, os filhos recebem um aviso com as palavras dela. Em queda ou dor no peito, a assistente para de falar do remédio, liga para a família e liga de volta 10 minutos depois.
5. **Conta do mês.** Mostra o que sai de graça pelo Farmácia Popular e divide o resto entre os irmãos (dividir igual ou rodízio, com Pix).

## Veja funcionando

- **Demonstração interativa:** `demo.html`. Ela roda inteira no navegador e não envia nada. Você acompanha um dia da Dona Cida (personagem fictícia):
  - a leitura da receita;
  - o lembrete das 8h;
  - a ligação das 20h, em que você escolhe as respostas dela;
  - o aviso para a família;
  - a conta dividida entre Juliana e Rafael.
- **Vídeo do pitch (40 s):** [`midia/pitch.mp4`](midia/pitch.mp4)
- **Site no ar:** _(link da HostGator)_

## O que tem no site

| Página | O que faz |
|---|---|
| `index.html` | Apresentação: como funciona, um dia minuto a minuto, a ligação, economia, irmãos, preço, perguntas e lista de espera |
| `demo.html` | Demonstração interativa em 3 partes: receita, o dia e a conta |
| `privacidade.html` | Política de privacidade (LGPD) e formulário para tirar o e-mail da lista |
| `lista.php` | Recebe o formulário da lista de espera e guarda o e-mail em `dados/lista.csv`, sem banco de dados |

## Tecnologia

- HTML, CSS e JavaScript escritos do zero, sem framework.
- PHP 7.4+ só para a lista de espera.
- Apache (`.htaccess`): cache, compressão gzip, cabeçalhos de segurança com CSP rígida e bloqueio da pasta `dados/`.
- Lighthouse no celular: 100 em Desempenho, Acessibilidade, Práticas recomendadas e SEO.

## Privacidade

- O site só pede o e-mail da lista de espera. Não pede nome, CPF, telefone nem informação de saúde.
- Não usa cookies, analytics nem scripts de fora: fontes, imagens e scripts vêm do próprio site.
- A lista fica em `dados/lista.csv`, numa pasta que o servidor não deixa abrir pelo navegador. O arquivo não entra no Git (`.gitignore`).
- Qualquer pessoa tira o próprio e-mail da lista em `privacidade.html#sair`.
- O formulário tem proteções: isca para robôs, só aceita envio do próprio site, valida o e-mail e para em 5.000 inscrições.

## Como rodar no computador

```bash
php -S localhost:8000
```

Depois abra http://localhost:8000. Sem PHP a página abre, mas o envio do formulário dá erro.

## Como publicar na HostGator

1. Suba todos os arquivos para `public_html`, inclusive os que começam com ponto (`.htaccess` e `dados/.htaccess`). No Gerenciador de Arquivos, ative "Mostrar arquivos ocultos".
2. Confira se o PHP é 7.4 ou mais novo (cPanel → Selecionar versão do PHP).
3. O site funciona com e sem SSL. Quando o cadeado aparecer (cPanel → SSL/TLS Status), apague o `# ` das 5 linhas indicadas no `.htaccess` para forçar `https://`.
4. Para ver a lista de espera, abra `public_html/dados/lista.csv` no Gerenciador de Arquivos. O separador é `;`.

Todos os links são relativos, então o site funciona em qualquer domínio, até numa subpasta.

## Estrutura

```
index.html          página principal, com SEO e dados estruturados
demo.html           demonstração interativa
privacidade.html    política de privacidade (LGPD)
lista.php           lista de espera (PHP)
dados/              onde a lista fica guardada (fechada para a internet)
.htaccess           configuração do Apache
css/style.css       estilos do site
css/demo.css        estilos da demonstração
js/script.js        animações, perguntas e formulários
js/demo.js          lógica da demonstração
assets/img/         fotos em AVIF e WebP, logo em SVG
assets/fonts/       Plus Jakarta Sans (licença OFL incluída)
midia/pitch.mp4     vídeo do pitch
```

## Identidade visual

- **Cores:**
  - verde-petróleo `#135e55` e `#0b3b35`;
  - menta `#e5f2ec`;
  - areia `#faf6ef`;
  - coral `#f26a4b`.
- **Fonte:** Plus Jakarta Sans.
- **Logo:** o "+" coral é o "Mais" do nome.
- **Música do vídeo:** "Be Happy", da Mixkit (licença gratuita, uso comercial permitido).
