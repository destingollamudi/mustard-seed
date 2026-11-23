import express from 'express';

const exampleTransactions = [
  {
    id: "1",
    date: "2026-11-10",
    description: "Jenni's store #67",
    amountCents: -624,
    pending: true
  },
    {
    id: "2",
    date: "2026-11-12",
    description: "DELOITTE CONSULTING LLP",
    amountCents: 202826,
    pending: false
  },
  {
    id: "3",
    date: "2026-11-13",
    description: "Publix store #67",
    amountCents: -1425,
    pending: true
  }
  
]

const app = express();

app.get('/health', (req, res) => {
  res.json({ ok: true });
})

app.get('/transactions', (req, res) => {
  res.json(exampleTransactions);
})

app.listen(3000, ()=>{console.log("Listening on port 3000")})