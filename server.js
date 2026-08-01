import http from 'http';
import fs from 'fs/promises';
import path from 'path';
import * as esbuild from 'esbuild';
// import { load } from './src/script.server.js';

const serverPort = process.env.PORT;

const server = http.createServer(async (req, res) => {
    // console.log(req.url, typeof req.url, req.url == '/src/script.js')
    const jsHeaders = {
        "Content-Type": "application/javascript",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, OPTIONS",
    }
    if (req.method === "OPTIONS") {
        res.writeHead(204, jsHeaders)
        return res.end();
    } if (req.method == "GET" && arePathsMatching(req.url, ['/login', '/register', '/home'])) {
        // const user = load()
        let filePath = `./src/pages${req.url}.js`
        // const createComponent = await import(filePath)
        const result = await esbuild.build({
            entryPoints: [filePath],
            bundle: true,
            write: false,
            format: 'iife', // Immediately invoked function expression
            minify: true,
            define: {
                // CHILDREN: createComponent,
            //     serverData: JSON.stringify(user)
            }
        })
        const outputFile = result.outputFiles[0];
        
        const html = await loadAndInterpolate('index.html', {
            children: '',
            script: outputFile.text,
        })
        res.writeHead(200, {"Content-Type": 'text/html'});
        return res.end(html);
    }
    if ((req.url === '/' || req.url === '/index.html') && req.method == "GET") {
        const { load } = await import('./src/script.server.js')
        const user = load()
        const result = await esbuild.build({
            entryPoints: ['./src/script.js'],
            bundle: true,
            write: false,
            format: 'iife', // Immediately invoked function expression
            minify: true,
            // bundle: true,
            minifySyntax: true,
            define: {
                serverData: JSON.stringify(user)
            }
        })
        const outputFile = result.outputFiles[0];
        
        const html = await loadAndInterpolate('index.html', {
            children: '',
            script: outputFile.text,
        })
        res.writeHead(200, {"Content-Type": 'text/html'});
        return res.end(html);
    } 
    // else if (req.url === '/script.js' && req.method === "GET") {
    //     const user = load()        
    //     try {
    //         const result = await esbuild.build({
    //             entryPoints: ['./src/script.js'],
    //             bundle: true,
    //             write: false,
    //             format: 'iife', // Immediately invoked function expression
    //             minify: true,
    //             define: {
    //                 serverData: JSON.stringify(user)
    //             }
    //         })
    //         const outputFile = result.outputFiles[0];
    //         console.log(outputFile.text)
    //         res.writeHead(200, {
    //             "Content-Type": "application/javascript",
    //             "Content-Length": outputFile.contents.length,
    //         })
    //         return res.end(outputFile.contents)
    //     } catch (err) {
    //         res.writeHead(404, {"Content-Type": "text/plain"})
    //         console.error(`script is wrong ${err}`)
    //         return res.end(`Error: File not found (${err}`)            
    //     }
    // }
    else if (arePathsMatching(req.url, ['/state.js', '/state']) && req.method == "GET") {
        try {
            // console.log('Getting state.js')
            const file = await fs.readFile('./src/state.js', {encoding: "utf8"})
            // console.log('got the state.js')
            res.writeHead(200, {"Content-Type": "application/javascript"})
            return res.end(file)
        } catch (err) {
            console.error(`script is wrong ${err}`)
        }
    }
})

server.listen(serverPort, () => {
    console.log(`Server running at http://localhost:3000`);
})

function removeExtension(pathA) {
    return pathA.split('.')[0]
}
function arePathsEqual(pathA, pathB) {
    return path.resolve(pathA) == path.resolve(pathB)
}
function arePathsMatching(pathA, paths) {
    return paths.some(p => pathA == p)
    // return false
}


function renderApp2(state) {
    return `
    <strong>{{count}}</strong>
    <script>
        let count = 0;

    </script>
    `
}


function renderApp(state) {
    console.log(state.count)

    return `
        <script>
            let count = ${state.count};
            function increment() {
                count += 1;
                document.querySelector('.hi').textContent = \`hi \${count}\`;
                document.querySelector('strong').textContent = count;
            }
        </script>
        <div class='hi'>hi ${state.count}</div>
        <button onclick="increment()">Click</button>
        ${renderAnotherCounter(state)}
    `
}

function renderAnotherCounter(state) {
    return `
        <strong>${state.count}</strong>
    `
}


async function loadAndInterpolate(filename, obj) {
    try {
        let templateString = await fs.readFile(filename, { encoding: "utf8"})

        Object.entries(obj).forEach(([key, value]) => {
            templateString = templateString
                .replace(`{{${key}}}`, value)
        })
        return templateString
    } catch (error) {
        console.error('Error interpolating template: ', error);
    }
}