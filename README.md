# Lume — protótipo multiplataforma

Protótipo navegável do Lume, plataforma de gestão e automação condominial. Reproduz em HTML, CSS e JavaScript as telas e os fluxos do sistema atual nas versões **Mobile**, **Web** e **Desktop**. O mascote se chama **Lumi**.

Não há servidor: os dados são fictícios, ficam no navegador e são recriados a cada dia. Nada é enviado a equipamentos.

## Como usar

Abra `index.html` ou publique a pasta no GitHub Pages. Na barra superior é possível trocar a versão exibida, entrar com uma conta de exemplo, reiniciar os dados e simular uma movimentação.

Para percorrer o login, use um dos e-mails abaixo com qualquer senha, ou crie uma conta nova.

| E-mail | Situação |
| --- | --- |
| `ricardo@exemplo.com` | Síndico em um condomínio e morador em outro |
| `jose@exemplo.com` | Porteiro |
| `ana@exemplo.com` | Moradora |
| `paula@exemplo.com` | Síndica |
| `clara@exemplo.com` | Pedido aguardando aprovação |
| `daniel@exemplo.com` | Conta sem condomínio |

Também é possível abrir direto em uma versão com `?modo=mobile`, `?modo=web` ou `?modo=desktop`.

## O que está representado

- Site público, boas-vindas, introdução, login e cadastro.
- Primeiro acesso, pedidos de ingresso, aprovações e troca de condomínio e de perfil.
- Painéis de síndico, porteiro e morador.
- Unidades, usuários, membros, áreas comuns, reservas com agenda, visitantes, visitas, encomendas, ocorrências e finanças.
- Central de portaria: câmera, movimentações, comparação com a fotografia cadastrada, autorização, recusa, entrada, saída e abertura do portão.
- Dispositivos e equipamentos Lume Access: associação, configuração, desativação e desvinculação.

## Simulação da portaria

Um equipamento ativo registra uma movimentação a cada 30 segundos, ou quando se usa **Simular movimento**. Os indicadores da barra superior representam o sensor PIR, o LED da câmera e o LED do portão. A abertura do portão é apenas um registro no protótipo.

## Organização

- `css/palco.css`: barra do protótipo e molduras das versões.
- `css/base.css`, `css/entrada.css`, `css/telas.css`: tema, componentes e telas do aplicativo.
- `js/dados.js` e `js/estado.js`: dados fictícios, perfis e permissões.
- `js/ui.js` e `js/moldura.js`: componentes e navegação.
- `js/telas/`: telas agrupadas por funcionalidade.
- `js/palco.js` e `js/app.js`: simulador e inicialização.
- `assets/mascots/`: expressões do Lumi.
- `assets/camera/`: imagens usadas na demonstração da câmera.

Os scripts são clássicos, sem instalação ou compilação, e devem manter a ordem indicada no `index.html`.

## Publicação

No repositório, em Settings → Pages, selecione a publicação pela branch `main` e a pasta raiz. Os caminhos são relativos, inclusive quando o site está dentro do endereço de um repositório.

## Créditos

Imagem da câmera: fotografia de [CHUTTERSNAP no Unsplash](https://unsplash.com/photos/RlC1eHzJOFI), sob a [licença Unsplash](https://unsplash.com/license), redimensionada e recortada. É uma imagem ilustrativa; não vem de nenhum equipamento.
