const https = require('https');

const HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json',
};

exports.handler = async function (event) {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: HEADERS, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: HEADERS, body: '{"error":"Method not allowed"}' };

  try {
    const {
      scenarioPrompt,
      userTranscript,
      scenarioCategory,
      // Multimodal fields — optional, populated when CV/VR data is available
      bodyLanguage,
      facialExpression,
      tone,
    } = JSON.parse(event.body || '{}');

    if (!scenarioPrompt || !userTranscript) {
      return { statusCode: 400, headers: HEADERS, body: '{"error":"Missing scenarioPrompt or userTranscript"}' };
    }

    // Build multimodal context block — only include what's present
    const multimodalLines = [];
    if (tone)             multimodalLines.push(`Vocal tone observed: ${tone}`);
    if (facialExpression) multimodalLines.push(`Facial expression observed: ${facialExpression}`);
    if (bodyLanguage)     multimodalLines.push(`Body language observed: ${bodyLanguage}`);

    const multimodalBlock = multimodalLines.length > 0
      ? `\nAdditional context from sensors:\n${multimodalLines.join('\n')}\n`
      : '';

    const prompt = `You are a supportive speech coach evaluating a student's spoken response for a social communication exercise.

Scenario category: ${scenarioCategory || 'general'}
Scenario prompt given to the student: "${scenarioPrompt}"
Student's spoken response: "${userTranscript}"${multimodalBlock}

Evaluate the student's response and return ONLY a valid JSON object with these exact fields:
{
  "passed": true or false,
  "score": number from 0 to 100,
  "feedback": "one or two encouraging sentences about what they did well and one specific thing to improve",
  "clarity": "brief note on how clearly they communicated",
  "appropriateness": "brief note on how appropriate and on-topic the response was"${multimodalLines.length > 0 ? ',\n  "nonverbalNote": "brief note on body language or expression if relevant to the scenario"' : ''}
}

Be encouraging and supportive. A response passes (passed: true) if it is on-topic, reasonably clear, and shows an attempt to address the scenario. Only fail if the response is completely off-topic or too short to evaluate.`;

    const claudeBody = JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }],
    });

    const result = await callClaude(claudeBody);
    const text = result.content[0].text.trim();

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found in Claude response');
    const evaluation = JSON.parse(jsonMatch[0]);

    return { statusCode: 200, headers: HEADERS, body: JSON.stringify(evaluation) };
  } catch (err) {
    console.error('evaluate-speech error:', err.message);
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ error: err.message }) };
  }
};

function callClaude(body) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.anthropic.com',
      path: '/v1/messages',
      method: 'POST',
      headers: {
        'x-api-key': process.env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        if (res.statusCode >= 400) return reject(new Error(`Claude API ${res.statusCode}: ${data}`));
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}
