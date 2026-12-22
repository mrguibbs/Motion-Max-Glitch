<p align="center"><img src="docs/media/banner.webp" width="100%" alt="As palavras Motion Max Glitch rasgadas em fatias azuis e vermelhas, depois nítidas"></p>

# Motion Max Glitch

Transforme suas palavras e seus próprios vídeos em vídeos com efeito glitch, feitos pelo [Claude Code](https://claude.com/claude-code) e renderizados no seu computador com [Node.js](https://nodejs.org), [FFmpeg](https://ffmpeg.org) e [Google Chrome](https://www.google.com/chrome/).

[English](README.md) · **Português**

<table>
  <tr>
    <td align="center"><img src="docs/media/starter.webp" width="230" alt="Exemplo vertical em laranja"></td>
    <td align="center"><img src="docs/media/pt-br.webp" width="230" alt="Exemplo vertical em português, em roxo"></td>
    <td align="center"><img src="docs/media/your-clip.webp" width="420" alt="Exemplo horizontal com um vídeo filmado e legendas"></td>
  </tr>
  <tr>
    <td align="center"><a href="examples/starter/video.json">Vertical, laranja</a></td>
    <td align="center"><a href="examples/pt-br/video.json">Em português, roxo</a></td>
    <td align="center"><a href="examples/your-clip/video.json">Vídeo com legendas, azul</a></td>
  </tr>
</table>

Todos os vídeos acima foram feitos com este repositório. Os arquivos estão em [`examples/`](examples).

## ✨ O que você ganha

- **Sete cenas com glitch** para combinar: títulos, antes e depois, uma palavra sendo medida, números, frases rápidas, seu próprio vídeo e um final.
- **Sua marca:** sua cor, seu nome, seu idioma, seu formato (Reels, YouTube, quadrado, 4:5).
- **Som incluído:** batidas, cliques e graves são gerados para o seu vídeo. Você pode somar a sua música.
- **Nenhum serviço pago é necessário.** Tudo aqui renderiza no seu computador. O Claude Code precisa da conta dele.

## 🚀 Como instalar

### 1. Instale o que ele precisa

Você precisa do Node.js 22 ou mais novo, FFmpeg, Google Chrome, [Git](https://git-scm.com) e Claude Code.

**Mac**, com o [Homebrew](https://brew.sh):

```bash
brew install node ffmpeg git
```

**Windows**, no PowerShell:

```powershell
winget install OpenJS.NodeJS.LTS Gyan.FFmpeg Git.Git Google.Chrome
```

**Linux:** instale Node.js 22+, FFmpeg, Git e Chrome pelo gerenciador de pacotes.

> Testado em um Mac com chip Apple. Os comandos também foram escritos para Windows e Linux, mas ainda não foram testados neles.

### 2. Instale a skill

**Mac e Linux**

```bash
git clone https://github.com/mrguibbs/Motion-Max-Glitch.git ~/.claude/skills/motion-max-glitch
```

**Windows (PowerShell)**

```powershell
git clone https://github.com/mrguibbs/Motion-Max-Glitch.git "$HOME\.claude\skills\motion-max-glitch"
```

### 3. Confira se está tudo pronto

```bash
node ~/.claude/skills/motion-max-glitch/glitch.mjs check
```

### 4. Peça um vídeo

Abra o Claude Code em qualquer pasta, comece uma sessão nova e escreva o que você quer:

```text
Use a motion-max-glitch para fazer um vídeo vertical de 15 segundos sobre a minha
cafeteria. Minha cor é #00C2A8 e meu perfil é @minhacafeteria. Me mostre a prévia antes.
```

O Claude escreve as cenas, mostra uma imagem de prévia e entrega o `final.mp4`.

## 💬 Prompts para copiar

**Com o seu próprio vídeo**

```text
Use a motion-max-glitch no falando.mp4. Coloque legendas no que eu digo, um glitch
grande na palavra mais importante, e termine com o meu perfil, @seuperfil. Mantenha a minha voz.
```

**Uma abertura para o YouTube**

```text
Use a motion-max-glitch para fazer uma abertura de 4 segundos em 16:9. Só o nome do
meu canal e uma frase: "Código, com calma". Use branco e vermelho.
```

**Antes e depois**

```text
Use a motion-max-glitch para mostrar o jeito chato de fazer [coisa] e depois cortar
para o meu jeito. Vertical, em português.
```

**Corrigir algo**

```text
Na cena 2 o texto está longo. Deixe com três palavras e coloque o glitch na última.
```

## 🎬 Como funciona

| Passo | O que acontece | Comando |
|---|---|---|
| 1. Escrever | Sua ideia vira uma lista de cenas no `video.json` | `new meu-video` |
| 2. Olhar | Uma imagem com todas as cenas, em segundos | `look meu-video` |
| 3. Rascunho | Um vídeo na metade do tamanho, para sentir o ritmo | `draft meu-video` |
| 4. Finalizar | O vídeo final com som, `final.mp4` | `make meu-video` |

## 🛠️ Usar sem o Claude

Também funciona à mão. Na pasta da skill:

```bash
node glitch.mjs new meu-video
```

Abra `videos/meu-video/video.json` em qualquer editor de texto e troque as palavras. Depois:

```bash
node glitch.mjs look videos/meu-video
```

```bash
node glitch.mjs make videos/meu-video
```

## 🧩 As sete cenas

<p align="center"><img src="docs/media/scenes.jpg" width="100%" alt="Uma imagem de cada uma das sete cenas"></p>

| Cena | Para que serve |
|---|---|
| `title` | Uma ideia grande |
| `versus` | A versão chata, depois a sua |
| `scan` | Uma palavra sendo medida, depois um veredito |
| `number` | Um número que salta e para |
| `words` | Frases curtas, uma depois da outra |
| `clip` | O seu vídeo com legendas e glitches |
| `end` | Seu nome e uma frase |

Todas as opções estão em [docs/SCENES.md](docs/SCENES.md), e as cores, a tipografia e o ritmo em [docs/STYLE.md](docs/STYLE.md) (em inglês).

## 🩹 Se algo der errado

| O que aparece | O que fazer |
|---|---|
| O Claude não usa a skill | Comece uma sessão nova e escreva "use a motion-max-glitch" |
| `MISSING` na checagem | Instale o programa, abra um terminal novo e confira de novo |
| `Google Chrome not found` | Aponte `CHROME_PATH` para onde o Chrome está |
| `video.json has a typo` | Normalmente falta uma vírgula ou aspas. Peça ao Claude para corrigir |
| Texto pequeno demais | Use menos palavras ou divida as linhas com `\|` |
| Um rosto ficou cortado | Use `focus` na cena `clip`: 0 esquerda, 0.5 meio, 1 direita |
| Está lento | Use `look` e `draft` enquanto trabalha e feche programas pesados |

Para atualizar, rode `git pull` na pasta da skill. Para remover, apague essa pasta.

## ⚠️ Imagens piscando

Vídeos com glitch piscam e saltam. Podem incomodar pessoas sensíveis a luz piscante, e esta ferramenta não foi testada em um padrão de fotossensibilidade. Coloque um aviso quando for importante.

## 🙏 Créditos

O motor é o **[motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing)**, de **[Tejas Makwana](https://x.com/makwanatejas170)**, código aberto sob a licença Apache-2.0. Se você gostou do movimento, deixe uma estrela no original. O estilo glitch, as cenas, o som e os guias são do **[MrGuibbs](https://instagram.com/mrguibbs)**. Veja em [CHANGES.md](CHANGES.md) exatamente o que é novo.

## 📄 Licença

[Apache-2.0](LICENSE). Os vídeos que você faz são seus. O GSAP, incluído no motor, mantém a [própria licença](https://gsap.com/standard-license), com condições para quem cria ferramentas visuais de animação. Todos os avisos estão em [NOTICE](NOTICE) e [engine/NOTICE](engine/NOTICE).
