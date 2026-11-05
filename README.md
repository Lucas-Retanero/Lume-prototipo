# Lume — protótipo multiplataforma

Abra `index.html` para explorar Mobile, Web e Desktop e os quatro perfis do sistema. O mascote se chama **Lumi**.

## Organização

- `index.html` contém a estrutura da aplicação e a ordem de carregamento.
- `css/styles.css` importa as folhas menores na ordem de aplicação.
- `css/layers/` contém base, componentes e layouts responsivos.
- `css/reference.css` reúne o acabamento inspirado nas telas de referência.
- `css/auth-layout.css` adapta abertura e autenticação para cada plataforma.
- `js/data/` contém entidades, dados demonstrativos e permissões.
- `js/core/` contém armazenamento, navegação, ações e eventos.
- `js/pages/` contém as telas agrupadas por funcionalidade.
- `js/rules/` contém regras de negócio e escopo por condomínio.
- `js/ui/` contém componentes, ícones e apresentação por plataforma.
- `js/main.js` inicia a aplicação após o carregamento das dependências.
- `assets/mascots/vermelho/` e `assets/mascots/branco/` contêm as seis expressões do Lumi em cores sólidas.

Os arquivos usam dois espaços de indentação. Os scripts clássicos compartilham o estado da aplicação e devem manter a ordem indicada no HTML. O projeto funciona sem instalação ou compilação.

## Mascotes

As duas famílias incluem `normal.svg`, `feliz.svg`, `triste.svg`, `duvida.svg`, `alerta.svg` e `sono.svg`. Os contornos foram aproveitados da biblioteca original. O corpo vermelho usa `#E25D44`, o corpo branco usa `#FFFFFF` e os olhos usam a cor contrastante da identidade.

## Publicação

Envie o conteúdo desta pasta para a raiz do repositório. Em Settings → Pages, selecione a publicação pela branch `main` e a pasta raiz. Os caminhos são relativos, inclusive quando o site está dentro do endereço de um repositório.

## Demonstração

Use o seletor superior para alternar perfis. O login inicial de morador é `mariana@example.com`, com senha `lume123`. Os registros são fictícios e ficam no navegador. Publicações, pagamentos e autorizações são operações demonstrativas.
