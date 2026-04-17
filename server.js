require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = process.env.PORT || 3000;
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rota de geração paralela de agentes
app.post('/api/generate', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ error: 'Topic é obrigatório' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const send = (agent, type, data) => {
    res.write(`data: ${JSON.stringify({ agent, type, data })}\n\n`);
  };

  try {
    // Dispara 3 agentes em paralelo
    await Promise.all([

      // Agente 1: Roteiro
      (async () => {
        send('roteiro', 'start', null);
        const stream = client.messages.stream({
          model: 'claude-opus-4-5',
          max_tokens: 1000,
          system: 'Você é especialista em criação de conteúdo viral para redes sociais brasileiras.',
          messages: [{
            role: 'user',
            content: `Crie um roteiro para vídeo curto (60-90s, reels/shorts) sobre: "${topic}"\n\nEstrutura:\n1. GANCHO (0-5s)\n2. DESENVOLVIMENTO (5-50s): 3 pontos\n3. VIRADA (50-70s)\n4. CTA (70-90s)\n\nPortuguês brasileiro, direto e envolvente.`
          }]
        });
        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta?.text) {
            send('roteiro', 'chunk', chunk.delta.text);
          }
        }
        send('roteiro', 'done', null);
      })(),

      // Agente 2: Legenda
      (async () => {
        send('legenda', 'start', null);
        const stream = client.messages.stream({
          model: 'claude-opus-4-5',
          max_tokens: 800,
          system: 'Você é especialista em copywriting para Instagram e LinkedIn no Brasil.',
          messages: [{
            role: 'user',
            content: `Crie legenda para Instagram/LinkedIn sobre: "${topic}"\n\n- Primeira linha para o scroll\n- 3-4 parágrafos curtos\n- Emojis estratégicos\n- 10 hashtags em português\n- CTA no final\nTom: direto, humano.`
          }]
        });
        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta?.text) {
            send('legenda', 'chunk', chunk.delta.text);
          }
        }
        send('legenda', 'done', null);
      })(),

      // Agente 3: Prompt VEO3/Kling
      (async () => {
        send('prompt', 'start', null);
        const stream = client.messages.stream({
          model: 'claude-opus-4-5',
          max_tokens: 800,
          system: 'You are a cinematic director specialized in AI video prompts for VEO3 and Kling AI.',
          messages: [{
            role: 'user',
            content: `Create a cinematic 8-second video prompt for VEO3/Kling AI about: "${topic}"\n\nInclude:\n- Visual metaphor scene\n- 85mm lens, specific camera movement\n- Dramatic lighting + color palette\n- Ultra-realistic 4K\n- NO text on screen, NO trademarked elements\n\nReturn ready-to-paste prompt only.`
          }]
        });
        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta?.text) {
            send('prompt', 'chunk', chunk.delta.text);
          }
        }
        send('prompt', 'done', null);
      })()

    ]);

    send('system', 'all_done', null);
    res.end();

  } catch (err) {
    send('system', 'error', err.message);
    res.end();
  }
});

// Rota para gerar código Remotion
app.post('/api/remotion', async (req, res) => {
  const { roteiro, topic } = req.body;
  if (!roteiro) return res.status(400).json({ error: 'Roteiro é obrigatório' });

  try {
    const msg = await client.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 1500,
      system: 'Você é especialista em Remotion (React video framework). Gera componentes funcionais e animados.',
      messages: [{
        role: 'user',
        content: `Baseado neste roteiro:\n\n${roteiro.substring(0, 500)}\n\nGere um componente Remotion completo para "${topic}".\n\nRequisitos:\n- Componente React funcional exportado como default\n- Imports: { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion'\n- 3 cenas: gancho (0-100f), desenvolvimento (100-230f), CTA (230-300f)\n- Animações com interpolate e spring\n- Fundo escuro (#0a0a0a), texto branco, detalhes dourados (#d4a017)\n- Tipografia impactante, estilos inline\n- 300 frames total (10s a 30fps)\n\nRetorne APENAS o código JSX, sem explicações, sem markdown.`
      }]
    });

    let code = msg.content[0].text;
    code = code.replace(/```[a-z]*\n?/g, '').replace(/```/g, '').trim();
    res.json({ code });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Content Agent Studio rodando em http://localhost:${PORT}\n`);
});
