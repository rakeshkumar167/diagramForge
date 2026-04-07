const PROMPT_TEMPLATE = `You are an expert system architect and diagram designer.

Convert the following architecture description into a draw.io (mxGraph XML) diagram.

Requirements:
- Create a clean, visually appealing architecture diagram
- Use proper spacing and alignment (minimum 40px between components)
- Group related components using container/swimlane cells
- Add labels and annotations where necessary
- Use standard architecture icons/shapes (rounded rectangles for services, cylinders for databases, cloud shapes for cloud services, etc.)
- Ensure arrows clearly represent data flow with descriptive labels
- Optimize for readability
- Use a professional color scheme (blues, grays, greens)
- Set the diagram page size to fit the content

IMPORTANT: Return ONLY the raw mxGraph XML starting with <mxGraphModel> and ending with </mxGraphModel>. Do NOT wrap it in markdown code fences or any other text.

Architecture details:
`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { text } = req.body

  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ error: 'Please provide an architecture description' })
  }

  const apiKey = process.env.GROK_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: 'API key not configured' })
  }

  try {
    const response = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'grok-3',
        messages: [
          {
            role: 'user',
            content: PROMPT_TEMPLATE + text.trim(),
          },
        ],
        temperature: 0.3,
      }),
    })

    if (!response.ok) {
      const errBody = await response.text()
      console.error('Grok API error:', response.status, errBody)
      return res.status(502).json({ error: 'AI service returned an error. Please try again.' })
    }

    const data = await response.json()
    let content = data.choices?.[0]?.message?.content

    if (!content) {
      return res.status(502).json({ error: 'No response from AI service' })
    }

    // Strip markdown code fences if present
    content = content.replace(/^```(?:xml)?\s*\n?/i, '').replace(/\n?```\s*$/i, '')
    content = content.trim()

    // Extract mxGraphModel if there's surrounding text
    const match = content.match(/<mxGraphModel[\s\S]*<\/mxGraphModel>/)
    if (!match) {
      console.error('Invalid XML response:', content.substring(0, 500))
      return res.status(502).json({ error: 'AI generated an invalid diagram. Please try again with a clearer description.' })
    }

    return res.status(200).json({ xml: match[0] })
  } catch (err) {
    console.error('Generate diagram error:', err)
    return res.status(500).json({ error: 'Internal server error. Please try again.' })
  }
}
