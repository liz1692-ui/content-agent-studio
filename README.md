# Content Agent Studio

Painel de agentes paralelos para criação de conteúdo + vídeo Remotion.

## Como rodar

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar API Key
```bash
cp .env.example .env
# Edite .env e coloque sua ANTHROPIC_API_KEY
```

### 3. Iniciar o servidor
```bash
npm start
```

Acesse: **http://localhost:3000**

---

## Remotion (vídeo)

### Instalar Remotion
```bash
npm install remotion @remotion/cli react react-dom
```

### Visualizar ao vivo
```bash
npm run remotion:preview
```

### Renderizar vídeo MP4
```bash
npm run remotion:render
# Gera: out/video.mp4 (1080x1920 vertical, 10s)
```

---

## Estrutura do projeto

```
content-agent-studio/
├── server.js              # Servidor Express + proxy Anthropic
├── public/
│   └── index.html         # Interface do painel (abre em localhost:3000)
├── src/
│   └── remotion/
│       ├── index.jsx      # Root Remotion com Composition
│       └── ContentVideo.jsx  # Componente base (substituir pelo gerado)
├── out/                   # Vídeos renderizados
├── .env                   # Sua API Key (não commitar!)
└── package.json
```

---

## Agentes disponíveis

| Agente | O que faz |
|--------|-----------|
| **Roteiro** | Roteiro completo 60-90s com gancho, desenvolvimento e CTA |
| **Legenda** | Legenda Instagram/LinkedIn com hashtags |
| **VEO3/Kling** | Prompt cinematográfico para IA de vídeo |
| **Remotion** | Componente React animado pronto para renderizar |

---

## Deploy no Railway

```bash
railway login
railway init
railway up
```

Adicione a variável `ANTHROPIC_API_KEY` nas variáveis de ambiente do Railway.
