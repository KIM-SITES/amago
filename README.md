# Âmago — Odontologia

Site institucional de uma clínica fictícia, criado para portfólio. O projeto é estático, em português brasileiro, com Astro, TypeScript, GSAP e ScrollTrigger.

[Prévia em desktop](docs/desktop.jpg) · [Prévia em celular](docs/celular.jpg) · [Direção fotográfica](docs/fotografia.md) · [Validação](docs/validacao.md)

## Desenvolvimento

Use Node.js 24 e npm. A partir da raiz do projeto, execute os comandos abaixo.

```sh
npm ci
npm run dev
```

O Astro informa o endereço local no terminal. Para validar e visualizar os arquivos de produção, use os comandos a seguir.

```sh
npm run check
npm run build
npm test
npm run preview
```

O teste usa o Chrome instalado e inicia um servidor local temporário que lê apenas a pasta `dist/`. Para outro executável compatível com Chromium, defina `CHROME_PATH`. As capturas de teste ficam em `.qa/`, fora dos arquivos de produção.

## Publicação na Vercel

Importe a raiz do projeto com a predefinição Astro, Node.js 24, instalação por `npm ci`, build por `npm run build` e diretório de saída `dist`. A página não requer banco de dados, funções, credenciais ou adaptador de servidor.

O build usa `SITE_URL` quando definida, com protocolo HTTPS e o domínio final. Em seguida procura `VERCEL_PROJECT_PRODUCTION_URL`. Sem domínio definido, o build local omite a URL canônica e usa um caminho relativo à raiz para a imagem de compartilhamento. Refaça o build quando mudar o domínio.

## Estrutura

- `src/pages/index.astro` reúne o conteúdo institucional, os metadados e a ordem das seções.
- `src/content.ts` concentra navegação, tratamentos, etapas da primeira consulta e perguntas frequentes.
- `src/components/` contém a marca, os controles, a galeria, a simulação e a imagem responsiva.
- `src/styles/` define cores, tipografia, composição, diálogos e media queries.
- `src/scripts/site.ts` controla a interface. `motion.ts` carrega GSAP sob demanda para máscaras fotográficas e paralaxe. A rolagem é nativa. A preferência por movimento reduzido desativa as animações.
- `src/images/` guarda os originais gerados para o projeto. O Astro produz versões WebP em diferentes larguras. Newsreader e Figtree são servidas localmente via Fontsource.
- `tests/site.mjs` verifica a versão compilada com Playwright e axe.

Os arquivos de Newsreader em `src/fonts/` preservam o ajuste óptico e o repertório latino usado em português. Para ampliar os pesos ou caracteres, ajuste `scripts/fonts.py` e execute-o com Python, FontTools e Brotli. Essa etapa é opcional. O build usa os arquivos prontos. As licenças das fontes estão em `public/`.

## Limites da demonstração

O agendamento permite escolher um dia da semana e um período para visualizar uma mensagem. Os controles não pedem informações de saúde nem de identificação. A interface descarta as escolhas ao fechar. Não há envio, reserva, armazenamento persistente, rastreadores ou integração com uma agenda real.

Para adaptar o site a uma clínica, substitua as imagens e informações fictícias por material autorizado e revise os textos com a equipe responsável. Antes de receber solicitações reais, configure os canais oficiais, o tratamento dos dados e as informações de privacidade correspondentes.
