# Docker Deployment Guide for Synology NAS

This guide explains how to deploy the SafeStreets Time Off Management System on your Synology NAS using Docker.

## Prerequisites

- Synology NAS with Docker Package installed
- SSH access (optional, for command line deployment)
- Basic knowledge of Docker

## Quick Start

### Option 1: Using Docker Compose (Recommended)

1. **Upload files to your NAS:**
   - Upload the entire project folder to your Synology NAS (e.g., `/docker/safestreets-timeoff/`)

2. **Open Docker Package in DSM:**
   - Go to Package Center → Docker
   - Open Docker application

3. **Create a new stack:**
   - Go to Container → Project → Create
   - Name: `safestreets-timeoff`
   - Path: Select the folder where you uploaded the project
   - Source: Select `docker-compose.yml`
   - Click "Create"

4. **Start the container:**
   - The container will build and start automatically
   - Wait for the build to complete (may take a few minutes)

5. **Access the application:**
   - Open your browser and go to: `http://your-nas-ip:3000`

### Option 2: Using Docker Command Line

1. **SSH into your Synology NAS**

2. **Navigate to your project directory:**
   ```bash
   cd /volume1/docker/safestreets-timeoff
   ```

3. **Build the Docker image:**
   ```bash
   docker build -t safestreets-timeoff .
   ```

4. **Run the container:**
   ```bash
   docker run -d \
     --name safestreets-timeoff \
     --restart unless-stopped \
     -p 3000:3000 \
     -v $(pwd)/data:/app/data \
     safestreets-timeoff
   ```

### Option 3: Using Synology Container Manager UI

1. **Open Container Manager in DSM**

2. **Go to Image → Add → From File**
   - Select your Dockerfile or build from URL

3. **Create Container:**
   - Image: `safestreets-timeoff`
   - Container name: `safestreets-timeoff`
   - Enable auto-restart
   - Port settings: Local port `3000` → Container port `3000`
   - Volume settings: Mount `./data` to `/app/data`

4. **Start the container**

## Configuration

### Port Configuration

By default, the application runs on port 3000. To change it:

1. Edit `docker-compose.yml`:
   ```yaml
   ports:
     - "YOUR_PORT:3000"
   ```

2. Rebuild and restart the container

### Database Persistence

The SQLite database is stored in the `./data` directory, which is mounted as a volume. This ensures your data persists even if the container is removed.

**Important:** Make sure the `data` directory exists and has proper permissions:
```bash
mkdir -p data
chmod 755 data
```

## Updating the Application

1. **Stop the container:**
   - In Docker Package: Stop the container
   - Or via command line: `docker stop safestreets-timeoff`

2. **Pull/rebuild:**
   - If using docker-compose: `docker-compose build`
   - Or rebuild: `docker build -t safestreets-timeoff .`

3. **Start the container again**

## Troubleshooting

### Container won't start

1. **Check logs:**
   ```bash
   docker logs safestreets-timeoff
   ```

2. **Verify port is available:**
   - Make sure port 3000 is not used by another service
   - Check firewall settings in DSM

### Database issues

1. **Check data directory permissions:**
   ```bash
   ls -la data/
   ```

2. **Remove and recreate database:**
   ```bash
   rm -rf data/vacation.db
   # Restart container to recreate
   ```

### Build fails

1. **Check available disk space:**
   - Docker builds require sufficient space

2. **Check Node.js version compatibility:**
   - Ensure you're using Node 18+

## Health Check

The container includes a health check that monitors the application. You can view health status in:
- Docker Package → Container → Select container → Details → Health

## Backup

To backup your data:

1. **Stop the container**
2. **Copy the data directory:**
   ```bash
   cp -r data /backup/location/
   ```
3. **Restart the container**

## Reverse Proxy (Optional)

To use a domain name instead of IP:port:

1. **Open Control Panel → Application Portal → Reverse Proxy**
2. **Create new rule:**
   - Source: Your domain
   - Destination: `http://localhost:3000`
3. **Apply settings**

## Performance Tips

- Allocate sufficient resources in Container Manager
- Use SSD storage for better database performance
- Consider using PostgreSQL for production (requires additional setup)

## Support

For issues or questions, check:
- Application logs: `docker logs safestreets-timeoff`
- Container status in Docker Package
- README.md for application documentation
