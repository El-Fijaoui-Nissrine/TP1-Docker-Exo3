#  TP1 Docker – Exercise 3: Node.js Express App with Docker

##  Objective
This project aims to create a small Node.js application using Express, and then containerize it using Docker.
##  Project Structure
![e0](./images/e0.png)
## File Contents

###  package.json

```json
{
  "name": "node-app",
  "version": "1.0.0",
  "main": "server.js",
  "dependencies": {
    "express": "^4.18.2"
  }
}

```
- Defines the app name, version, and main file.
- dependencies only includes Express.
## server.js
```js
const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => res.send('Welcome to Node App '));
app.get('/api/health', (req, res) => res.json({ status: 'UP' }));
app.get('/api/info', (req, res) => res.json({ env: process.env.NODE_ENV || 'dev' }));
app.get('/api/time', (req, res) => res.json({ time: new Date().toISOString() }));

app.listen(port, () => console.log(`Server started on port ${port}`));

```
- / : home page
- /api/health : server status (for Docker HEALTHCHECK)
- /api/info : Node.js environment
- /api/time : returns current time in ISO format
- Listens on port 3000.
### .dockerignore
```lua
node_modules
npm-debug.log
```
- Ignores unnecessary files during Docker build to reduce image size.
### Dockerfile (v1)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
HEALTHCHECK CMD curl -f http://localhost:3000/api/health || exit 1
CMD ["node", "server.js"]
```
- **FROM node:18-alpine** : lightweight Node.js 18 image
- **WORKDIR /app** : working directory inside container
- **COPY package.json ./** : copy package.json and package-lock.json
- **RUN npm install** : install dependencies
- **COPY . .** : copy the rest of the project
- **EXPOSE 3000** : expose port 3000
- **HEALTHCHECK** : Docker checks if the app is running
- **CMD ["node", "server.js"]** : start the server
### Dockerfile (v2 – Optimized)
```bash
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM node:18-alpine
WORKDIR /app
COPY --from=build /app .
EXPOSE 3000
HEALTHCHECK CMD curl -f http://localhost:3000/api/health || exit 1
CMD ["node", "server.js"]
```
 **Multi-stage build:**
- build stage installs only production dependencies (npm ci --only=production)
- Final stage copies only what is needed → reduces image size
### Docker Commands
- Build and run v1
![e1](./images/e1.png)
![e2](./images/e2.png)
### Test the app

- Open in browser or Postman:

http://localhost:3000
![e3](./images/e3.png)
http://localhost:3000/api/health
![e4](./images/e4.png)
http://localhost:3000/api/info
![e5](./images/e5.png)
http://localhost:3000/api/time
![e6](./images/e6.png)

### Build the optimized version (v2)
![e7](./images/e7.png)
### Compare image sizes between v1 and v2
![e8](./images/e8.png)
#### Observation:
- The optimized image (v2) is smaller by 10MB.
- This reduction comes from the multi-stage build and installing only production dependencies.
- Smaller images are better for faster deployment, lower storage usage, and security.
