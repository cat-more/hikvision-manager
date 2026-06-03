# Hikvision Manager CLI Setup

## Installation

### Install from npm (published package)

```bash
npm install -g hikvision-manager
```

### Install from source

```bash
git clone https://github.com/your-org/hikvision-manager.git
cd hikvision-manager
npm install
npm run build
npm link
```

## Configuration

After installation, configure your platform credentials:

```bash
# Set platform host
hikvision-cli config set host https://your-platform.example.com

# Set API credentials
hikvision-cli config set appKey your_app_key
hikvision-cli config set appSecret your_app_secret

# Verify configuration
hikvision-cli config show
```

## Verification

```bash
# Check platform connectivity
hikvision-cli system info

# Test personnel API
hikvision-cli person list -f json
```

## Configuration File Location

Credentials are stored in `~/.config/hikvision-manager/config.json` (Linux/macOS)
or `%APPDATA%\hikvision-manager\config.json` (Windows).