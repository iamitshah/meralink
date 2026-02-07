# 🚀 MeraLink Production Deployment Guide

Complete guide to deploy MeraLink to production using Docker Compose.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Production Setup](#local-production-setup)
3. [Cloud Deployment (VPS/EC2)](#cloud-deployment)
4. [SSL Configuration](#ssl-configuration)
5. [Monitoring & Maintenance](#monitoring--maintenance)
6. [Scaling](#scaling)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software

- **Docker** (20.10 or higher)
  ```bash
  # Install on Ubuntu
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  sudo usermod -aG docker $USER
  ```

- **Docker Compose** (1.29 or higher)
  ```bash
  # Install on Ubuntu
  sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  ```

### System Requirements

- **Minimum**: 2 CPU cores, 2GB RAM, 20GB storage
- **Recommended**: 4 CPU cores, 4GB RAM, 50GB storage

---

## Local Production Setup

### Step 1: Clone and Configure

```bash
# Clone the repository
git clone <your-repo-url>
cd meralink

# Copy environment template
cp .env.production .env
```

### Step 2: Configure Environment Variables

Edit `.env` file:

```bash
# MongoDB Configuration
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=<STRONG_PASSWORD>  # Change this!
DB_NAME=meralink_production

# Backend Configuration
JWT_SECRET=<RANDOM_STRING_32_CHARS>  # Generate random string!
CORS_ORIGINS=*  # For production: https://yourdomain.com

# Frontend Configuration
REACT_APP_BACKEND_URL=http://localhost:8001  # Change for production domain
```

**Generate Strong Secrets:**

```bash
# Generate JWT_SECRET (Linux/Mac)
openssl rand -base64 32

# Or use Python
python3 -c "import secrets; print(secrets.token_urlsafe(32))"
```

### Step 3: Run Health Check

```bash
chmod +x health-check.sh
./health-check.sh
```

### Step 4: Deploy

```bash
chmod +x deploy.sh
./deploy.sh
```

### Step 5: Verify Deployment

```bash
# Check all services are running
docker-compose -f docker-compose.prod.yml ps

# Check logs
docker-compose -f docker-compose.prod.yml logs -f

# Test frontend
curl http://localhost

# Test backend
curl http://localhost:8001/api/
```

**Expected Response:**
```json
{"message": "Hello World"}
```

---

## Cloud Deployment (VPS/EC2)

### Option 1: Deploy to AWS EC2

#### 1. Launch EC2 Instance

- **AMI**: Ubuntu 22.04 LTS
- **Instance Type**: t3.medium (minimum)
- **Security Group**: Open ports 22, 80, 443, 8001

#### 2. Connect to Instance

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

#### 3. Install Docker

```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker ubuntu
```

Log out and log back in for group changes to take effect.

#### 4. Install Docker Compose

```bash
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 5. Clone and Deploy

```bash
git clone <your-repo-url>
cd meralink

# Configure .env
cp .env.production .env
nano .env  # Edit with your values

# Update REACT_APP_BACKEND_URL
REACT_APP_BACKEND_URL=http://your-ec2-ip:8001

# Deploy
./deploy.sh
```

#### 6. Configure Security Group

Ensure these ports are open in AWS Security Group:
- **22**: SSH
- **80**: HTTP
- **443**: HTTPS
- **8001**: Backend API

### Option 2: Deploy to DigitalOcean Droplet

#### 1. Create Droplet

- **Image**: Ubuntu 22.04 LTS
- **Plan**: Basic ($12/month minimum)
- **Datacenter**: Choose closest to users

#### 2. SSH to Droplet

```bash
ssh root@your-droplet-ip
```

#### 3. Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
```

#### 4. Deploy Application

```bash
git clone <your-repo-url>
cd meralink
cp .env.production .env
nano .env  # Configure

./deploy.sh
```

### Option 3: Deploy to Google Cloud (GCE)

Similar steps to EC2, using Google Cloud Console and Compute Engine.

---

## SSL Configuration

### Using Let's Encrypt (Recommended)

#### 1. Point Domain to Server

Add A records in your DNS:
```
A    @         your-server-ip
A    www       your-server-ip
```

#### 2. Install Certbot

```bash
sudo apt install certbot python3-certbot-nginx -y
```

#### 3. Update nginx.conf

Create `/app/frontend/nginx.ssl.conf`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    location /.well-known/acme-challenge/ {
        root /usr/share/nginx/html;
    }
    
    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    
    root /usr/share/nginx/html;
    index index.html;
    
    # API proxy
    location /api {
        proxy_pass http://meralink-backend:8001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # React Router
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

#### 4. Get SSL Certificate

```bash
# Stop frontend container temporarily
docker-compose -f docker-compose.prod.yml stop frontend

# Install nginx temporarily
sudo apt install nginx -y

# Get certificate
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com

# Stop nginx
sudo systemctl stop nginx
sudo apt remove nginx -y

# Update docker-compose to mount certificates
```

Update `docker-compose.prod.yml`:

```yaml
frontend:
  # ... existing config ...
  volumes:
    - /etc/letsencrypt:/etc/letsencrypt:ro
```

#### 5. Update Environment Variables

```bash
REACT_APP_BACKEND_URL=https://api.yourdomain.com
```

#### 6. Rebuild and Deploy

```bash
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d --build
```

---

## Monitoring & Maintenance

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
docker-compose -f docker-compose.prod.yml logs -f mongodb
```

### Monitor Resources

```bash
# Real-time stats
docker stats

# Check disk usage
docker system df

# Check service health
docker-compose -f docker-compose.prod.yml ps
```

### Backup Database

```bash
# Create backup
docker exec meralink-mongodb mongodump --out=/data/backup --authenticationDatabase admin -u admin -p your_password

# Copy to host
docker cp meralink-mongodb:/data/backup ./backup_$(date +%Y%m%d)

# Compress backup
tar -czf backup_$(date +%Y%m%d).tar.gz backup_$(date +%Y%m%d)
```

### Restore Database

```bash
# Copy backup to container
docker cp ./backup_20240207 meralink-mongodb:/data/backup

# Restore
docker exec meralink-mongodb mongorestore /data/backup --authenticationDatabase admin -u admin -p your_password
```

### Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

---

## Scaling

### Horizontal Scaling (Multiple Backend Instances)

Update `docker-compose.prod.yml`:

```yaml
backend:
  # ... existing config ...
  deploy:
    replicas: 3
    
nginx_lb:
  image: nginx:alpine
  volumes:
    - ./nginx-lb.conf:/etc/nginx/nginx.conf
  ports:
    - "80:80"
  depends_on:
    - backend
```

### Vertical Scaling (More Resources)

Update Docker Compose resource limits:

```yaml
backend:
  # ... existing config ...
  deploy:
    resources:
      limits:
        cpus: '2.0'
        memory: 2G
      reservations:
        cpus: '1.0'
        memory: 1G
```

---

## Troubleshooting

### Issue: Services Won't Start

```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Check service status
docker-compose -f docker-compose.prod.yml ps

# Restart specific service
docker-compose -f docker-compose.prod.yml restart backend
```

### Issue: Database Connection Failed

```bash
# Check MongoDB is running
docker-compose -f docker-compose.prod.yml ps mongodb

# Check MongoDB logs
docker-compose -f docker-compose.prod.yml logs mongodb

# Verify connection string in .env
```

### Issue: Frontend Can't Reach Backend

1. Check `REACT_APP_BACKEND_URL` in `.env`
2. Verify nginx proxy configuration
3. Check backend is accessible:
   ```bash
   curl http://localhost:8001/api/
   ```

### Issue: Out of Memory

```bash
# Check memory usage
docker stats

# Increase swap space
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Issue: Port Already in Use

```bash
# Find process using port
lsof -i :80
lsof -i :8001

# Kill process
kill -9 <PID>
```

---

## Performance Optimization

### 1. Enable Caching

Add Redis for session caching (optional).

### 2. CDN for Static Assets

Use Cloudflare or AWS CloudFront.

### 3. Database Indexing

```javascript
// Create indexes in MongoDB
db.users.createIndex({ email: 1 }, { unique: true })
db.blocks.createIndex({ user_id: 1 })
```

### 4. Enable Gzip Compression

Already configured in `nginx.conf`.

---

## Security Checklist

- [ ] Change default passwords
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS with valid SSL certificate
- [ ] Restrict CORS to specific domains
- [ ] Keep Docker images updated
- [ ] Use non-root user in containers
- [ ] Set up firewall (UFW or iptables)
- [ ] Enable MongoDB authentication
- [ ] Regular backups
- [ ] Monitor logs for suspicious activity

---

## Support

For issues and questions:
- Check logs: `docker-compose logs -f`
- Review this guide
- Check GitHub issues
- Contact support team

---

**Made with ❤️ by MeraLink Team**
