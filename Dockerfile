# Kali Linux Docker Image with VAPT Tools
FROM kalilinux/kali-rolling:latest

# Set environment variables
ENV DEBIAN_FRONTEND=noninteractive
ENV TZ=UTC

# Configure Kali repositories (use archive.kali.org to avoid CDN cache issues)
RUN printf "deb http://archive.kali.org/kali kali-rolling main contrib non-free non-free-firmware\n" > /etc/apt/sources.list

# Prefer xz package indexes to avoid occasional gzip size mismatches
RUN printf "Acquire::CompressionTypes::Order { \"xz\"; \"gz\"; };\n" > /etc/apt/apt.conf.d/99compression

# Update/upgrade then install Kali metapackages (retry update to dodge mirror sync issues)
RUN set -eux; \
    for i in 1 2 3; do \
      apt-get update --fix-missing -o Acquire::http::No-Cache=true && break; \
      sleep 5; \
    done; \
    apt-get upgrade -y; \
    apt-get install -y --no-install-recommends \
        kali-tools-top10 \
        kali-tools-web \
        kali-tools-passwords \
        kali-tools-wireless \
        kali-tools-vulnerability \
        kali-tools-exploitation \
        kali-tools-forensics \
        kali-tools-sniffing-spoofing; \
    apt-get clean; \
    rm -rf /var/lib/apt/lists/*

# Install additional essential tools (refresh apt index first for reliability)
RUN set -eux; \
        for i in 1 2 3; do \
            apt-get update --fix-missing -o Acquire::http::No-Cache=true && break; \
            sleep 5; \
        done; \
        apt-get install -y --no-install-recommends \
    # Network tools
    nmap \
    netcat-traditional \
    tcpdump \
    wireshark \
    # Web tools
    nikto \
    dirb \
    gobuster \
    sqlmap \
    wpscan \
    # Exploitation
    metasploit-framework \
    beef-xss \
    # Password cracking
    john \
    hashcat \
    hydra \
    # Scanning
    openvas \
    # Utilities
    git \
    curl \
    wget \
    vim \
    nano \
    python3 \
    python3-pip \
    net-tools \
    iputils-ping \
    dnsutils; \
    apt-get clean; \
    rm -rf /var/lib/apt/lists/*

# Install Python tools commonly used in VAPT (use --break-system-packages for Docker)
RUN pip3 install --no-cache-dir --break-system-packages \
    requests \
    beautifulsoup4 \
    scapy \
    pycryptodome \
    paramiko \
    impacket

# Create a working directory
WORKDIR /root

# Create directories for storing results
RUN mkdir -p /root/scans /root/reports /root/exploits /root/wordlists

# Set up Metasploit database
RUN msfdb init || true

# Clean up to reduce image size
RUN apt-get clean && \
    rm -rf /var/lib/apt/lists/* /tmp/* /var/tmp/*

# Expose common ports for services
EXPOSE 8080 8443 4444 5555

# Default command
CMD ["/bin/bash"]
