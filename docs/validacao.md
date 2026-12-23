# Validação da Âmago

## Navegação e acessibilidade

O build estático passou em `npm run check`, `npm run build` e `npm test` com Node 24. A revisão usou Chrome no Windows, com Playwright, axe e capturas de tela. Os testes móveis usaram emulação de janela e toque. Não houve teste em aparelho físico nem em Safari.

Foram verificadas as larguras de 320, 360, 390, 740, 741, 768, 820, 1024, 1280, 1440 e 1920 px. A página manteve as três linhas do título, sem rolagem horizontal. Os destinos internos e os arquivos de imagem foram verificados no build.

O roteiro incluiu abertura e fechamento do menu, tratamento das teclas Tab e Escape, perguntas e tratamentos expansíveis, ampliação e troca de fotos, leitura da política de privacidade e edição da mensagem simulada. A simulação foi fechada e reaberta para conferir a remoção das escolhas. Uma passagem adicional por teclado verificou todas as 33 paradas no desktop e 27 no celular, inclusive a volta do foco ao menu após fechar o agendamento.

O axe não apontou violações nas verificações executadas na página e nos estados testados de menu, galeria e agendamento. Essa checagem automática cobre parte dos critérios de acessibilidade. Também foi verificada a mudança para movimento reduzido com a página em execução.

## Desempenho local

| Medida | Desktop 1440 px | Celular 390 px |
| --- | ---: | ---: |
| Transferência na visita de teste | 855,9 KiB | 394,1 KiB |
| Imagens transferidas | 625,6 KiB | 164,2 KiB |
| Deslocamento acumulado de layout (CLS) | 0,000 | 0,000 |
| Requisições com erro | 0 | 0 |

A medição foi repetida três vezes por largura em servidor local, sem limitar a rede. Houve avisos de carga variável da CPU e peso das fontes. A redução do repertório e dos pesos preservou o desenho óptico da Newsreader e baixou o total das fontes de 292,6 para 168,3 KiB. Os números não estimam o tempo de carregamento de um domínio público.

## Revisão visual

A identidade usa a paleta do briefing, Newsreader e Figtree, retrato em abertura dividida, marca desenhada a partir de arcos e rodapé verde. A voz da clínica é direta e acolhedora, com exemplos do cotidiano e sem alegações de resultados. A equipe e os ambientes retratados são fictícios.

A checagem de estilo da skill de frontend aplica uma grade e um conjunto de componentes próprios. Ela sinaliza a frase de abertura solicitada por não conter a categoria nem um dado numérico, a assinatura circular e o uso de ScrollTrigger em uma clínica. Também espera que cada seção ocupe um número inteiro de telas. O projeto mantém o texto fornecido, as composições assimétricas, os blocos de altura variável e a rolagem nativa. A revisão manual confirmou o alinhamento das margens externas e o espaço entre seções. O aviso de repetição de rótulos curtos foi mantido para situar a pessoa na página e identificar a demonstração no diálogo.

O [registro da revisão de estilo](estilo.json) lista cada apontamento aberto do verificador. Nenhum foi ocultado por exceção manual.
