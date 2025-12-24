# Kali Linux Docker with VAPT Tools + Claude Desktop Integration

This Docker setup provides a complete Kali Linux environment with Vulnerability Assessment and Penetration Testing (VAPT) tools, integrated with Claude Desktop via MCP.

## 📋 What's Included

### VAPT Tool Categories:
- **Network Scanning**: nmap, netcat, tcpdump, wireshark
- **Web Application Testing**: nikto, dirb, gobuster, sqlmap, wpscan
- **Exploitation**: Metasploit Framework, beef-xss
- **Password Cracking**: John the Ripper, hashcat, hydra
- **Wireless Testing**: aircrack-ng suite
- **Forensics Tools**: Various forensics utilities
- **Sniffing/Spoofing**: Network analysis tools

## 🚀 Quick Start

### Step 1: Build the Docker Image

```powershell
# Navigate to the project directory
cd c:\Users\Pasindu\Downloads\Docker\kali

# Build the image (this will take 15-30 minutes)
docker build -t kali-vapt:latest .

# Or use docker-compose
docker-compose build
```

### Step 2: Run the Container

**Option A: Using Docker directly**
```powershell
docker run -it --name kali-vapt --cap-add=NET_ADMIN --cap-add=NET_RAW -v ${PWD}/workspace:/root/workspace kali-vapt:latest
```

**Option B: Using Docker Compose (Recommended)**
```powershell
docker-compose up -d
```

### Step 3: Access the Container

```powershell
# Enter the container
docker exec -it kali-vapt-tools /bin/bash

# Or with docker-compose
docker-compose exec kali-vapt /bin/bash
```

## 🤖 Claude Desktop Integration via MCP

### What is MCP?
Model Context Protocol (MCP) allows Claude Desktop to interact with external tools and systems, including Docker containers.

### Setup MCP for Docker Access

1. **Install MCP Server for Docker**

Create an MCP server that Claude can use to execute commands in your Docker container.

2. **Configure Claude Desktop**

Add the following to Claude Desktop's MCP configuration file:

**Windows Location**: `%APPDATA%\Claude\claude_desktop_config.json`

```json
{
  "mcpServers": {
    "docker-kali": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-docker"
      ],
      "env": {
        "DOCKER_CONTAINER": "kali-vapt-tools"
      }
    }
  }
}
```

### Alternative: Create Custom MCP Server

For more control, create a custom MCP server:

```javascript
// mcp-server.js
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const server = new Server({
  name: 'kali-docker-server',
  version: '1.0.0',
});

server.setRequestHandler('tools/list', async () => {
  return {
    tools: [
      {
        name: 'run_kali_command',
        description: 'Execute a command in the Kali Linux Docker container',
        inputSchema: {
          type: 'object',
          properties: {
            command: {
              type: 'string',
              description: 'The command to execute in the container',
            },
          },
          required: ['command'],
        },
      },
    ],
  };
});

server.setRequestHandler('tools/call', async (request) => {
  if (request.params.name === 'run_kali_command') {
    const command = request.params.arguments.command;
    try {
      const { stdout, stderr } = await execAsync(
        `docker exec kali-vapt-tools ${command}`
      );
      return {
        content: [
          {
            type: 'text',
            text: stdout || stderr,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
```

## 📁 Directory Structure

```
kali/
├── Dockerfile              # Docker image definition
├── docker-compose.yml      # Docker Compose configuration
├── README.md              # This file
├── mcp-server.js          # Custom MCP server (optional)
├── workspace/             # Shared workspace (auto-created)
├── scans/                 # Scan results (auto-created)
├── reports/               # Penetration test reports (auto-created)
└── exploits/              # Custom exploits (auto-created)
```

## 🛠️ Common VAPT Commands

Once inside the container, you can use:

### Network Scanning
```bash
# Basic nmap scan
nmap -sV -sC target.com

# Aggressive scan
nmap -A -T4 target.com

# Vulnerability scan
nmap --script vuln target.com
```

### Web Application Testing
```bash
# Directory bruteforce
gobuster dir -u http://target.com -w /usr/share/wordlists/dirb/common.txt

# SQL injection testing
sqlmap -u "http://target.com/page?id=1" --batch

# Nikto web scanner
nikto -h http://target.com
```

### Password Cracking
```bash
# John the Ripper
john --wordlist=/usr/share/wordlists/rockyou.txt hash.txt

# Hydra for SSH brute force
hydra -l admin -P /usr/share/wordlists/rockyou.txt ssh://target.com
```

### Metasploit
```bash
# Start Metasploit
msfconsole

# Search for exploits
search apache

# Use an exploit
use exploit/multi/handler
```

## 🔒 Security Considerations

1. **Privileged Mode**: The container runs with network capabilities but NOT in privileged mode by default. Enable only if needed.

2. **Network Isolation**: Use bridge networking to isolate the container. Only expose necessary ports.

3. **Legal Compliance**: Only use these tools on systems you own or have explicit permission to test.

4. **Data Persistence**: Use volumes to persist important data outside the container.

## 🔧 Troubleshooting

### Issue: Container won't start
```powershell
# Check logs
docker-compose logs

# Check container status
docker ps -a
```

### Issue: Permission denied
```powershell
# Run with elevated privileges
docker exec -u root -it kali-vapt-tools /bin/bash
```

### Issue: Network tools not working
```powershell
# Ensure NET_ADMIN capability is added
docker run --cap-add=NET_ADMIN --cap-add=NET_RAW kali-vapt:latest
```

## 📚 Additional Resources

- [Kali Linux Documentation](https://www.kali.org/docs/)
- [Docker Documentation](https://docs.docker.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Metasploit Unleashed](https://www.offensive-security.com/metasploit-unleashed/)

## ⚠️ Disclaimer

This tool is for educational and authorized testing purposes only. Unauthorized access to computer systems is illegal. Always obtain proper authorization before conducting security assessments.
