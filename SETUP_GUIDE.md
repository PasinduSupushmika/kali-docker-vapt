# Complete Setup Guide: Kali Docker + Claude Desktop

## 🎯 Objective
Set up a Kali Linux Docker container with VAPT tools and integrate it with Claude Desktop using MCP (Model Context Protocol).

---

## 📋 Prerequisites

### 1. Install Docker Desktop
- Download from: https://www.docker.com/products/docker-desktop
- Install and restart your computer
- Verify installation:
```powershell
docker --version
docker-compose --version
```

### 2. Install Node.js (for MCP Server)
- Download from: https://nodejs.org/ (LTS version)
- Verify installation:
```powershell
node --version
npm --version
```

### 3. Install Claude Desktop
- Download from: https://claude.ai/desktop
- Install and sign in with your Anthropic account

---

## 🚀 Part 1: Build and Run Kali Docker Container

### Step 1: Build the Docker Image

Open PowerShell and run:

```powershell
# Navigate to the project directory
cd c:\Users\Pasindu\Downloads\Docker\kali

# Build the image (this takes 15-30 minutes depending on internet speed)
docker build -t kali-vapt:latest .
```

**What's happening:**
- Docker downloads Kali Linux base image (~120MB)
- Installs all VAPT tools (~3-5GB total)
- Configures the environment

### Step 2: Create Persistent Directories

```powershell
# Create directories for data persistence
mkdir workspace, scans, reports, exploits
```

### Step 3: Start the Container

**Option A: Using Docker Compose (Recommended)**
```powershell
docker-compose up -d
```

**Option B: Using Docker directly**
```powershell
docker run -d --name kali-vapt-tools `
  --cap-add=NET_ADMIN `
  --cap-add=NET_RAW `
  -v ${PWD}/workspace:/root/workspace `
  -v ${PWD}/scans:/root/scans `
  -v ${PWD}/reports:/root/reports `
  -p 8080:8080 `
  -p 4444:4444 `
  kali-vapt:latest tail -f /dev/null
```

### Step 4: Verify Container is Running

```powershell
# Check container status
docker ps

# Should show: kali-vapt-tools with status "Up"
```

### Step 5: Test the Container

```powershell
# Enter the container
docker exec -it kali-vapt-tools /bin/bash

# Inside container, test a tool
nmap --version
msfconsole -v

# Exit container
exit
```

---

## 🤖 Part 2: Set Up MCP Server for Claude Desktop

### Step 1: Install MCP Server Dependencies

```powershell
# In the kali directory
cd c:\Users\Pasindu\Downloads\Docker\kali

# Install Node.js dependencies
npm install
```

### Step 2: Test the MCP Server

```powershell
# Test the server locally
node mcp-server.js
```

Press `Ctrl+C` to stop after verifying no errors.

### Step 3: Configure Claude Desktop

#### Find Claude Desktop Config File

```powershell
# Open the config directory
explorer $env:APPDATA\Claude
```

#### Create/Edit `claude_desktop_config.json`

Create or edit the file: `%APPDATA%\Claude\claude_desktop_config.json`

Add this configuration:

```json
{
  "mcpServers": {
    "kali-docker": {
      "command": "node",
      "args": [
        "C:\\Users\\Pasindu\\Downloads\\Docker\\kali\\mcp-server.js"
      ],
      "env": {
        "DOCKER_CONTAINER": "kali-vapt-tools"
      }
    }
  }
}
```

**Important Notes:**
- Use double backslashes (`\\`) in Windows paths
- Use absolute path to `mcp-server.js`
- Ensure JSON is valid (no trailing commas)

### Step 4: Restart Claude Desktop

1. Close Claude Desktop completely (check system tray)
2. Reopen Claude Desktop
3. Look for MCP connection indicator in the interface

---

## 🧪 Part 3: Test the Integration

### Test 1: Check Container Status

In Claude Desktop, ask:
```
Can you check if my Kali Docker container is running?
```

Claude should use the `container_status` tool and report the status.

### Test 2: List Available Tools

Ask Claude:
```
What VAPT tools are available in my Kali container?
```

### Test 3: Run a Simple Command

Ask Claude:
```
Can you run 'nmap --version' in my Kali container?
```

### Test 4: Run a Network Scan

