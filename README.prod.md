# MeraLink - Link-in-Bio Platform

A modern, fully-featured link-in-bio platform inspired by Liinks.co. Built with React, FastAPI, and MongoDB.

## 🌟 Features

- ✅ **User Authentication** - Email/password + Google OAuth
- ✅ **Custom Profiles** - Personalized bio pages with custom themes
- ✅ **Block System** - Link, Text, Image, Video, and Social blocks
- ✅ **Folder Organization** - Group blocks into collapsible folders
- ✅ **Drag & Drop** - Intuitive block reordering
- ✅ **Theme Customization** - Colors, fonts, button styles, shadows
- ✅ **Social Links** - Instagram, Twitter, LinkedIn, YouTube, TikTok, etc.
- ✅ **Analytics** - Track profile views and link clicks
- ✅ **Mobile Preview** - Real-time preview in editor
- ✅ **Responsive Design** - Beautiful on all devices

## 🚀 Quick Start (Production)

### Prerequisites

- Docker (20.10+)
- Docker Compose (1.29+)

### Deployment

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd meralink
   ```

2. **Configure environment variables**
   ```bash
   cp .env.production .env
   ```
   
   Edit `.env` and update:
   - `MONGO_ROOT_PASSWORD` - Strong password for MongoDB
   - `JWT_SECRET` - Random string (min 32 characters)
   - `REACT_APP_BACKEND_URL` - Your backend URL (e.g., https://api.yourdomain.com)

3. **Deploy with one command**
   ```bash
   ./deploy.sh
   ```

4. **Access your application**
   - Frontend: http://localhost
   - Backend API: http://localhost:8001/api

## 📦 Manual Docker Compose Commands

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d --build

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Stop services
docker-compose -f docker-compose.prod.yml down

# Remove all data (including database)
docker-compose -f docker-compose.prod.yml down -v

# Restart a specific service
docker-compose -f docker-compose.prod.yml restart backend
```

## 🔧 Development Setup

### Backend (FastAPI)

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn server:app --reload --port 8001
```

### Frontend (React)

```bash
cd frontend
yarn install
yarn start
```

### Database (MongoDB)

```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Or install locally from mongodb.com
```

## 🌐 Production Deployment (Cloud)

### Deploy to VPS/EC2

1. **Update environment variables**
   ```bash
   REACT_APP_BACKEND_URL=https://api.yourdomain.com
   ```

2. **Set up domain and SSL**
   - Point your domain to server IP
   - Use Let's Encrypt for SSL:
   ```bash
   # Install certbot
   sudo apt install certbot python3-certbot-nginx
   
   # Get SSL certificate
   sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
   ```

3. **Update nginx.conf** for SSL (in frontend/nginx.conf)

4. **Deploy**
   ```bash
   ./deploy.sh
   ```

## 📂 Project Structure

```
meralink/
├── backend/                 # FastAPI backend
│   ├── server.py           # Main API server
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile.prod     # Production Dockerfile
├── frontend/               # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   └── App.js         # Main app component
│   ├── package.json       # Node dependencies
│   ├── Dockerfile.prod    # Production Dockerfile
│   └── nginx.conf         # Nginx configuration
├── docker-compose.prod.yml # Production Docker Compose
├── .env.production        # Environment template
├── deploy.sh              # Deployment script
└── README.md              # This file
```

## 🔐 Security Considerations

1. **Change default passwords** - Update MONGO_ROOT_PASSWORD in .env
2. **Generate strong JWT_SECRET** - Use random string generator
3. **Enable HTTPS** - Use SSL certificate in production
4. **Restrict CORS** - Set specific origins instead of "*"
5. **Regular updates** - Keep Docker images and dependencies updated

## 📊 Monitoring

### View Application Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend
```

### Check Service Health

```bash
docker-compose -f docker-compose.prod.yml ps
```

### Monitor Resource Usage

```bash
docker stats
```

## 🐛 Troubleshooting

### Services won't start
```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Restart services
docker-compose -f docker-compose.prod.yml restart
```

### Database connection issues
```bash
# Check MongoDB is running
docker-compose -f docker-compose.prod.yml ps mongodb

# Check MongoDB logs
docker-compose -f docker-compose.prod.yml logs mongodb
```

### Frontend can't reach backend
- Verify REACT_APP_BACKEND_URL in .env
- Check nginx.conf proxy settings
- Ensure backend is running: `curl http://localhost:8001/api/`

## 🔄 Backup and Restore

### Backup MongoDB

```bash
docker exec meralink-mongodb mongodump --out=/data/backup
docker cp meralink-mongodb:/data/backup ./backup
```

### Restore MongoDB

```bash
docker cp ./backup meralink-mongodb:/data/backup
docker exec meralink-mongodb mongorestore /data/backup
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| MONGO_ROOT_USER | MongoDB root username | admin |
| MONGO_ROOT_PASSWORD | MongoDB root password | change_this |
| DB_NAME | Database name | meralink_production |
| JWT_SECRET | Secret for JWT tokens | Required |
| CORS_ORIGINS | Allowed CORS origins | * |
| REACT_APP_BACKEND_URL | Backend API URL | http://localhost:8001 |

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🆘 Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions

## 🎯 Roadmap

- [ ] Email notifications
- [ ] Custom domains per user
- [ ] Premium themes
- [ ] Team collaboration
- [ ] Advanced analytics
- [ ] A/B testing for blocks
- [ ] Integration with marketing tools

---

Made with ❤️ by the MeraLink Team
