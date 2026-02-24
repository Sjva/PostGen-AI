import express from 'express'
import fetch from 'node-fetch'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.static('public'))

app.post('/api/generate', async (req, res) => {
	const { topic, platform, tone, language } = req.body


	// ✅ Backend validation
	if (!topic || topic.trim().length < 5) {
		return res
			.status(400)
			.json({ error: 'Topic must be at least 5 characters.' })
	}

	// 🧪 DEMO MODE
	if (process.env.DEMO_MODE === 'true') {
		return res.json({
			text: `🚀 Demo AI Post (${platform})

${topic}

This demo post is written in a ${tone.toLowerCase()} tone.
Perfect for portfolio presentation.

👉 Try another idea!`,
		})
	}

	const prompt = `
You are a professional social media copywriter.

Write a ${tone.toLowerCase()} social media post for ${platform}.
Topic: "${topic}"
Language: ${language}

Rules:
- Clear and engaging
- No emojis unless platform is Instagram
- 1–2 short paragraphs
- End with a soft call to action
  `

	try {
		const response = await fetch(
			'https://api.groq.com/openai/v1/chat/completions',
			{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
				},
				body: JSON.stringify({
					model: 'llama-3.1-8b-instant',
					messages: [
						{ role: 'system', content: 'You are a helpful assistant.' },
						{ role: 'user', content: prompt },
					],
					temperature: 0.7,
				}),
			},
		)

		const data = await response.json()

		if (!data.choices) {
			console.error(data)
			return res.status(500).json({ error: 'Groq API error' })
		}

		res.json({ text: data.choices[0].message.content })
	} catch (err) {
		console.error(err)
		res.status(500).json({ error: 'AI generation failed' })
	}
})

app.listen(3000, () => {
	console.log('✅ Server running at http://localhost:3000')
})
