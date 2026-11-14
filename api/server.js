// Piece 1: import http from Node's built-ins
import http from 'node:http'

// Piece 2: a function named handleRequest that takes (req, res)
//   if the method is GET and the url is /health:
//     set the status code to 200
//     set the Content-Type header to application/json
//     end the response with { ok: true } turned into a JSON string

/**
 * 
 * @param {http.IncomingMessage} req 
 * @param {http.ServerResponse} res 
 */

function handleRequest(req, res){
  const resBody = {ok: true}
  if (req.method==="GET" && req.url==="/health"){
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(resBody));

  }
}

// Piece 3: create a server, passing it handleRequest

const server = http.createServer(handleRequest);

// Piece 4: listen on port 3000 and log a message when ready

server.listen(3000, () => {
  console.log("Listening on port 3000");
});
