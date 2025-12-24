#!/usr/bin/env node

/**
 * MCP Server for Kali Linux Docker Container
 * This server allows Claude Desktop to interact with the Kali container
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

// Container name - matches docker-compose.yml
const CONTAINER_NAME = 'kali-vapt-tools';

// Create MCP server
const server = new Server(
  {
    name: 'kali-docker-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'run_kali_command',
        description: 'Execute a command in the Kali Linux Docker container. Use this to run VAPT tools like nmap, sqlmap, metasploit, etc.',
        inputSchema: {
          type: 'object',
          properties: {
            command: {
              type: 'string',
              description: 'The command to execute in the Kali container (e.g., "nmap -sV target.com")',
            },
            workdir: {
              type: 'string',
              description: 'Working directory for the command (default: /root)',
              default: '/root',
            },
          },
          required: ['command'],
        },
      },
      {
        name: 'list_kali_tools',
        description: 'List available VAPT tools installed in the Kali container',
        inputSchema: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              description: 'Filter by category: network, web, password, wireless, exploitation, forensics, all',
              enum: ['network', 'web', 'password', 'wireless', 'exploitation', 'forensics', 'all'],
              default: 'all',
            },
          },
        },
      },
      {
        name: 'get_scan_results',
        description: 'Retrieve results from previous scans stored in /root/scans',
        inputSchema: {
          type: 'object',
          properties: {
            filename: {
              type: 'string',
              description: 'Name of the scan result file to retrieve',
            },
          },
          required: ['filename'],
        },
      },
      {
        name: 'container_status',
        description: 'Check if the Kali Docker container is running and get status information',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'run_kali_command': {
        const command = args.command;
        const workdir = args.workdir || '/root';
        
        // Execute command in container
        const dockerCmd = `docker exec -w ${workdir} ${CONTAINER_NAME} /bin/bash -c "${command}"`;
        const { stdout, stderr } = await execAsync(dockerCmd);
        
        return {
          content: [
            {
              type: 'text',
              text: `Command: ${command}\n\nOutput:\n${stdout}${stderr ? '\nErrors:\n' + stderr : ''}`,
            },
          ],
        };
      }

      case 'list_kali_tools': {
        const category = args.category || 'all';
        const toolsByCategory = {
          network: ['nmap', 'netcat', 'tcpdump', 'wireshark', 'masscan'],
          web: ['nikto', 'dirb', 'gobuster', 'sqlmap', 'wpscan', 'burpsuite'],
          password: ['john', 'hashcat', 'hydra', 'medusa', 'crunch'],
          wireless: ['aircrack-ng', 'reaver', 'wifite', 'kismet'],
          exploitation: ['metasploit', 'beef-xss', 'exploitdb', 'searchsploit'],
          forensics: ['autopsy', 'volatility', 'foremost', 'binwalk'],
        };

        let toolsList;
        if (category === 'all') {
          toolsList = Object.entries(toolsByCategory)
            .map(([cat, tools]) => `${cat.toUpperCase()}:\n  - ${tools.join('\n  - ')}`)
            .join('\n\n');
        } else {
          toolsList = toolsByCategory[category]?.join('\n  - ') || 'Category not found';
        }

        return {
          content: [
            {
              type: 'text',
              text: `Available VAPT Tools:\n\n${toolsList}`,
            },
          ],
        };
      }

      case 'get_scan_results': {
        const filename = args.filename;
        const dockerCmd = `docker exec ${CONTAINER_NAME} cat /root/scans/${filename}`;
        const { stdout, stderr } = await execAsync(dockerCmd);

        if (stderr) {
          return {
            content: [
              {
                type: 'text',
                text: `Error reading file: ${stderr}`,
              },
            ],
            isError: true,
          };
        }

        return {
          content: [
            {
              type: 'text',
              text: `Scan Results from ${filename}:\n\n${stdout}`,
            },
          ],
        };
      }

      case 'container_status': {
        const { stdout } = await execAsync(`docker ps -a --filter name=${CONTAINER_NAME} --format "{{.Status}}"`);
        const isRunning = stdout.includes('Up');
        
        return {
          content: [
            {
              type: 'text',
              text: `Container Status: ${isRunning ? '✅ Running' : '❌ Stopped'}\n\nDetails: ${stdout}`,
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: `Unknown tool: ${name}`,
            },
          ],
          isError: true,
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Kali Docker MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
