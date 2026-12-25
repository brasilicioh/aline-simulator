# Aline's Simulator

Projeto escolar desenvolvido para a disciplina de Física (Mecânica Clássica e Termodinâmica) no IFRN — Parnamirim.

**Professora:** Aline Gomes

**Autores:**

| Aluno               | GitHub                                          |
| ------------------- | ----------------------------------------------- |
| Brasilicio Henrique | [brasilicioh](https://github.com/brasilicioh)   |
| Guilherme Aleixo    | [G-Aleixo](https://github.com/G-Aleixo)         |
| Jade Raquel         | [JadeRaquel](https://github.com/JadeRaquel) |
| Kaio Henrique       | [PC123456789N](https://github.com/PC123456789N) |
| Talita Kauane       | [TalitaKauane](https://github.com/TalitaKauane) |

## Descrição

Simulador educativo de cinemática que permite calcular e visualizar movimentos básicos: Movimento Retilíneo Uniforme (MRU), Movimento Uniformemente Variado (MUV) e Queda Livre. O objetivo é apoiar o aprendizado com entradas controláveis (posições, velocidades, acelerações, gravidade) e mostrar resultados numéricos e gráficos.

## Objetivos

- Fornecer cálculo automático das grandezas envolvidas em MRU, MUV e Queda Livre.
- Permitir alterar a aceleração da gravidade para simular diferentes planetas ou ambientes.
- Ser uma ferramenta didática clara e de fácil uso para estudantes.

## Funcionalidades

- **MRU:** posição em função do tempo, com velocidade constante nos dois sentidos.
- **MUV:** posição e velocidade em função do tempo, inclusive quando Aline freia, para e volta.
- **Queda Livre:** tempo de queda, altura e velocidade, com altura e gravidade configuráveis, dez astros prontos, da Lua ao Sol, e um espaço vazio para a gravidade personalizada. Com gravidade negativa, Aline sobe até sair da tela, e os números e os gráficos param no topo da cena.
- Nas três simulações: animação em tempo real, valores do instante atual, gráficos com a função horária e botões de iniciar, pausar, continuar e reiniciar.
- Aline pode ser arrastada com o mouse ou o dedo para mudar a posição inicial (MRU e MUV) ou a altura (Queda Livre).
- As barras cobrem os valores mais comuns; os campos de texto aceitam números de até 1 milhão. A pista cresce sozinha para caber Aline.
- Interface web leve, que funciona no computador e no celular.

## Fórmulas

As fórmulas principais utilizadas no simulador são apresentadas abaixo.

### MRU (Movimento Retilíneo Uniforme)

- Velocidade média (constante): $v = \dfrac{\Delta S}{\Delta t}$
- Posição em função do tempo (função horária):
  $$S(t) = S_0 + V\,t$$

Onde $S_0$ é a posição inicial, $V$ é a velocidade (constante) e $t$ é o tempo.

### MUV (Movimento Uniformemente Variado)

- Aceleração média (constante): $a = \dfrac{\Delta V}{\Delta t}$
- Velocidade em função do tempo:
  $$V(t) = V_0 + a\,t$$
- Posição em função do tempo (função horária):
  $$S(t) = S_0 + V_0\,t + \tfrac{1}{2}a\,t^2$$
- Relação de Torricelli (sem tempo):
  $$V^2 = V_0^2 + 2a\Delta S$$

Onde $V_0$ e $S_0$ são velocidade e posição iniciais, $a$ é a aceleração constante e $\Delta s = s - s_0$.

### Queda Livre

Assumindo aceleração vertical constante igual a $g$ (positiva para baixo):

- Altura/posição em função do tempo (partindo do repouso vertical inicial $V_{0y}=0$):
  $$H(t) = H_0 - \tfrac{1}{2}g\,t^2$$
- Tempo de queda a partir de uma altura $H$ (sem velocidade inicial vertical):
  $$t = \sqrt{\dfrac{2H}{g}}$$
- Velocidade ao atingir o solo:
  $$v = g\,t = \sqrt{2gH}$$
- Com $g$ negativa, as mesmas fórmulas levam Aline para cima. Ela sobe sem parar, e o simulador mede o tempo de $H_0$ até a altura máxima da cena, $H_{\text{máx}}$:
  $$t = \sqrt{\dfrac{2(H_{\text{máx}} - H_0)}{|g|}}$$

Observação: no simulador, a velocidade é positiva quando Aline desce e negativa quando ela sobe. A resistência do ar não é considerada.

Valores de $g$ de cada astro:

| Astro    | $g$ (m/s²) | Astro   | $g$ (m/s²) |
| -------- | ---------- | ------- | ---------- |
| Terra    | 9,8        | Júpiter | 23,1       |
| Lua      | 1,6        | Saturno | 9,0        |
| Mercúrio | 3,7        | Urano   | 8,7        |
| Vênus    | 8,9        | Netuno  | 11,0       |
| Marte    | 3,7        | Sol     | 274        |

Fonte: tabelas da NASA para os [planetas](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) e para o [Sol](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). Júpiter, Saturno, Urano, Netuno e o Sol não têm solo firme: nos planetas, $g$ é medido onde a pressão do gás é de 1 bar; no Sol, na superfície visível.

## Tecnologias

- Vite
- React e React Router
- TypeScript
- Tailwind CSS
- Recharts (gráficos)
- Vitest (testes automatizados)

## Estrutura do projeto

```txt
src/
├─ assets/          imagens: cenários, sprites e fotos
├─ components/
│  ├─ charts/       gráficos em função do tempo
│  ├─ frames/       telas das simulações (MRU e MUV usam a mesma)
│  ├─ sprites/      Aline animada
│  └─ utils/        botões, controles, avisos e formatação de números
├─ hooks/           animação, arraste, pista e altura de Aline
├─ pages/           menu e créditos
└─ simulations/
   ├─ mru/  muv/  ql/
   ├─ track.ts      ajuste entre a pista e a posição de Aline
   └─ utils.ts      validações e conversão de metros para pixels
```

Cada simulação segue o mesmo padrão:

- `*Simulator.tsx`: guarda os valores escolhidos e liga as partes;
- `formulas.ts`: a física;
- `graph.ts`: os pontos dos gráficos;
- `animate.ts`: leva a física para a animação;
- `*.test.ts`: os testes.

## Como rodar o projeto

1. Clone o repositório:

```bash
git clone https://github.com/brasilicioh/aline-simulator.git
```

2. Acesse o repositório:

```bash
cd aline-simulator
```

3. Instale as dependências:

```bash
npm install
```

4. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

5. Abra o navegador em `http://localhost:5173` (ou na porta indicada no terminal).

Outros comandos:

```bash
npm test         # testes automatizados
npm run lint     # verificação do código
npm run build    # gera a versão final em dist/
npm run deploy   # publica a pasta dist/ no GitHub Pages (rode o build antes)
```

Requer Node.js 22.12 (ou outra 22 mais nova), 24, ou 26 em diante.

## Observações

- Este projeto foi produzido como trabalho escolar e tem finalidade pedagógica.
