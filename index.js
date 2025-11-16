import express from 'express'
import axios from 'axios'

const app = express()
app.use(express.json())

// ENV Variabel
const FONNTE_TOKEN = process.env.FONNTE_TOKEN
const AGENT_API = process.env.AGENT_API // URL API AI Agent Anda

// Endpoint utama webhook
app.post('/webhook', async (req, res) => {
  try {
    const { sender, message } = req.body

    console.log('Pesan diterima:', sender, message)

    // Panggil AI agent
    const ai = await axios.post(AGENT_API, {
      text: message,
      user: sender,
    })

    const reply = ai.data.reply || 'Maaf, saya tidak mengerti.'

    // Kirim balasan ke Fonnte
    await axios.post(
      'https://api.fonnte.com/send',
      {
        target: sender,
        message: reply,
      },
      { headers: { Authorization: FONNTE_TOKEN } }
    )

    res.json({ status: 'ok' })
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ error: 'internal error' })
  }
})

// Test endpoint
app.get('/', (req, res) => {
  res.send('Webhook aktif')
})

const PORT = process.env.PORT || 10000 // Render biasanya pakai 10000
app.listen(PORT, () => console.log('Server jalan di port', PORT))
