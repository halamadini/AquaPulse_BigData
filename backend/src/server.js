import 'dotenv/config'
import express from 'express'
import cors from 'cors'

const app = express()
const port = Number(process.env.PORT || 5000)

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'AquaPulse backend',
    message: 'Backend environment is running',
  })
})

app.listen(port, () => {
  console.log(`AquaPulse backend listening on http://localhost:${port}`)
})
