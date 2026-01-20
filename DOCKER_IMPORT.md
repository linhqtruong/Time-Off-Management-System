# Importing Docker Image to Synology NAS

The Docker image has been built and saved as `safestreets-timeoff.tar`.

## File Information

- **Image File**: `safestreets-timeoff.tar`
- **Image Name**: `safestreets-timeoff:latest`

## Steps to Import on Synology NAS

### Method 1: Using Container Manager UI (Recommended)

1. **Open Container Manager** in DSM
   - Go to Package Center → Install Container Manager (if not already installed)
   - Open Container Manager from the main menu

2. **Import the Image**
   - Go to **Image** tab
   - Click **Add** → **From File**
   - Select the `safestreets-timeoff.tar` file
   - Click **Select** and wait for the import to complete

3. **Create Container**
   - After import, select the `safestreets-timeoff` image
   - Click **Run** (or **Create**)
   - **Container Name**: `safestreets-timeoff`
   
4. **Configure Container Settings**:
   
   **General Settings:**
   - Enable auto-restart: **Yes**
   
   **Port Settings:**
   - Add Port Mapping:
     - Container Port: `3000`
     - Local Port: `3000` (or any port you prefer)
     - Type: `TCP`
   
   **Volume Settings:**
   - Add Folder:
     - Folder: Create a new folder or select existing (e.g., `/docker/safestreets-timeoff/data`)
     - Mount path: `/app/data`
     - Read/Write
   
   **Environment Variables** (optional):
   - `NODE_ENV` = `production`
   - `PORT` = `3000`
   - `HOSTNAME` = `0.0.0.0`

5. **Finish**
   - Click **Done**
   - Container will start automatically

### Method 2: Using SSH Command Line

1. **SSH into your Synology NAS**

2. **Copy the tar file to your NAS:**
   ```bash
   # Copy the file via SCP or File Station
   scp safestreets-timeoff.tar admin@your-nas-ip:/volume1/docker/
   ```

3. **Import the image:**
   ```bash
   cd /volume1/docker
   docker load -i safestreets-timeoff.tar
   ```

4. **Create and run container:**
   ```bash
   # Create data directory
   mkdir -p /volume1/docker/safestreets-timeoff/data
   
   # Run container
   docker run -d \
     --name safestreets-timeoff \
     --restart unless-stopped \
     -p 3000:3000 \
     -v /volume1/docker/safestreets-timeoff/data:/app/data \
     safestreets-timeoff:latest
   ```

## Access the Application

After the container starts, access the application at:
- **URL**: `http://your-nas-ip:3000`
- **Or**: `http://your-nas-hostname:3000`

## Verify Container Status

1. **In Container Manager:**
   - Go to **Container** tab
   - Check status shows "Running"
   - Click on container to view logs

2. **Via Command Line:**
   ```bash
   docker ps
   docker logs safestreets-timeoff
   ```

## Important Notes

- **Database Persistence**: The `/app/data` volume ensures your SQLite database persists even if you remove the container
- **Port**: Make sure port 3000 is not used by another service
- **Firewall**: Ensure port 3000 is allowed in Synology Firewall settings (if enabled)

## Troubleshooting

### Container won't start
- Check logs: `docker logs safestreets-timeoff`
- Verify port is not in use
- Check disk space

### Can't access application
- Verify container is running: `docker ps`
- Check port mapping in Container Manager
- Test with: `curl http://localhost:3000` (from NAS)

### Database issues
- Check volume mount permissions
- Verify data directory exists and is writable
- Check logs for database errors

## Stopping/Removing Container

**Via UI:**
- Container Manager → Container → Select container → Stop/Delete

**Via Command Line:**
```bash
docker stop safestreets-timeoff
docker rm safestreets-timeoff
```

## Updating the Image

When you have a new version:
1. Import the new tar file (same way as above)
2. Stop and remove the old container
3. Create a new container from the updated image
4. Use the same volume mount to preserve data

---

**Image File**: `safestreets-timeoff.tar`
**Ready to upload to your Synology NAS!**
