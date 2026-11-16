import http from 'node:http'

// Lesson 0.3: add more routes, handle mock transaction data

// sample data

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

const endpoints = [
  "/health"
]

/**
 * 
 * @param {http.IncomingMessage} req 
 * @param {http.ServerResponse} res 
 */

function handleRequest(req, res){

  if (req.method === "GET" && req.url === "/health"){
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    const resBody = {ok: true}
    res.end(JSON.stringify(resBody));

  }
  else if (req.method === "GET" && req.url === "/transactions"){
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(exampleTransactions));
  }
  else {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'application/json');
    const resBody = {error: "Not found"}
    res.end(JSON.stringify(resBody));
  }
}

const server = http.createServer(handleRequest);
server.listen(3000, () => {
  console.log("Listening on port 3000");
});