Ask Claude:
```
Run a simple nmap scan on scanme.nmap.org using my Kali container
```

---

## 📊 Part 4: Usage Examples

### Example 1: Network Scanning

**You ask Claude:**
"Scan my local network (192.168.1.0/24) for open HTTP ports"

**Claude will execute:**
```bash
nmap -p 80,443,8080 192.168.1.0/24 -oN /root/scans/network_scan.txt
```

### Example 2: Web Application Testing

**You ask Claude:**
"Check what directories exist on example.com"

**Claude will execute:**
```bash
gobuster dir -u http://example.com -w /usr/share/wordlists/dirb/common.txt
```

### Example 3: Password Analysis

**You ask Claude:**
"I have a hash file at /root/workspace/hashes.txt, can you crack it?"

**Claude will execute:**
```bash
john --wordlist=/usr/share/wordlists/rockyou.txt /root/workspace/hashes.txt
```

---

## 🔧 Troubleshooting

### Issue 1: Container Won't Start

```powershell
# Check Docker is running
docker ps

# Check for errors
docker logs kali-vapt-tools

# Restart Docker Desktop
```

### Issue 2: MCP Server Not Connecting

1. Check Node.js is installed: `node --version`
2. Verify config file path in `claude_desktop_config.json`
3. Check MCP server runs manually: `node mcp-server.js`
4. Look for error logs in Claude Desktop (Help → View Logs)

### Issue 3: Permission Denied in Container

```powershell
# Run as root
docker exec -u root -it kali-vapt-tools /bin/bash
```

### Issue 4: Network Tools Don't Work

Ensure container has network capabilities:
```powershell
docker run --cap-add=NET_ADMIN --cap-add=NET_RAW kali-vapt:latest
```

---

## 🎓 Learning Resources

### Kali Linux Tools
- **Nmap**: https://nmap.org/book/man.html
- **Metasploit**: https://www.metasploit.com/
- **SQLMap**: https://sqlmap.org/
- **Burp Suite**: https://portswigger.net/burp/documentation

### Docker
- **Docker Documentation**: https://docs.docker.com/
- **Docker Compose**: https://docs.docker.com/compose/

### MCP (Model Context Protocol)
- **MCP Documentation**: https://modelcontextprotocol.io/
- **SDK Reference**: https://github.com/modelcontextprotocol

---

## 🔒 Security & Legal Warnings

### ⚠️ CRITICAL: Legal Use Only

1. **Authorization Required**: Only test systems you own or have written permission to test
2. **Compliance**: Follow all local, state, and federal laws
3. **Ethical Hacking**: Use tools for defensive security and authorized assessments only
4. **Consequences**: Unauthorized access is illegal and can result in criminal charges

### 🛡️ Security Best Practices

1. **Isolate Testing**: Use a dedicated network for penetration testing
2. **Data Protection**: Don't store sensitive data in containers
3. **Regular Updates**: Keep tools and Docker images updated
4. **Access Control**: Limit who can access the container
5. **Logging**: Monitor all activities for accountability

---

## 📈 Next Steps

1. **Learn the Tools**: Study documentation for each VAPT tool
2. **Practice Labs**: Use legal practice platforms:
   - HackTheBox (https://hackthebox.eu)
   - TryHackMe (https://tryhackme.com)
   - OWASP WebGoat (https://owasp.org/www-project-webgoat/)

3. **Certifications**: Consider:
   - CEH (Certified Ethical Hacker)
   - OSCP (Offensive Security Certified Professional)
   - GPEN (GIAC Penetration Tester)

4. **Customize**: Add your own tools and scripts to the Docker image

---

## 🆘 Getting Help

If you encounter issues:

1. **Check logs**: `docker logs kali-vapt-tools`
2. **Docker community**: https://forums.docker.com/
3. **Kali forums**: https://forums.kali.org/
4. **Stack Overflow**: Tag your questions with `docker`, `kali-linux`, `mcp`

---

## 📝 Summary

You now have:
- ✅ Kali Linux Docker container with VAPT tools
- ✅ Persistent storage for scans and reports
- ✅ MCP server for Claude Desktop integration
- ✅ Ability to run security tools via AI assistant

**Happy (Ethical) Hacking! 🎩🔒**
